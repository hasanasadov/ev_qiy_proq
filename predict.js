import data from "./data.js";

export const ft2 = 0.09290304;
export const profiles = data.profiles.data.map((values, i) => ({
  id: 1461 + data.profiles.index[i],
  ...Object.fromEntries(
    data.profiles.columns.map((name, j) => [name, values[j]]),
  ),
}));

// Profiles already contain the row-wise features. Recompute only affected fields.
export function changeProfile(base, options) {
  const x = { ...base, ...options };
  const area =
    options.area === undefined
      ? Math.expm1(base.GrLivArea)
      : options.area / ft2;
  x.GrLivArea = Math.log1p(area);
  x.TotalSF = Math.log1p(area + (x.TotalBsmtSF ?? 0));
  x.QualArea = x.OverallQual * x.GrLivArea;
  x.Age = Math.max(0, x.YrSold - x.YearBuilt);
  x.YearRemodAdd = Math.max(x.YearBuilt, base.YearRemodAdd);
  x.SinceRemodel = Math.max(0, x.YrSold - x.YearRemodAdd);
  x.Baths = x.FullBath + x.BsmtFullBath + (x.HalfBath + x.BsmtHalfBath) / 2;
  x.HasGarage = Number(x.GarageCars > 0);
  if (!x.HasGarage) {
    Object.assign(x, {
      GarageArea: 0,
      GarageYrBlt: 0,
      GarageType: "Absent",
      GarageFinish: "Absent",
      GarageCond: "Absent",
      GarageQual: "Absent",
    });
  } else {
    x.GarageYrBlt = Math.max(x.YearBuilt, base.GarageYrBlt);
    x.GarageArea = (base.GarageArea * x.GarageCars) / base.GarageCars;
  }
  return x;
}

function encode(row) {
  const v = data.num.map(
    (key, i) =>
      ((row[key] ?? data.medians[i]) - data.means[i]) / data.scales[i],
  );
  data.cat.forEach((key, i) => {
    const category = row[key] ?? data.modes[i];
    for (const value of data.levels[i]) v.push(Number(value === category));
  });
  return v;
}

// Scikit-learn casts tree inputs to float32 but keeps thresholds at double precision.
function treeScore(tree, vector) {
  let n = 0;
  while (tree[n][0] !== -2) {
    const [index, threshold, left, right] = tree[n];
    n = Math.fround(vector[index]) <= threshold ? left : right;
  }
  return tree[n][4];
}

export function predict(row) {
  const v = encode(row);
  return Object.fromEntries(
    Object.entries(data.models).map(([name, m]) => {
      const logPrice = m.trees
        ? m.trees.reduce((sum, t) => sum + treeScore(t, v), m.bias)
        : m.coef.reduce((sum, b, i) => sum + b * v[i], m.bias);
      return [name, Math.exp(logPrice)];
    }),
  );
}
