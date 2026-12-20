import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  House,
  ChartNoAxesCombined,
  Layers,
  Users,
  Sun,
  Moon,
  X,
  ArrowUpRight,
  Check,
} from "lucide-react";
import { motionAllowed, ScrollStroke } from "./effects";

const sections = [
  ["Proqnoz", House, "proqnoz"],
  ["Analiz", ChartNoAxesCombined, "analiz"],
  ["Modellər", Layers, "modeller"],
  ["Komanda", Users, "komanda"],
];
const kaggle =
  "https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/data";
export const current = () =>
  Math.max(
    0,
    sections.findIndex(([, , hash]) => location.hash === "#" + hash),
  );

function Brand() {
  return (
    <a href="#proqnoz" className="wordmark" aria-label="Ames, əsas səhifə">
      <svg width="45" height="45" viewBox="0 0 48 48" aria-hidden="true">
        <rect width="48" height="48" rx="15" fill="currentColor" />
        <path
          d="m9.5 22.5 14.5-13 14.5 13V37h-4.6V24.6L24 15.7l-10 8.9V37H9.5zM18 27l6-5.6 6 5.6v10h-4v-8l-2-1.9-2 1.9v8h-4z"
          fill="var(--stamp)"
        />
      </svg>
      Ames
    </a>
  );
}

// AwardsPack 3d-letters-menu-hover: stagger the facing word and a turned copy.
function RollWord({ label }) {
  return (
    <span aria-hidden="true" className="roll">
      {Array.from(label, (char, index) => (
        <span key={index} style={{ "--i": index }} data-char={char}>
          {char}
        </span>
      ))}
    </span>
  );
}

function ThemeSwitch() {
  const [dark, toggle] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  const busy = useRef(false);
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme:dark)");
    function change(e) {
      try {
        if (localStorage.getItem("ames-theme")) return;
      } catch {}
      document.documentElement.dataset.theme = e.matches ? "dark" : "light";
      document.querySelector('meta[name="theme-color"]').content = e.matches
        ? "#0b1518"
        : "#f5f6f2";
      toggle(e.matches);
    }
    system.addEventListener("change", change);
    return () => system.removeEventListener("change", change);
  }, []);
  function switchTheme(e) {
    if (busy.current) return;
    const button = e.currentTarget;
    const { x, y, width, height } = button.getBoundingClientRect();
    const theme = dark ? "light" : "dark";
    const commit = () => {
      document.documentElement.dataset.theme = theme;
      document.querySelector('meta[name="theme-color"]').content = dark
        ? "#f5f6f2"
        : "#0b1518";
      try {
        localStorage.setItem("ames-theme", theme);
      } catch {}
      flushSync(() => toggle(!dark));
    };
    // AwardsPack layered-clip-path-transition: open a new layer at the control.
    if (!document.startViewTransition || !motionAllowed()) return commit();
    busy.current = true;
    const root = document.documentElement;
    const cx = x + width / 2,
      cy = y + height / 2;
    root.style.setProperty("--origin", cx + "px " + cy + "px");
    root.style.setProperty(
      "--radius",
      Math.hypot(
        Math.max(cx, innerWidth - cx),
        Math.max(cy, innerHeight - cy),
      ) + "px",
    );
    root.classList.add("switching");
    const transition = document.startViewTransition(commit);
    transition.finished.finally(() => {
      root.classList.remove("switching");
      busy.current = false;
    });
  }
  const label = dark ? "Açıq rejimə keç" : "Tünd rejimə keç";
  return (
    <button
      className="theme-switch"
      title={label}
      aria-label={label}
      onClick={switchTheme}
    >
      <Sun />
      <Moon />
    </button>
  );
}

export function Navigation({ page }) {
  const drawer = useRef(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const media = matchMedia("(min-width: 901px)");
    const close = () => drawer.current?.close();
    media.addEventListener("change", close);
    addEventListener("hashchange", close);
    return () => {
      media.removeEventListener("change", close);
      removeEventListener("hashchange", close);
    };
  }, []);
  return (
    <header className="mast">
      <div className="mast-inner">
        <Brand />
        <ScrollStroke page={page} />
        {/* AwardsPack bouncy-jelly-menu: spring the active marker between targets. */}
        <nav
          aria-label="Əsas naviqasiya"
          className="island"
          style={{ "--section": page }}
        >
          <span className="marker" aria-hidden="true">
            <i key={page} />
          </span>
          {sections.map(([label, Icon, slug], i) => (
            <a
              key={slug}
              href={"#" + slug}
              aria-label={label}
              aria-current={page === i ? "page" : undefined}
            >
              <Icon />
              <RollWord label={label} />
            </a>
          ))}
        </nav>
        <div className="tools">
          <ThemeSwitch />
          <a href={kaggle} className="dataset" target="_blank" rel="noreferrer">
            <span>k</span>Kaggle
            <ArrowUpRight />
          </a>
          <button
            className="open-menu"
            aria-expanded={expanded}
            aria-controls="drawer"
            onClick={() => {
              drawer.current.showModal();
              setExpanded(true);
            }}
          >
            Menyu <span className="burger" aria-hidden="true" />
          </button>
        </div>
      </div>
      {/* AwardsPack sliding-stairs-menu: five right-to-left strips, followed by the links. */}
      <dialog
        className="drawer"
        aria-label="Mobil menyu"
        ref={drawer}
        id="drawer"
        onClose={() => setExpanded(false)}
      >
        <div className="stairs" aria-hidden="true">
          {[4, 3, 2, 1, 0].map((i) => (
            <i key={i} style={{ "--i": i }} />
          ))}
        </div>
        <div className="sheet">
          <div className="row">
            <b>Ames</b>
            <button
              aria-label="Menyunu bağla"
              onClick={() => drawer.current.close()}
            >
              <X />
            </button>
          </div>
          <nav aria-label="Səhifələr">
            {sections.map(([label, Icon, slug], i) => (
              <a
                key={slug}
                style={{ "--i": i }}
                href={"#" + slug}
                onClick={() => {
                  drawer.current.close();
                  scrollTo(0, 0);
                }}
                aria-current={page === i ? "page" : undefined}
              >
                <Icon />
                {label}
                {page === i && <Check />}
              </a>
            ))}
          </nav>
          <a
            className="drawer-source"
            href={kaggle}
            target="_blank"
            rel="noreferrer"
          >
            Kaggle House Prices <ArrowUpRight />
          </a>
        </div>
      </dialog>
    </header>
  );
}
