import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  MapPin,
  ChartNoAxesCombined,
  Users,
  Layers,
  RotateCcw,
  Minus,
  Plus,
  Info,
  Shuffle,
  Check,
  CalendarDays,
  Scan,
  CarFront,
  Bath,
  DoorOpen,
  Star,
  X,
  BookOpen,
  ArrowUpRight,
  Printer,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import "./full.css";
import data from "./data";
import { MagneticButton, Price } from "./motion";
import photo from "./ames.png";
import { profiles, predict, changeProfile, ft2 } from "./predict";
import { Analysis, Models, Team } from "./pages.jsx";
import { districts, money, Select, decimal } from "./shared.jsx";

const tabs = [
  ["Proqnoz", House, "proqnoz"],
  ["Analiz", ChartNoAxesCombined, "analiz"],
  ["Modellər", Layers, "modeller"],
  ["Komanda", Users, "komanda"],
];
function current() {
  return Math.max(
    0,
    tabs.findIndex((t) => "#" + t[2] === location.hash),
  );
}
function App() {
  const [page, setPage] = useState(current);
  useEffect(() => {
    const go = () => {
      setPage(current());
      scrollTo(0, 0);
    };
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, []);
  return (
    <>
      <header>
        <div className="wrap bar">
          <a href="#proqnoz" className="brand" aria-label="Ames, əsas səhifə">
            <svg
              width="42"
              height="40"
              viewBox="0 0 42 40"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M1 19 21 2l20 17v18h-6V21L21 9 7 21v16H1Z" />
              <path d="m11 23 10-9 10 9v14h-6V25l-4-3-4 3v12h-6Z" />
            </svg>
            Ames
          </a>
          <nav>
            {tabs.map(([name, Icon, slug], i) => (
              <a
                key={slug}
                href={"#" + slug}
                aria-current={page === i ? "page" : undefined}
              >
                <Icon />
                {name}
              </a>
            ))}
          </nav>
          <a
            className="source"
            target="_blank"
            rel="noreferrer"
            href="https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/data"
          >
            <span className="k">k</span>Kaggle <ArrowUpRight />
          </a>
        </div>
      </header>
      <main className="wrap">
        <div hidden={page !== 0}>
          <Estimate />
        </div>
        {page === 1 ? (
          <Analysis />
        ) : page === 2 ? (
          <Models />
        ) : page === 3 ? (
          <Team />
        ) : null}
      </main>
      <footer className="wrap">
        <span>Qrup 2 &nbsp; / &nbsp; Ev qiymətlərinin proqnozu</span>
        <span>Ames, Ayova &nbsp; · &nbsp; 2006–2010</span>
      </footer>
    </>
  );
}

function Stepper({ label, Icon, min, max, value, set }) {
  return (
    <div>
      <div className="label">
        <Icon />
        {label}
      </div>
      <div className="control step">
        <button
          disabled={value <= min}
          onClick={() => set(value - 1)}
          aria-label={label + " azalt"}
        >
          <Minus />
        </button>
        <b>{value}</b>
        <button
          disabled={value >= max}
          onClick={() => set(value + 1)}
          aria-label={label + " artır"}
        >
          <Plus />
        </button>
      </div>
    </div>
  );
}

function Estimate() {
  const [base, setBase] = useState(() => profiles.find((p) => p.id === 1580));
  const [edits, set] = useState({});
  const [mode, setMode] = useState(data.winner);
  const [dialog, setDialog] = useState("");
  const modal = useRef(null);
  const hero = useRef(null);
  const [pin, setPin] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) =>
      setPin(entry.boundingClientRect.bottom < 0),
    );
    watch.observe(hero.current);
    return () => watch.disconnect();
  }, []);
  const x = changeProfile(base, edits),
    estimates = predict(x),
    price = estimates[mode];
  const area = Math.expm1(x.GrLivArea) * ft2;
  const chosen = data.scores.find((m) => m.model === mode);
  const median = data.districts[x.Neighborhood].median;
  const update = (key, val) => set((prev) => ({ ...prev, [key]: val }));
  function reset(profile) {
    setBase(profile);
    set({});
    setMode(data.winner);
  }
  function show(section) {
    setDialog(section);
    modal.current.showModal();
  }
  const interval = [
    price * Math.exp(-data.width),
    price * Math.exp(data.width),
  ];
  const labelArea = area.toFixed(0);
  const values = [
    ["Məhəllə", districts[x.Neighborhood]],
    ["Yaşayış sahəsi", labelArea + " m²"],
    ["Tikilmə ili", x.YearBuilt],
    ["Otaq sayı", x.TotRmsAbvGrd],
    ["Hamam sayı", x.FullBath],
    ["Qaraj tutumu", x.GarageCars],
    ["Ümumi keyfiyyət", x.OverallQual + "/10"],
  ];
  return (
    <>
      <div className="intro">
        <div>
          <h1>Ev qiymətlərinin proqnozu</h1>
          <p>Evin xüsusiyyətlərini dəyişdikcə qiymət avtomatik yenilənir.</p>
        </div>
        <MagneticButton className="outline" onClick={() => show("sample")}>
          <Shuffle />
          Nümunə seç
        </MagneticButton>
      </div>
      <div className="grid home">
        <section className="card form">
          <div className="row">
            <h2>Ev haqqında</h2>
            <button
              className="text"
              onClick={() => reset(profiles.find((p) => p.id === 1580))}
            >
              <RotateCcw />
              Sıfırla
            </button>
          </div>
          <div className="fields">
            <label className="wide">
              <span className="label">
                <MapPin />
                Məhəllə
              </span>
              <Select
                label="Məhəllə"
                value={x.Neighborhood}
                options={districts}
                change={(v) => update("Neighborhood", v)}
              />
            </label>
            <label className="wide range">
              <span className="row">
                <span className="label">
                  <Scan />
                  Yaşayış sahəsi
                </span>
                <strong>{labelArea} m²</strong>
              </span>
              <input
                type="range"
                min="35"
                max="400"
                step="1"
                aria-label="Yaşayış sahəsi"
                value={labelArea}
                style={{ "--fill": (area - 35) / 3.65 + "%" }}
                onChange={(e) => update("area", +e.target.value)}
              />
              <span className="row ends">
                <span>35 m²</span>
                <span>400 m²</span>
              </span>
            </label>
            <label>
              <span className="label">
                <CalendarDays />
                Tikilmə ili
              </span>
              <Select
                label="Tikilmə ili"
                value={x.YearBuilt}
                options={Array.from({ length: 139 }, (_, i) => 2010 - i)}
                change={(v) => update("YearBuilt", +v)}
              />
            </label>
            <Stepper
              label="Otaq sayı"
              Icon={DoorOpen}
              min={2}
              max={14}
              value={x.TotRmsAbvGrd}
              set={(v) => update("TotRmsAbvGrd", v)}
            />
            <Stepper
              label="Hamam sayı"
              Icon={Bath}
              min={0}
              max={3}
              value={x.FullBath}
              set={(v) => update("FullBath", v)}
            />
            <Stepper
              label="Qaraj yeri"
              Icon={CarFront}
              min={0}
              max={4}
              value={x.GarageCars}
              set={(v) => update("GarageCars", v)}
            />
            <div className="wide">
              <div className="row">
                <span className="label">
                  <Star />
                  Ümumi keyfiyyət
                </span>
                <b className="grade">
                  {
                    [
                      "",
                      "Çox aşağı",
                      "Aşağı",
                      "Zəif",
                      "Ortadan aşağı",
                      "Orta",
                      "Ortadan yuxarı",
                      "Yaxşı",
                      "Çox yaxşı",
                      "Əla",
                      "Mükəmməl",
                    ][x.OverallQual]
                  }
                </b>
              </div>
              <div className="grades" role="group" aria-label="Ümumi keyfiyyət">
                {Array.from({ length: 10 }, (_, i) => (
                  <button
                    key={i}
                    aria-pressed={x.OverallQual === i + 1}
                    onClick={() => update("OverallQual", i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="card result">
          <img src={photo} alt="" className="home-photo" />
          <div className="hero" ref={hero}>
            <div className="row">
              <span className="eyebrow">Təxmini satış qiyməti</span>
              <Select
                label="Proqnoz modeli"
                small
                value={mode}
                options={data.scores
                  .filter((m) => m.model !== "Median")
                  .map((m) => m.model)}
                change={setMode}
              />
            </div>
            <Price value={price} />
            <div className="address">
              <MapPin />
              {districts[x.Neighborhood]}, Ames
            </div>
          </div>
          <div className="metrics">
            <div>
              <span>1 m² üçün</span>
              <b>{money(price / area)}</b>
            </div>
            <div>
              <span>Məhəllə medianı</span>
              <b>{money(median)}</b>
            </div>
            <div>
              <span>Modelin R² göstəricisi</span>
              <b>{decimal(chosen.R2, 3)}</b>
            </div>
          </div>
          <div className="actions">
            <button className="outline" onClick={() => show("details")}>
              <Info />
              Hesablama
            </button>
            <MagneticButton className="primary" onClick={() => show("report")}>
              <BookOpen />
              Hesabata bax
            </MagneticButton>
          </div>
        </section>
      </div>
      {pin && (
        <button
          className="pin"
          onClick={() => hero.current.scrollIntoView({ behavior: "smooth" })}
        >
          <span>{mode}</span>
          <b>{money(price)}</b>
        </button>
      )}
      <div className="footnote">
        <Info />{" "}
        <span>
          Proqnoz 2006–2010-cu illərdə ABŞ-ın Ames şəhərindəki satışlara
          əsaslanır. Qiymətlər ABŞ dolları ilədir.
        </span>
      </div>
      <section className="card compare">
        <div className="row">
          <h2>Eyni ev üzrə proqnozlar</h2>
          <a className="text" href="#modeller">
            <Layers />
            Model nəticələri
          </a>
        </div>
        {data.scores
          .filter((m) => m.model !== "Median")
          .map(({ model }) => (
            <button
              key={model}
              className={"modelrow " + (mode === model ? "selected" : "")}
              onClick={() => setMode(model)}
            >
              <span>{model}</span>
              <span className="track">
                <i
                  style={{
                    width:
                      (100 * estimates[model]) /
                        Math.max(...Object.values(estimates)) +
                      "%",
                  }}
                />
              </span>
              <b>{money(estimates[model])}</b>
            </button>
          ))}
      </section>
      <dialog
        ref={modal}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <article>
          <div className="row">
            <h2>
              {dialog === "sample"
                ? "Nümunə evlər"
                : dialog === "details"
                  ? "Proqnoz necə hesablanır?"
                  : "Qiymət hesabatı"}
            </h2>
            <button
              className="icon"
              aria-label="Bağla"
              onClick={() => modal.current.close()}
            >
              <X />
            </button>
          </div>
          {dialog === "sample" ? (
            <>
              <p>
                Hər nümunə Kaggle testindən bir evin xüsusiyyətlərini yükləyir.
              </p>
              {profiles.map((p) => (
                <button
                  key={p.id}
                  className="sample row"
                  onClick={() => {
                    reset(p);
                    modal.current.close();
                  }}
                >
                  <span>
                    <b>{districts[p.Neighborhood]}</b>
                    <small>
                      {Math.round(Math.expm1(p.GrLivArea) * ft2)} m² ·{" "}
                      {p.TotRmsAbvGrd} otaq · {p.YearBuilt}
                    </small>
                  </span>
                  {base.id === p.id && <Check />}
                </button>
              ))}
            </>
          ) : (
            <>
              {dialog === "report" ? (
                <>
                  <div className="reportprice">{money(price)}</div>
                  <p>{mode} · Ames, Ayova · 2010</p>
                  {values.map(([k, v]) => (
                    <div key={k} className="pair row">
                      <span>{k}</span>
                      <b>{v}</b>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <p>
                    Seçdiyiniz model <b>{mode}</b> qiymətin natural loqarifmini
                    hesablayır. Eksponent funksiyası nəticəni dollara çevirir.
                  </p>
                  <p>
                    Modelin 292 evdə orta mütləq xətası{" "}
                    <b>{money(chosen.MAE)}</b> olub. R² həmin evlərin
                    qiymətindəki dəyişkənliyin modelin izah etdiyi payını
                    göstərir.
                  </p>
                </>
              )}
              {mode === data.winner && (
                <p>
                  Empirik aralıq{" "}
                  <b>
                    {money(interval[0])} – {money(interval[1])}
                  </b>
                  . Təlimdə qatdankənar mütləq log-xətaların 80-ci persentilini
                  götürdük. Yoxlamada evlərin {decimal(data.coverage * 100, 1)}
                  %-i bu qayda ilə hesablanan aralığa düşdü.
                </p>
              )}
              <p>
                79 əlamətin əsası Kaggle testindəki {base.id} nömrəli evdir.
                Dəyişmədiyiniz xüsusiyyətlər həmin nümunədən gəlir. Tikinti ili
                təmir və qaraj illərini, qaraj tutumu isə qaraj sahəsini də
                uyğunlaşdırır. Yaşayış sahəsi yerüstü hissəni əhatə edir. Otaq
                sayına hamamlar daxil deyil.
              </p>
              <p>
                Bu tədris modeli tarixi satışlara əsaslanır. Şəkil
                illüstrasiyadır. Nadir kombinasiyalarda xəta arta bilər.
              </p>
              {dialog === "report" && (
                <button className="primary" onClick={() => window.print()}>
                  <Printer />
                  Çap et və ya PDF saxla
                </button>
              )}
            </>
          )}
        </article>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
