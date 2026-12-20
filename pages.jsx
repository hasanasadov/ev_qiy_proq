import { RevealTitle, DotGrid, Member, useRowFlip } from "./effects";
import React, { useState } from "react";
import { BookOpen, Check, ChevronDown } from "lucide-react";
import { Select, districts, money, number, decimal } from "./shared";
import data from "./data";
const labels = {
  OverallQual: "Ümumi keyfiyyət",
  GrLivArea: "Yaşayış sahəsi",
  GarageCars: "Qaraj tutumu",
  GarageArea: "Qaraj sahəsi",
  TotalBsmtSF: "Zirzəmi sahəsi",
  "1stFlrSF": "Birinci mərtəbə",
  FullBath: "Tam hamam sayı",
  TotRmsAbvGrd: "Otaq sayı",
  PoolQC: "Hovuzun keyfiyyəti",
  MiscFeature: "Əlavə tikili",
  Alley: "Arxa keçid",
  Fence: "Hasar",
  FireplaceQu: "Kaminin keyfiyyəti",
  LotFrontage: "Küçə cəbhəsi",
  GarageType: "Qaraj növü",
  GarageYrBlt: "Qarajın tikilmə ili",
  GarageFinish: "Qarajın tamamlama səviyyəsi",
  GarageQual: "Qaraj keyfiyyəti",
  GarageCond: "Qarajın vəziyyəti",
};
function Bars({ missing = false }) {
  return Object.entries(missing ? data.missing : data.corr)
    .slice(0, missing ? 6 : 8)
    .map(([k, n]) => (
      <div key={k} className="modelrow" title={k}>
        <span>{labels[k] || k}</span>
        <span className="track">
          <i style={{ width: (100 * n) / (missing ? 1460 : 1) + "%" }} />
        </span>
        <b>{missing ? number(n) : decimal(n, 3)}</b>
      </div>
    ));
}
export function Analysis() {
  const [area, set] = useState("all");
  const { hist, median, count } = data.districts[area];
  const [bin, focus] = useState(null);
  return (
    <>
      <div className="intro">
        <DotGrid />
        <div>
          <RevealTitle>Satışların analizi</RevealTitle>
          <p>
            1 460 ev, 25 məhəllə və 79 əlamət əsasında Ames bazarının mənzərəsi.
          </p>
        </div>
      </div>
      <section className="card content">
        <div className="row split">
          <h2>Qiymət paylanması</h2>
          <Select
            label="Məhəllə üzrə filtr"
            options={{ all: "Bütün məhəllələr", ...districts }}
            value={area}
            change={(v) => {
              set(v);
              focus(null);
            }}
          />
        </div>
        <p>
          {number(count)} ev · Median <b>{money(median)}</b>
        </p>
        <div className="hist" onMouseLeave={() => focus(null)}>
          {hist.map((v, i) => (
            <button
              key={area + i}
              style={{ "--i": i }}
              className={bin === i ? "active" : ""}
              aria-label={
                i * 25 + "–" + (i + 1) * 25 + " min dollar, " + v + " ev"
              }
              onMouseEnter={() => focus(i)}
              onClick={() => focus(i)}
              onFocus={() => focus(i)}
            >
              <i style={{ height: (v / Math.max(...hist)) * 100 + "%" }} />
            </button>
          ))}
        </div>
        <div className="row ends">
          {[0, 200, 400, 600, 800].map((v) => (
            <span key={v}>{v} min $</span>
          ))}
        </div>
        <p className="caption">
          {bin === null
            ? "Ev sayını görmək üçün qiymət sütununu seçin."
            : money(bin * 25000) +
              " – " +
              money((bin + 1) * 25000 - 1) +
              " aralığında " +
              hist[bin] +
              " ev var."}
        </p>
      </section>
      <div className="grid halves">
        <section className="card content">
          <h2>Qiymətlə korrelyasiya</h2>
          <p>Ən yüksək müsbət Pearson əmsalları</p>
          <Bars />
          <p>
            Keyfiyyət və yaşayış sahəsi ilk iki yerdədir. Bu əlaqələr
            səbəbiyyəti sübut etmir.
          </p>
        </section>
        <section className="card content">
          <h2>Boş dəyərlər</h2>
          <p>Ən çox boş qeyd olan sütunlar</p>
          <Bars missing />
          <p>
            1 453 evdə hovuz yoxdur. Bu halı ayrıca kodlaşdırdıq. Küçə
            cəbhəsinin uzunluğu kimi naməlum ədədi dəyərləri təlim medianı ilə
            doldurduq.
          </p>
        </section>
      </div>
      <section className="card content">
        <h2>Qiymətin loqarifmi</h2>
        <p>
          Satış qiymətinin asimmetriyası natural loqarifmdən sonra 1,883-dən
          0,121-ə enir. Bu miqyasda 100 000 dollarlıq evdə 10 000 dollar və 200
          000 dollarlıq evdə 20 000 dollar artıq proqnoz eyni xəta yaradır.
        </p>
      </section>
    </>
  );
}

export function Models() {
  const [sort, choose] = useState("cv");
  const rowRef = useRowFlip(sort);
  const cols = {
    cv: "CV log-RMSE",
    logRMSE: "Log-RMSE",
    RMSE: "RMSE ($)",
    MAE: "MAE ($)",
    R2: "R²",
  };
  const [dot, focus] = useState(data.residuals.find((d) => d[0] === 692));
  return (
    <>
      <div className="intro">
        <DotGrid />
        <div>
          <RevealTitle>Modellərin müqayisəsi</RevealTitle>
          <p>1 168 evdə beşqat çarpaz yoxlama, 292 evdə yekun sınaq.</p>
        </div>
      </div>
      <section className="card content">
        <h2>Qiymətləndirmə nəticələri</h2>
        <label className="metric-select">
          Müqayisə meyarı
          <Select
            label="Müqayisə meyarı"
            options={cols}
            value={sort}
            change={choose}
          />
        </label>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                {Object.entries(cols).map(([k, name]) => (
                  <th key={k} className={sort === k ? "shown" : ""}>
                    <button aria-pressed={sort === k} onClick={() => choose(k)}>
                      {name}
                      {sort === k && (k === "R2" ? " ↑" : " ↓")}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody ref={rowRef}>
              {[...data.scores]
                .sort((a, b) => (a[sort] - b[sort]) * (sort === "R2" ? -1 : 1))
                .map((row) => (
                  <tr key={row.model}>
                    <td>
                      {row.model}
                      {row.model === data.winner && (
                        <Check aria-label="Seçilmiş model" />
                      )}
                    </td>
                    {Object.keys(cols).map((k) => (
                      <td key={k} className={sort === k ? "shown" : ""}>
                        {["MAE", "RMSE"].includes(k)
                          ? number(row[k])
                          : decimal(row[k], 5)}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p>
          <span className="table-help">
            Sıralamaq üçün sütun başlığına toxunun.{" "}
          </span>
          CV log-RMSE model seçimini, digər göstəricilər yekun yoxlamanı əks
          etdirir. R² üçün yüksək, xətalar üçün aşağı nəticə daha yaxşıdır.
        </p>
        <p>
          <b>Gradient Boosting</b> çarpaz yoxlamada ən aşağı log-RMSE verdi.
          Yekun sınaqda Ridge log-RMSE, Linear isə dollarla RMSE və MAE üzrə
          öndədir. Seçimi sınaqdan əvvəl etdik.
        </p>
      </section>
      <div className="grid halves">
        <section className="card content">
          <h2>Faktiki və təxmini qiymət</h2>
          <p>Gradient Boosting · 292 ev · min dollar</p>
          <svg
            viewBox="0 0 490 330"
            className="plot"
            aria-label="Üfüqi ox faktiki, şaquli ox proqnoz qiymətidir"
          >
            {[0, 200, 400, 600, 800].map((v) => (
              <g key={v}>
                <path d={`M40 ${288 - v * 0.335}h420`} stroke="#e1e5e4" />
                <text x={40 + v * 0.525} y="310" textAnchor="middle">
                  {v}
                </text>
                <text x="30" y={293 - v * 0.335} textAnchor="end">
                  {v}
                </text>
              </g>
            ))}
            <path
              d="M40 288 460 20"
              strokeDasharray="5 5"
              stroke="#b7853f"
              strokeWidth="2"
            />
            {data.residuals.map((d) => (
              <circle
                key={d[0]}
                cx={40 + d[1] * 0.000525}
                cy={288 - d[2] * 0.000335}
                r={dot === d ? 6 : 3.6}
                fill={dot === d ? "#b45b2d" : "#13634fc0"}
                onMouseEnter={() => focus(d)}
                onClick={() => focus(d)}
              />
            ))}
          </svg>
          <p>
            Ev №{dot[0]} · Faktiki {money(dot[1])} · Proqnoz {money(dot[2])}
          </p>
          <p>
            Üfüqi ox faktiki qiyməti, şaquli ox proqnozu göstərir. Xəttin
            altında qalan evlər üçün model aşağı qiymət verib.
          </p>
        </section>
        <section className="card content">
          <h2>Metodologiya</h2>
          {[
            [
              "Məlumatların hazırlanması",
              "Id modeldən çıxarıldı. 79 əlamətə yaş, hamamların çəkili sayı və ümumi sahə daxil olmaqla səkkiz yeni əlamət əlavə etdik. Hər qatda median, moda, standartlaşdırma və OneHotEncoder yalnız təlim hissəsinə uyğunlaşdırıldı.",
            ],
            [
              "Parametrlərin seçimi",
              "GridSearchCV ilə 22 variantı eyni 5 qatda sınadıq. Ridge üçün α = 10, Lasso üçün α = 0,001 seçildi. Gradient Boosting 450 ağac, 3 səviyyə dərinlik, 0,05 öyrənmə sürəti və kvadratik itki ilə ən yaxşı orta nəticəni verdi.",
            ],
            [
              "Xətaları necə oxuyaq?",
              "MAE orta mütləq xətadır. RMSE böyük səhvlərə daha çox çəki verir. Log-RMSE qiymətlərin natural loqarifmlərini müqayisə edir. R² qiymətin dəyişkənliyinin hansı hissəsinin izah olunduğunu göstərir.",
            ],
            [
              "Nəticələrin sərhədləri",
              "Yekun yoxlamada 755 000 dollara satılan 692 nömrəli ev üçün proqnoz 548 368 dollar oldu. Nadir, bahalı evlərdə səhv böyük ola bilər. Kaggle testinə aid 1 459 qiymət gizlidir. Nəticələr yerli sınağa aiddir.",
            ],
          ].map(([title, body], i) => (
            <details key={title} open={i === 0}>
              <summary>
                {title}
                <ChevronDown />
              </summary>
              <p>{body}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  );
}
export function Team() {
  return (
    <>
      <div className="intro">
        <DotGrid />
        <div>
          <RevealTitle>Qrup 2</RevealTitle>
          <p>Ev qiymətlərinin proqnozu · Reqressiya layihəsi</p>
        </div>
      </div>
      <section className="card content">
        <h2>Təqdimatda iş bölgüsü</h2>
        {[
          ["Həsənəli Asadov", "Tədqiqat sualı və məlumat dəsti"],
          ["Riad Qurbanov", "Vizual təhlil və korrelyasiya"],
          ["Vaqif Pashayev", "Təmizləmə və yeni əlamətlər"],
          ["Ayxan Aliyev", "Modellər və parametr axtarışı"],
          ["Baloglan Ahmadov", "Xəta təhlili və canlı nümayiş"],
        ].map(([name, role]) => (
          <Member key={name} name={name} role={role} />
        ))}
      </section>
      <section className="card content">
        <h2>Mənbələr</h2>
        <p>
          Dean De Cock-un Ames şəhəri üzrə araşdırmasının Kaggle versiyasından
          istifadə etdik. Modelləri Python və scikit-learn ilə öyrətdik. React
          tətbiqi proqnozları birbaşa brauzerinizdə hesablayır.
        </p>
        <div className="sources">
          {[
            [
              "İnteraktiv təqdimat",
              "https://ev.asadov.tech/teqdimat.html",
            ],
            [
              "Layihənin GitHub reposu",
              "https://github.com/hasanasadov/ev_qiy_proq",
            ],
            [
              "Kaggle House Prices",
              "https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/data",
            ],
            [
              "Dean De Cock (2011)",
              "https://anthology-of-data.science/resources/decock2011ames.pdf",
            ],
            [
              "CSV nüsxəsi",
              "https://github.com/zeyongj/House-Prices-Advanced-Regression-Techniques",
            ],
            [
              "Scikit-learn",
              "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html",
            ],
          ].map(([name, url]) => (
            <a
              key={url}
              className="text"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              <BookOpen />
              {name}
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
