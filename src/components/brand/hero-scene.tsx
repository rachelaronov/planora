"use client";

import { useEffect, useRef } from "react";

// Flat vintage-poster beach at sunset: giant sun, layered sea, palms, two tiny surfers.
// Layers drift at different speeds on scroll (parallax). Off for reduced motion.
// The sky is transparent: the parent section supplies the cobalt.

const INK = "#16181f";

function Palm({ x, y, h, lean, s = 1 }: { x: number; y: number; h: number; lean: number; s?: number }) {
  const tx = x + lean;
  const ty = y - h;
  const w = 7 * s;
  const trunk = `M${x - w} ${y} C${x - w + lean * 0.2} ${y - h * 0.5} ${tx - w * 0.5 - lean * 0.15} ${ty + h * 0.2} ${tx - 3 * s} ${ty}
    L${tx + 3 * s} ${ty} C${tx + w * 0.5 - lean * 0.1} ${ty + h * 0.2} ${x + w + lean * 0.25} ${y - h * 0.5} ${x + w} ${y}Z`;
  // fronds: [angle in degrees, length]
  const fronds: [number, number][] = [
    [-170, 95], [-140, 105], [-110, 80], [-70, 85], [-35, 105], [-8, 95], [160, 70], [20, 70],
  ];
  return (
    <g fill={INK}>
      <path d={trunk} />
      {fronds.map(([a, len], i) => {
        const r = (a * Math.PI) / 180;
        const L = len * s;
        const ex = tx + Math.cos(r) * L;
        const ey = ty + Math.sin(r) * L * 0.55 + L * 0.35; // droop
        const mx = tx + Math.cos(r) * L * 0.55;
        const my = ty + Math.sin(r) * L * 0.55 - 14 * s;
        return (
          <path
            key={i}
            d={`M${tx} ${ty} Q${mx} ${my - 10 * s} ${ex} ${ey} Q${mx} ${my + 8 * s} ${tx} ${ty + 5 * s}Z`}
          />
        );
      })}
      <circle cx={tx - 4 * s} cy={ty + 6 * s} r={4.5 * s} />
      <circle cx={tx + 5 * s} cy={ty + 7 * s} r={4 * s} />
    </g>
  );
}

function Surfer({ x, y, s, flip = false }: { x: number; y: number; s: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="4.2" cy="-12.5" rx="2.3" ry="11.5" fill="#e8392b" transform="rotate(-10 4.2 -12.5)" />
      <path fill={INK} d="M-4.4 0 L-1.4 -9.4 L2 -9.4 L4.2 0 L2.2 0 L0.4 -5.2 L-2.4 0Z" />
      <path fill={INK} d="M-2.6 -9.2 L-3 -16.6 C-2.8 -18.6 1.6 -18.8 2.2 -16.8 L2.4 -9.2Z" />
      <path fill={INK} d="M0.4 -15.6 L4.6 -11.6 L3.8 -10.6 L-0.4 -13.8Z" />
      <circle cx="-0.4" cy="-20.4" r="2.5" fill={INK} />
    </g>
  );
}

export function HeroScene({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = Array.from(svg.querySelectorAll<SVGGElement>("[data-depth]"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.min(window.scrollY, 900);
      for (const l of layers) l.style.transform = `translate3d(0, ${y * Number(l.dataset.depth)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className={className}
    >
      {/* sun */}
      <g data-depth="0.32">
        <circle cx="1090" cy="250" r="235" fill="#f6b73c" opacity="0.14" />
        <circle cx="1090" cy="250" r="172" fill="#f28a1a" />
        <rect x="900" y="292" width="380" height="5" fill="#1f3fa8" />
        <rect x="900" y="308" width="380" height="8" fill="#1f3fa8" />
        <rect x="900" y="327" width="380" height="11" fill="#1f3fa8" />
        {/* birds */}
        <path d="M560 120 q8 -8 16 0 q8 -8 16 0 M610 150 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#f3e9c6" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* far headlands */}
      <g data-depth="0.2" fill="#142a78">
        <path d="M0 302 C110 252 250 240 380 276 C470 300 540 312 640 322 L640 336 L0 336Z" />
        <path d="M1250 324 C1320 292 1390 284 1440 290 V336 H1250Z" />
      </g>

      {/* sea */}
      <g data-depth="0.1">
        <rect x="0" y="320" width="1440" height="110" fill="#2bb3c9" />
        <rect x="0" y="320" width="1440" height="10" fill="#1f8fb0" />
        <g fill="#f28a1a" opacity="0.85">
          <rect x="1010" y="336" width="160" height="5" rx="2.5" />
          <rect x="1030" y="349" width="120" height="4" rx="2" />
          <rect x="1050" y="360" width="80" height="4" rx="2" />
        </g>
        <path
          d="M120 348 h60 M300 362 h46 M470 344 h70 M700 356 h52 M860 342 h40 M1240 352 h50 M1360 366 h40"
          stroke="#f3e9c6"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.75"
        />
      </g>

      {/* beach */}
      <g data-depth="0.03">
        <path d="M0 430 V394 C220 374 420 368 640 376 C900 386 1150 362 1440 352 V430Z" fill="#f3e9c6" />
        <path d="M0 394 C220 374 420 368 640 376 C900 386 1150 362 1440 352" fill="none" stroke="#ffffff" strokeWidth="4" opacity="0.7" />
        <path d="M0 430 V408 C260 392 520 392 760 400 C1000 408 1220 384 1440 376 V430Z" fill="#f4ebd9" />
        <Surfer x={1168} y={384} s={2.1} />
        <Surfer x={1206} y={381} s={2.1} />
      </g>

      {/* palms (foreground) */}
      <g>
        <Palm x={1352} y={430} h={250} lean={-46} s={1.15} />
        <Palm x={1418} y={430} h={180} lean={-14} s={0.9} />
        <Palm x={40} y={430} h={150} lean={30} s={0.8} />
      </g>
    </svg>
  );
}
