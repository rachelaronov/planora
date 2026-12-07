// Footer poster: campfire under the northern lights. Sky is transparent (parent supplies the night blue).
const INK = "#16181f";

function Camper({ x, y, s, flip = false }: { x: number; y: number; s: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path fill={INK} d="M-2.4 -7.8 L5 -7.8 L5.6 0 L3.8 0 L3.4 -5.4 L-2.4 -5.4Z" />
      <path fill="#e8392b" d="M-3 -6 L-3.2 -14.2 C-3 -16.4 1.8 -16.6 2.4 -14.4 L2.6 -6Z" />
      <path fill="#e8392b" d="M1.4 -13.4 L5.4 -10.6 L5 -9.6 L0.8 -11.6Z" />
      <circle fill={INK} cx="-0.2" cy="-18.4" r="2.4" />
    </g>
  );
}

export function NightScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      {/* stars */}
      <g fill="#f3e9c6">
        {[[120, 40], [260, 90], [410, 30], [530, 70], [880, 24], [1010, 64], [1180, 36], [1320, 80], [640, 18], [760, 56], [1400, 20], [60, 110]].map(
          ([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />,
        )}
      </g>

      {/* northern lights */}
      <g opacity="0.38">
        <path d="M0 120 C200 60 380 150 560 90 C720 40 860 120 1040 70 C1180 34 1320 90 1440 60 V100 C1320 130 1180 76 1040 110 C860 160 720 84 560 130 C380 190 200 104 0 160Z" fill="#5dbb4a" />
        <path d="M0 150 C220 110 400 170 600 130 C780 96 900 150 1080 120 C1220 98 1340 130 1440 112 V132 C1340 150 1220 120 1080 142 C900 172 780 120 600 152 C400 192 220 136 0 172Z" fill="#2bb3c9" />
      </g>

      <circle cx="1210" cy="70" r="26" fill="#f3e9c6" />

      {/* snowy mountains */}
      <path d="M0 300 V210 L120 150 L230 205 L360 120 L470 190 L600 140 L720 200 L860 110 L990 190 L1110 140 L1240 200 L1360 150 L1440 180 V300Z" fill="#1f3fa8" />
      <g fill="#f3e9c6">
        <path d="M340 132 L360 120 L380 132 L370 130 L360 138 L352 130Z" />
        <path d="M838 124 L860 110 L882 124 L871 121 L860 130 L850 122Z" />
        <path d="M100 160 L120 150 L140 160 L130 158 L120 165 L111 158Z" />
        <path d="M1092 150 L1110 140 L1128 150 L1119 148 L1110 155 L1101 148Z" />
      </g>

      {/* ground */}
      <path d="M0 300 V250 C240 236 480 244 720 240 C960 236 1200 246 1440 238 V300Z" fill="#6b7a2a" />
      <path d="M0 300 V270 C300 262 600 268 900 264 C1140 261 1300 266 1440 262 V300Z" fill={INK} opacity="0.55" />

      {/* camp: yellow tent, campfire, three campers */}
      <g>
        <path d="M600 246 L640 196 L680 246Z" fill="#f6b73c" />
        <path d="M640 196 L680 246 L660 246Z" fill="#f28a1a" />
        <path d="M630 246 L640 222 L650 246Z" fill={INK} opacity="0.85" />
        <path d="M728 245 L760 239 L761 243 L729 249Z M730 239 L761 246 L760 250 L729 243Z" fill={INK} />
        <path className="pl-fire" d="M745 240 C730 222 734 206 745 196 C756 206 760 222 745 240Z" fill="#f6b73c" />
        <path d="M745 240 C739 232 740 222 745 216 C750 222 751 232 745 240Z" fill="#f28a1a" />
        <Camper x={712} y={246} s={2.2} />
        <Camper x={790} y={246} s={2.2} flip />
        <Camper x={826} y={247} s={2} flip />
      </g>
    </svg>
  );
}
