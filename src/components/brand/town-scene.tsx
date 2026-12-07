"use client";

import { useEffect, useRef } from "react";

// Mid-page poster: a colourful old town street at golden hour, with a tram that rolls across
// as the banner scrolls through the screen. Hill and sun drift slightly (parallax).
// Everything stays still for reduced motion (tram parked mid-street).

const INK = "#16181f";
const COBALT = "#1f3fa8";
const DEEP = "#142a78";
const MOON = "#f3e9c6";
const GOLD = "#f6b73c";
const SUNSET = "#f28a1a";
const CORAL = "#e8392b";
const SEA = "#2bb3c9";

const STREET = 200; // y of the pavement edge
const TRAM_PARKED = 560;

type B = [x: number, w: number, h: number, fill: string, roof: "flat" | "gable"];
const BUILDINGS: B[] = [
  [0, 70, 94, MOON, "flat"],
  [70, 60, 117, SUNSET, "gable"],
  [130, 80, 86, GOLD, "flat"],
  [210, 56, 129, MOON, "gable"],
  [266, 90, 98, SEA, "flat"],
  [396, 74, 105, CORAL, "flat"],
  [470, 64, 82, GOLD, "gable"],
  [534, 88, 113, MOON, "flat"],
  [622, 58, 94, SUNSET, "gable"],
  [680, 76, 125, SEA, "flat"],
  [756, 62, 90, MOON, "gable"],
  [818, 84, 109, GOLD, "flat"],
  [902, 56, 136, MOON, "gable"],
  [958, 80, 94, SUNSET, "flat"],
  [1038, 64, 117, SEA, "gable"],
  [1102, 98, 98, MOON, "flat"],
];

function Building({ b: [x, w, h, fill, roof] }: { b: B }) {
  const top = STREET - h;
  const win = fill === CORAL ? MOON : fill === SEA ? DEEP : COBALT;
  const cols = Math.max(1, Math.floor((w - 12) / 24));
  const gap = (w - cols * 10) / (cols + 1);
  const rows: number[] = [];
  for (let y = top + 16; y < STREET - 44; y += 30) rows.push(y);
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={fill} />
      {roof === "gable" ? (
        <path d={`M${x - 4} ${top} L${x + w / 2} ${top - 22} L${x + w + 4} ${top}Z`} fill={fill === CORAL ? DEEP : CORAL} />
      ) : (
        <rect x={x - 2} y={top - 5} width={w + 4} height={6} fill={INK} opacity="0.18" />
      )}
      <g fill={win}>
        {rows.map((y) =>
          Array.from({ length: cols }, (_, c) => (
            <rect key={`${y}-${c}`} x={x + gap + c * (10 + gap)} y={y} width={10} height={16} rx={5} />
          )),
        )}
        <rect x={x + w / 2 - 7} y={STREET - 26} width={14} height={26} rx={7} />
      </g>
    </g>
  );
}

function Person({ x, s = 1, bag }: { x: number; s?: number; bag?: boolean }) {
  return (
    <g transform={`translate(${x} ${STREET + 7}) scale(${s})`} fill={INK}>
      <path d="M-4.4 0 L-1.4 -9.4 L2 -9.4 L4.2 0 L2.2 0 L0.4 -5.2 L-2.4 0Z" />
      <path d="M-2.4 -9.2 L-3 -16.6 C-2.8 -18.6 1.6 -18.8 2.2 -16.8 L2.4 -9.2Z" fill="#f06c8f" />
      <circle cx="0" cy="-20.6" r="2.5" />
      {bag && <rect x="4" y="-8" width="6" height="8" rx="1.2" fill={CORAL} />}
    </g>
  );
}

export function TownScene({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tram = svg.querySelector<SVGGElement>("[data-tram]");
    const layers = Array.from(svg.querySelectorAll<SVGGElement>("[data-depth]"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = svg.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -200 || r.top > vh + 200) return;
      // 0 when the banner enters at the bottom, 1 when it leaves at the top
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      tram?.setAttribute("transform", `translate(${-240 + p * 1500} 0)`);
      const off = r.top + r.height / 2 - vh / 2;
      for (const l of layers) l.setAttribute("transform", `translate(0 ${(off * Number(l.dataset.depth)).toFixed(1)})`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      {/* sun and far hill town drift a little */}
      <g data-depth="0.12">
        <circle cx="800" cy="88" r="88" fill={GOLD} opacity="0.25" />
        <circle cx="800" cy="88" r="58" fill={GOLD} />
      </g>
      <g data-depth="0.06" fill={COBALT} opacity="0.3">
        <path d="M380 200 C520 120 640 70 780 64 C920 58 1040 100 1200 96 V200Z" />
        <path d="M700 70 V44 H712 V36 H722 V44 H742 V36 H752 V44 H764 V68Z" />
        {[600, 640, 820, 860, 900, 1000, 1060, 1120].map((x, i) => (
          <rect key={x} x={x} y={(i % 2 ? 84 : 92) - (x > 700 && x < 900 ? 10 : 0)} width="26" height="22" />
        ))}
      </g>

      {/* overhead tram wire and poles */}
      <path d={`M0 128 H1200`} stroke={INK} strokeWidth="1.5" opacity="0.6" />

      {/* the street of houses */}
      {BUILDINGS.map((b) => (
        <Building key={b[0]} b={b} />
      ))}

      {/* bell tower */}
      <g>
        <rect x="358" y="66" width="36" height="134" fill={MOON} />
        <path d="M354 66 C354 40 398 40 398 66Z" fill={SEA} />
        <path d="M376 40 V26 L388 30 L376 34" stroke={INK} strokeWidth="1.5" fill={CORAL} />
        <rect x="368" y="76" width="16" height="24" rx="8" fill={COBALT} />
        <circle cx="376" cy="120" r="9" fill={GOLD} stroke={COBALT} strokeWidth="3" />
        <rect x="370" y="140" width="12" height="16" rx="6" fill={COBALT} />
        <rect x="369" y="174" width="14" height="26" rx="7" fill={COBALT} />
      </g>

      {/* café awnings */}
      {[
        [138, 64],
        [826, 68],
      ].map(([x, w]) => (
        <g key={x}>
          <rect x={x} y={STREET - 40} width={w} height={12} fill={MOON} />
          {Array.from({ length: Math.floor(w / 8) }, (_, i) => (
            <rect key={i} x={x + i * 16} y={STREET - 40} width="8" height="12" fill={CORAL} />
          ))}
          <path d={`M${x} ${STREET - 28} h${w}`} stroke={INK} strokeWidth="1" opacity="0.4" />
        </g>
      ))}

      {/* poles */}
      {[150, 450, 750, 1050].map((x) => (
        <rect key={x} x={x} y="122" width="3" height={STREET - 122 + 8} fill={INK} />
      ))}

      {/* pavement, road and rails */}
      <rect y={STREET} width="1200" height="8" fill={MOON} />
      <rect y={STREET + 8} width="1200" height="32" fill={DEEP} />
      <path d={`M0 ${STREET + 26} H1200 M0 ${STREET + 32} H1200`} stroke={MOON} strokeWidth="1.5" opacity="0.5" />

      {/* people waiting for the tram */}
      <Person x={240} s={1.1} />
      <Person x={256} s={1} bag />
      <Person x={612} s={1.05} />
      <Person x={1000} s={1.1} bag />

      {/* tram */}
      <g data-tram transform={`translate(${TRAM_PARKED} 0)`}>
        <g transform={`translate(0 ${STREET + 30})`}>
          <path d="M80 -66 L95 -102 L110 -66 M86 -102 H104" stroke={INK} strokeWidth="2" fill="none" />
          <rect x="6" y="-70" width="178" height="8" rx="4" fill={DEEP} />
          <rect x="0" y="-64" width="190" height="56" rx="12" fill={GOLD} />
          <rect x="0" y="-26" width="190" height="6" fill={MOON} />
          <g fill={DEEP}>
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x={14 + i * 28} y="-56" width="20" height="22" rx="3" />
            ))}
          </g>
          <circle cx="182" cy="-16" r="3.5" fill={MOON} />
          <g fill={INK}>
            <circle cx="40" cy="-6" r="7" />
            <circle cx="150" cy="-6" r="7" />
          </g>
        </g>
      </g>
    </svg>
  );
}
