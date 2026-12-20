import React, { useEffect, useLayoutEffect, useRef } from "react";

export const motionAllowed = () =>
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

// AwardsPack native-view-transition-text-reveal. Wrap words so line breaks stay natural.
export function RevealTitle({ children }) {
  let position = 0;
  return (
    <h1 aria-label={children}>
      {children.split(" ").map((word, i) => (
        <React.Fragment key={word + i}>
          {i ? " " : ""}
          <span aria-hidden="true" className="heading-word">
            {Array.from(word, (letter, k) => (
              <span style={{ "--i": position++ }} key={k}>
                {letter}
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </h1>
  );
}

// AwardsPack reactive-dot-grid. Only simulate springs while the pointer affects the dots.
export function DotGrid() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      host = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let dots = [],
      width,
      height,
      id = 0,
      px = -500,
      py = -500;
    const desktop = matchMedia(
      "(min-width:901px) and (prefers-reduced-motion:no-preference)",
    );
    function paint() {
      id = 0;
      ctx.clearRect(0, 0, width, height);
      let moving = false;
      for (const dot of dots) {
        const dx = dot.x - px,
          dy = dot.y - py,
          dist = Math.hypot(dx, dy);
        const effect = Math.max(0, 1 - dist / 95);
        const force = (effect * 13) / (dist || 1);
        dot.vx = (dot.vx + (dx * force - dot.ox) * 0.16) * 0.75;
        dot.vy = (dot.vy + (dy * force - dot.oy) * 0.16) * 0.75;
        dot.ox += dot.vx;
        dot.oy += dot.vy;
        if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.02) moving = true;
        ctx.globalAlpha = 0.18 + effect * 0.68;
        ctx.beginPath();
        ctx.arc(
          dot.x + dot.ox,
          dot.y + dot.oy,
          1 + effect * 1.35,
          0,
          2 * Math.PI,
        );
        ctx.fill();
      }
      if (moving) id = requestAnimationFrame(paint);
    }
    function size() {
      cancelAnimationFrame(id);
      id = 0;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height || !desktop.matches) return;
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.scale(scale, scale);
      ctx.fillStyle = "#629b86";
      dots = [];
      for (let y = 6; y < height; y += 15)
        for (let x = 6; x < width; x += 15)
          dots.push({ x, y, ox: 0, oy: 0, vx: 0, vy: 0 });
      paint();
    }
    function move(e) {
      if (!desktop.matches) return;
      const b = canvas.getBoundingClientRect();
      px = e.type === "pointerleave" ? -500 : e.clientX - b.left;
      py = e.clientY - b.top;
      if (!id) id = requestAnimationFrame(paint);
    }
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    desktop.addEventListener("change", size);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", move);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      desktop.removeEventListener("change", size);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", move);
    };
  }, []);
  return <canvas className="dots" aria-hidden="true" ref={ref} />;
}

// AwardsPack interactive-svg-bezier-curve. Displace the divider and damp its return.
export function SpringLine() {
  const line = useRef(null),
    animation = useRef(0),
    point = useRef({ x: 500, y: 0 });
  useEffect(() => () => cancelAnimationFrame(animation.current), []);
  function draw(y) {
    line.current?.setAttribute(
      "d",
      `M0 17 Q${point.current.x} ${17 + y},1000 17`,
    );
  }
  function pull(e) {
    if (e.pointerType !== "mouse" || !motionAllowed()) return;
    cancelAnimationFrame(animation.current);
    const box = e.currentTarget.getBoundingClientRect();
    point.current = {
      x: (1000 * (e.clientX - box.left)) / box.width,
      y: 1.8 * (e.clientY - box.top - 17),
    };
    draw(point.current.y);
  }
  function release() {
    if (!motionAllowed()) return draw(0);
    const t0 = performance.now();
    function tick(now) {
      const t = (now - t0) / 1000;
      if (t > 0.85) return draw(0);
      draw(point.current.y * Math.cos(t * 26) * Math.exp(-6 * t));
      animation.current = requestAnimationFrame(tick);
    }
    animation.current = requestAnimationFrame(tick);
  }
  return (
    <svg
      className="spring-line"
      viewBox="0 0 1000 34"
      preserveAspectRatio="none"
      aria-hidden="true"
      onPointerMove={pull}
      onPointerLeave={release}
    >
      <path
        ref={line}
        d="M0 17 Q500 17,1000 17"
        fill="none"
        stroke="currentColor"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// AwardsPack grid-layout-transition. FLIP the real table rows on a sort change.
export function useRowFlip(sort) {
  const body = useRef(null),
    prior = useRef(new Map());
  useLayoutEffect(() => {
    const rows = [...body.current.rows];
    const positions = new Map(rows.map((r) => [r, r.offsetTop]));
    for (const r of rows) {
      const dy = prior.current.get(r) - positions.get(r);
      if (dy && motionAllowed() && r.animate) {
        r.getAnimations().forEach((a) => a.cancel());
        r.animate(
          [
            { transform: `translateY(${dy}px)` },
            { transform: "translateY(0)" },
          ],
          { duration: 430, easing: "cubic-bezier(.2,.82,.24,1)" },
        );
      }
    }
    prior.current = positions;
  }, [sort]);
  return body;
}

// AwardsPack magnetic-project-cards. Apply a localized tilt to the sample preview.
export function SampleCard({ children, ...props }) {
  const face = useRef(null);
  function move(e) {
    if (e.pointerType !== "mouse" || !motionAllowed()) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5,
      y = (e.clientY - b.top) / b.height - 0.5;
    face.current.style.transform = `perspective(650px) translate3d(${x * 8}px,${y * 6}px,0) rotateX(${-y * 8}deg) rotateY(${x * 6}deg)`;
    face.current.style.setProperty("--spot", (x + 0.5) * 100 + "%");
  }
  return (
    <button
      {...props}
      onPointerMove={move}
      onPointerLeave={() => (face.current.style.transform = "")}
    >
      <span className="sample-face row" ref={face}>
        {children}
      </span>
    </button>
  );
}

// AwardsPack cursor-proximity-text-scramble. Only the monogram changes, never the name.
export function Member({ name, role }) {
  const monogram = useRef(null),
    frame = useRef(0);
  const letters = name
    .split(" ")
    .map((w) => w[0])
    .join("");
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function move(e) {
    if (!motionAllowed() || e.pointerType !== "mouse" || frame.current) return;
    const b = monogram.current.getBoundingClientRect();
    if (
      Math.hypot(
        e.clientX - b.left - b.width / 2,
        e.clientY - b.top - b.height / 2,
      ) > 115
    )
      return;
    const start = performance.now(),
      charset = "AMƏŞQÜVEXLRP";
    let step = -1;
    const tick = (now) => {
      const n = Math.floor((now - start) / 52);
      if (n >= 7) {
        monogram.current.textContent = letters;
        return;
      }
      if (n !== step) {
        step = n;
        monogram.current.textContent = Array.from(letters, (ch, i) =>
          n >= 4 + 2 * i
            ? ch
            : charset[Math.floor(Math.random() * charset.length)],
        ).join("");
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }
  function leave() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    monogram.current.textContent = letters;
  }
  return (
    <div className="member" onPointerMove={move} onPointerLeave={leave}>
      <span ref={monogram} aria-hidden="true">
        {letters}
      </span>
      <b>{name}</b>
      <p>{role}</p>
    </div>
  );
}

// AwardsPack cursor-hover-mask. Show the same property in the other light.
export function PreviewLens({ day, night }) {
  const ref = useRef(null);
  function move(e) {
    if (e.pointerType !== "mouse" || !motionAllowed()) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", e.clientX - rect.left + "px");
    ref.current.style.setProperty("--py", e.clientY - rect.top + "px");
    ref.current.classList.add("looking");
  }
  return (
    <div
      className="lens"
      aria-hidden="true"
      ref={ref}
      onPointerMove={move}
      onPointerLeave={() => ref.current.classList.remove("looking")}
    >
      <img src={night} alt="" />
      <img src={day} alt="" />
    </div>
  );
}

// AwardsPack spotlight-card-scroll. Draw the header rule in sync with document progress.
export function ScrollStroke({ page }) {
  const path = useRef(null);
  useEffect(() => {
    const line = path.current,
      distance = line.getTotalLength();
    line.style.strokeDasharray = String(distance);
    let id = 0;
    function update() {
      const end = document.documentElement.scrollHeight - innerHeight;
      const progress = end > 0 ? Math.max(0, Math.min(1, scrollY / end)) : 0;
      line.style.strokeDashoffset = String(distance * (1 - progress));
      id = 0;
    }
    function queue() {
      if (!id) id = requestAnimationFrame(update);
    }
    const ro = new ResizeObserver(queue);
    ro.observe(document.body);
    addEventListener("scroll", queue, { passive: true });
    update();
    return () => {
      ro.disconnect();
      removeEventListener("scroll", queue);
      cancelAnimationFrame(id);
    };
  }, [page]);
  return (
    <svg
      className="scroll-stroke"
      aria-hidden="true"
      viewBox="0 0 1000 2"
      preserveAspectRatio="none"
    >
      <path
        d="M 0 1 L 1000 1"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="1000"
        strokeDashoffset="1000"
        ref={path}
      />
    </svg>
  );
}
