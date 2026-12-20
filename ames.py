"""Ames, Qrup 2. Təlim, qiymətləndirmə və brauzer üçün model ixracı."""
import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import GridSearchCV, KFold, train_test_split, cross_val_predict
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from threadpoolctl import threadpool_limits

OUT = Path("outputs")
OUT.mkdir(exist_ok=True)
SEED = 42
FOLDS = KFold(n_splits=5, shuffle=True, random_state=SEED)
ABSENCE = """Alley BsmtQual BsmtCond BsmtExposure BsmtFinType1 BsmtFinType2
FireplaceQu GarageType GarageFinish GarageQual GarageCond PoolQC Fence MiscFeature""".split()
LOG_COLS = ["LotArea", "GrLivArea", "TotalSF", "LotFrontage", "MiscVal", "WoodDeckSF"]


def load():
    # “None” üzlük materialının olmamasını bildirən həqiqi kateqoriyadır.
    def read(name):
        return pd.read_csv(f"data/{name}.csv", keep_default_na=False, na_values=["NA", ""])
    train, test = read("train"), read("test")
    assert train.shape == (1460, 81) and test.shape == (1459, 80)
    assert train.columns[:-1].equals(test.columns)
    assert pd.concat([train.Id, test.Id]).is_unique and train.SalePrice.gt(0).all()
    return train, test


def features(raw):
    """Sətirdaxili çevirmələr. Heç bir statistik göstərici öyrənilmir."""
    x = raw.drop(columns=["Id", "SalePrice"], errors="ignore").copy()
    x["MSSubClass"] = x.MSSubClass.astype(str)
    x[ABSENCE] = x[ABSENCE].fillna("Absent")
    x.loc[x.GarageType.eq("Absent"), "GarageYrBlt"] = 0
    # Testdəki 2207 kimi qeyri-mümkün qaraj illərini naməlum sayırıq.
    x.loc[x.GarageYrBlt > x.YrSold + 1, "GarageYrBlt"] = np.nan
    x["Age"] = (x.YrSold - x.YearBuilt).clip(lower=0)
    x["SinceRemodel"] = (x.YrSold - x.YearRemodAdd).clip(lower=0)
    x["TotalSF"] = x.GrLivArea + x.TotalBsmtSF.fillna(0)
    x["Baths"] = (x.FullBath + x.BsmtFullBath.fillna(0)
                  + 0.5 * (x.HalfBath + x.BsmtHalfBath.fillna(0)))
    x["PorchSF"] = x[["OpenPorchSF", "EnclosedPorch", "3SsnPorch", "ScreenPorch"]].sum(axis=1)
    x["HasGarage"] = x.GarageCars.fillna(0).gt(0).astype(int)
    x["HasBasement"] = x.TotalBsmtSF.fillna(0).gt(0).astype(int)
    x["QualArea"] = x.OverallQual * np.log1p(x.GrLivArea)
    x[LOG_COLS] = np.log1p(x[LOG_COLS])
    return x


def split(train):
    return train_test_split(train, test_size=0.2, random_state=SEED)


def preprocessing(x):
    numbers = x.select_dtypes("number").columns.tolist()
    categories = x.select_dtypes(exclude="number").columns.tolist()
    return ColumnTransformer([
        ("num", Pipeline([("impute", SimpleImputer(strategy="median")),
                          ("scale", StandardScaler())]), numbers),
        ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),
                          ("encode", OneHotEncoder(handle_unknown="ignore"))]), categories)
    ], sparse_threshold=1.0)


def candidates():
    return {
        "Median": (DummyRegressor(strategy="median"), {}),
        "Linear": (LinearRegression(tol=1e-5), {}),
        "Ridge": (Ridge(solver="lsqr", tol=1e-6), {"alpha": [1, 5, 10, 20, 40, 80]}),
        "Lasso": (Lasso(max_iter=20000, tol=1e-5),
                  {"alpha": [0.0001, 0.0003, 0.0005, 0.0007, 0.001, 0.002]}),
        "Gradient Boosting": (
            GradientBoostingRegressor(random_state=SEED, learning_rate=0.05,
                                      min_samples_leaf=4, max_features=0.6),
            {"max_depth": [2, 3], "n_estimators": [250, 450], "loss": ["squared_error", "huber"]})
    }


def tune(fit):
    """Yekun yoxlama məlumatı bu funksiyaya daxil olmur."""
    x, y = features(fit), np.log(fit.SalePrice)
    selected, results = {}, []
    for name, (model, params) in candidates().items():
        pipe = Pipeline([("prep", preprocessing(x)), ("reg", model)])
        grid = {f"reg__{key}": v for key, v in params.items()}
        search = GridSearchCV(pipe, grid, scoring="neg_root_mean_squared_error",
                              cv=FOLDS, n_jobs=2, error_score="raise")
        search.fit(x, y)
        selected[name] = search.best_estimator_
        cv = search.cv_results_
        for i, config in enumerate(cv["params"]):
            results.append(dict(model=name, params=str(config).replace("reg__", ""),
                                cv=-cv["mean_test_score"][i], std=cv["std_test_score"][i],
                                best=i == search.best_index_,
                                **{f"fold{k+1}": -cv[f"split{k}_test_score"][i] for k in range(5)}))
        print(name, round(-search.best_score_, 5), search.best_params_, flush=True)
    trials = pd.DataFrame(results)
    trials.to_csv(OUT / "grid.csv", index=False)
    return selected, trials[trials.best].sort_values("cv").iloc[:, :4].reset_index(drop=True)


def evaluate(models, ranked, fit, hold):
    """Dollarla xəta və loqarifmik xəta müxtəlif sualları cavablandırır."""
    x, y = features(hold), hold.SalePrice
    comparison = ranked.copy()
    predictions = hold[["Id", "SalePrice"]].copy()
    for i, name in enumerate(comparison.model):
        p = models[name].predict(x)
        predictions[name] = np.exp(p)
        comparison.loc[i, ["logRMSE", "RMSE", "MAE", "R2"]] = [
            root_mean_squared_error(np.log(y), p), root_mean_squared_error(y, np.exp(p)),
            mean_absolute_error(y, np.exp(p)), r2_score(y, np.exp(p))]
    winner = comparison.model.iloc[0]
    # Seçilmiş parametrlərlə hər ev yalnız həmin evi görməmiş modeldən proqnoz alır.
    oof = cross_val_predict(models[winner], features(fit), np.log(fit.SalePrice), cv=FOLDS, n_jobs=2)
    width = np.quantile(np.abs(np.log(fit.SalePrice) - oof), .8)
    predictions["error"] = predictions[winner] - y
    predictions["covered"] = np.abs(np.log(y / predictions[winner])) <= width
    comparison.to_csv(OUT / "metrics.csv", index=False)
    predictions.to_csv(OUT / "holdout.csv", index=False)
    return comparison, predictions, float(width)


def export_model(pipe):
    model = pipe.named_steps["reg"]
    if hasattr(model, "coef_"):
        return dict(bias=float(model.intercept_), coef=model.coef_.tolist())
    trees = []
    for estimator in model.estimators_.ravel():
        t = estimator.tree_
        trees.append([[int(f), float(c), int(l), int(r), float(v) * model.learning_rate]
                      for f, c, l, r, v in zip(t.feature, t.threshold, t.children_left,
                                                t.children_right, t.value.ravel())])
    return dict(bias=float(model.init_.constant_.item()), trees=trees)


def publish(train, test, models, scores, predictions, width):
    """Seçimdən sonra yekun təlim və statik interfeys üçün model parametrləri."""
    x, z = features(train), features(test)
    winner = scores.model.iloc[0]
    final = {k: clone(v).fit(x, np.log(train.SalePrice)) for k, v in models.items() if k != "Median"}
    prices = pd.DataFrame({name: np.exp(pipe.predict(z)) for name, pipe in final.items()})
    assert np.isfinite(prices).all().all() and (prices > 0).all().all()
    prices.insert(0, "Id", test.Id)
    prices.to_csv(OUT / "test_predictions.csv", index=False)
    sub = prices[["Id", winner]].rename(columns={winner: "SalePrice"})
    sub.to_csv(OUT / "submission.csv", index=False, float_format="%.2f")
    prep = final[winner].named_steps["prep"]
    number, category = prep.named_transformers_["num"], prep.named_transformers_["cat"]
    # Brauzerə yalnız test profilləri və qiyməti məlum olan satışların qısa xülasəsi gedir.
    payload = dict(
        winner=winner, width=width, coverage=predictions.covered.mean(),
        scores=scores.to_dict("records"), models={k: export_model(v) for k, v in final.items()},
        num=prep.transformers_[0][2], cat=prep.transformers_[1][2],
        means=number["scale"].mean_.tolist(), scales=number["scale"].scale_.tolist(),
        medians=number["impute"].statistics_.tolist(), modes=category["impute"].statistics_.tolist(),
        levels=[a.tolist() for a in category["encode"].categories_], logCols=LOG_COLS,
        profiles=json.loads(z.loc[test.Id.isin([1461, 1580, 1476, 1465])].to_json(orient="split", double_precision=15)),
        # Ümumi satış qrafikləri üçün 1 460 xam sətir əvəzinə qrupların sayını veririk.
        districts={key: dict(count=len(g), median=float(g.SalePrice.median()),
                             hist=np.histogram(g.SalePrice, bins=np.arange(0, 825000, 25000))[0].tolist())
                   for key, g in [("all", train), *train.groupby("Neighborhood")]},
        corr=train.drop(columns="Id").corr(numeric_only=True).SalePrice.drop("SalePrice").sort_values(
            ascending=False).to_dict(),
        missing=train.isna().sum().loc[lambda col: col > 0].sort_values(ascending=False).to_dict(),
        residuals=predictions[["Id","SalePrice",winner]].values.tolist())
    Path("data.js").write_text("export default " + json.dumps(payload, separators=(",", ":"),
                                                            allow_nan=False) + ";\n")
    return sub


if __name__ == "__main__":
    with threadpool_limits(limits=1):
        train, test = load()
        fit, hold = split(train)
        models, ranked = tune(fit)
        scores, pred, width = evaluate(models, ranked, fit, hold)
        print(scores.to_string(index=False), pred.covered.mean(), width)
        publish(train, test, models, scores, pred, width)
