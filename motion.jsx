import React, { useEffect, useRef } from "react";
import { money } from "./shared";

// AwardsPack / physics-effects/magnetic-button. Keep the hit area fixed.
export function MagneticButton({ children, ...props }) {
  function follow(e) {
    if (
      e.pointerType !== "mouse" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width / 2) * 0.08;
    const dy = (e.clientY - rect.top - rect.height / 2) * 0.19;
    button.firstElementChild.style.transform = `translate3d(${dx}px,${dy}px,0)`;
  }
  return (
    <button
      {...props}
      onPointerMove={follow}
      onPointerLeave={(e) =>
        (e.currentTarget.firstElementChild.style.transform = "")
      }
    >
      <span className="magnetic">{children}</span>
    </button>
  );
}

// AwardsPack / canon-counter-reveal adapted to live prices. Announce only the final amount.
export function Price({ value }) {
  const display = useRef(null);
  const current = useRef(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = value;
      display.current.textContent = money(value);
      return;
    }
    const start = performance.now(),
      previous = current.current;
    let frame;
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 320));
      current.current = previous + (value - previous) * (1 - (1 - t) ** 4);
      display.current.textContent = money(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <div className="price">
      <span aria-hidden="true" ref={display}>
        {money(current.current)}
      </span>
      <span className="sr" aria-live="polite">
        {money(value)}
      </span>
    </div>
  );
}
