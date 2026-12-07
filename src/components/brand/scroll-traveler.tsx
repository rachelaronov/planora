"use client";

import { useEffect, useRef } from "react";

// Page progress: on wide screens a tiny traveler walks down a dashed trail in the right margin
// toward a flag; on smaller screens a thin sunset line fills along the bottom of the header.
// Decorative only (aria-hidden). The walking bob is skipped for reduced motion.

export function ScrollTraveler() {
  const rail = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let stop: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 200 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      rail.current?.style.setProperty("--p", String(p));
      rail.current?.toggleAttribute("data-hidden", max <= 200);
      line.current?.style.setProperty("transform", `scaleX(${p})`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
      rail.current?.setAttribute("data-walking", "");
      clearTimeout(stop);
      stop = setTimeout(() => rail.current?.removeAttribute("data-walking"), 220);
    };
    // Page height changes when results load, so re-measure on resize of the body too.
    const ro = new ResizeObserver(() => onScroll());
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(stop);
    };
  }, []);

  return (
    <>
      {/* small screens: thin progress line under the header */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] xl:hidden">
        <div ref={line} className="bg-sunset h-full origin-left" style={{ transform: "scaleX(0)" }} />
      </div>

      {/* wide screens: trail in the right margin */}
      <div
        ref={rail}
        aria-hidden
        className="group pointer-events-none fixed top-28 right-8 bottom-10 hidden w-6 transition-opacity data-hidden:opacity-0 xl:block"
        style={{ "--p": 0 } as React.CSSProperties}
      >
        {/* dashed trail, solid where walked */}
        <div className="border-cobalt/25 absolute inset-y-0 left-1/2 border-l-2 border-dashed" />
        <div className="bg-sunset absolute top-0 left-1/2 w-0.5 -translate-x-1/2" style={{ height: "calc(var(--p) * 100%)" }} />
        {/* start dot and destination flag */}
        <span className="bg-cobalt absolute -top-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full" />
        <svg viewBox="0 0 16 22" className="absolute -bottom-1 left-1/2 h-6 w-4 -translate-x-[3px]">
          <path d="M2 22 V2" stroke="#16181f" strokeWidth="2" />
          <path d="M3 2 L15 6 L3 10Z" fill="#e8392b" />
        </svg>
        {/* the traveler */}
        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-full" style={{ top: "calc(var(--p) * 100%)" }}>
          <svg
            viewBox="-7 -24 14 25"
            className="h-7 w-4 motion-safe:group-data-walking:animate-[pl-walk_0.3s_steps(2)_infinite]"
          >
            <path fill="#16181f" d="M-4.4 0 L-1.4 -9.4 L2 -9.4 L4.2 0 L2.2 0 L0.4 -5.2 L-2.4 0Z" />
            <path fill="#e8392b" d="M-4.6 -18 C-5.6 -18 -6 -16 -5.6 -13 L-5.2 -10.6 L-2 -10.6Z" />
            <path fill="#f06c8f" d="M-2.4 -9.2 L-3 -16.6 C-2.8 -18.6 1.6 -18.8 2.2 -16.8 L2.4 -9.2Z" />
            <circle fill="#16181f" cx="0" cy="-20.6" r="2.5" />
          </svg>
        </div>
      </div>
    </>
  );
}
