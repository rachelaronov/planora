// Tiny poster scenes used as the header band of idea and example cards.
export type Scene = "sea" | "mountain" | "town";

import type { Vibe } from "@/lib/destinations";

export function sceneFor(vibe: Vibe | undefined): Scene {
  if (vibe === "beach") return "sea";
  if (vibe === "adventure" || vibe === "nature") return "mountain";
  return "town";
}

export function IdeaBand({ scene, className = "" }: { scene: Scene; className?: string }) {
  return (
    <svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      {scene === "sea" && (
        <>
          <rect width="320" height="96" fill="#f6b73c" />
          <circle cx="236" cy="58" r="34" fill="#f28a1a" />
          <rect y="58" width="320" height="38" fill="#2bb3c9" />
          <rect y="58" width="320" height="4" fill="#1f8fb0" />
          <path d="M24 72h30 M98 82h22 M180 70h26 M262 80h34" stroke="#f3e9c6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M214 66h44 M222 73h28" stroke="#f28a1a" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </>
      )}
      {scene === "mountain" && (
        <>
          <rect width="320" height="96" fill="#adc5d6" />
          <circle cx="70" cy="40" r="20" fill="#f6b73c" />
          <path d="M0 96V60L60 30L110 62L170 18L230 58L280 34L320 52V96Z" fill="#1f3fa8" />
          <path d="M158 28L170 18L182 28L174 26L170 30L166 26Z M268 42L280 34L292 42L284 40L280 44Z" fill="#f3e9c6" />
          <path d="M0 96V76C60 64 120 72 180 66C240 60 290 70 320 64V96Z" fill="#5dbb4a" />
          <path d="M0 96V88C80 80 180 90 320 82V96Z" fill="#6b7a2a" />
        </>
      )}
      {scene === "town" && (
        <>
          <rect width="320" height="96" fill="#f06c8f" />
          <circle cx="250" cy="30" r="18" fill="#f6b73c" />
          <rect x="0" y="40" width="58" height="56" fill="#f28a1a" />
          <rect x="58" y="24" width="46" height="72" fill="#f3e9c6" />
          <path d="M104 96V46L132 30L160 46V96Z" fill="#e8392b" />
          <rect x="160" y="52" width="64" height="44" fill="#f6b73c" />
          <rect x="224" y="62" width="40" height="34" fill="#f3e9c6" />
          <rect x="264" y="44" width="56" height="52" fill="#f28a1a" />
          <g fill="#1f3fa8">
            <rect x="14" y="54" width="10" height="14" rx="5" /><rect x="34" y="54" width="10" height="14" rx="5" />
            <rect x="70" y="38" width="8" height="12" rx="4" /><rect x="86" y="38" width="8" height="12" rx="4" />
            <rect x="70" y="62" width="8" height="12" rx="4" /><rect x="86" y="62" width="8" height="12" rx="4" />
            <rect x="126" y="56" width="12" height="40" rx="6" />
            <rect x="176" y="64" width="10" height="12" /><rect x="198" y="64" width="10" height="12" />
            <rect x="238" y="72" width="12" height="24" rx="6" />
            <rect x="278" y="56" width="9" height="13" rx="4.5" /><rect x="297" y="56" width="9" height="13" rx="4.5" />
          </g>
          <rect y="90" width="320" height="6" fill="#2bb3c9" />
        </>
      )}
    </svg>
  );
}
