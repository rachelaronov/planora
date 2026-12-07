// Small poster landscape for the destination banner: layered ridges, a low sun and a tiny hiker.
export function MountainStrip({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 120" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className={className}>
      <circle cx="690" cy="74" r="36" fill="#f28a1a" />
      <path d="M0 120 V92 L90 64 L170 86 L260 50 L360 84 L450 58 L540 80 L640 46 L730 76 L800 60 V120Z" fill="#3a5cc9" />
      <path d="M0 120 V104 C120 88 220 96 330 90 C450 84 520 70 620 80 C700 88 750 84 800 78 V120Z" fill="#142a78" />
      <path d="M0 120 V114 C160 106 340 112 520 104 C640 99 730 102 800 98 V120Z" fill="#6b7a2a" />
      {/* tiny hiker on the ridge */}
      <g transform="translate(598 81.5) scale(0.9)" fill="#16181f">
        <path d="M-4.4 0 L-1.4 -9.4 L2 -9.4 L4.2 0 L2.2 0 L0.4 -5.2 L-2.4 0Z" />
        <path d="M1.4 -18.6 C4.6 -18.8 5.6 -17 5.4 -14 L5.2 -10.6 L1.6 -10.4Z" fill="#e8392b" />
        <path d="M-2.6 -9.2 L-3.2 -16.6 C-3 -18.6 1.4 -19 2.2 -17 L2.4 -9.2Z" fill="#f06c8f" />
        <circle cx="-0.6" cy="-20.6" r="2.5" />
      </g>
    </svg>
  );
}
