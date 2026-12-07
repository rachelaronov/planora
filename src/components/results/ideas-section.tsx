"use client";

import { useRef, useState } from "react";
import { CalendarCheck, CalendarDays, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { bestTime, costLevel, monthName, VIBE_LABELS, type Destination, type Suggestion, type Vibe } from "@/lib/destinations";
import { IdeaBand, sceneFor } from "@/components/brand/idea-band";
import { SectionTitle } from "./shared";

const flag = (cc: string) => cc.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));

export function IdeasSection({
  query,
  vibes,
  list,
  month,
  opening,
  selected,
  onOpen,
  onSearchAsPlace,
}: {
  query: string;
  vibes: Vibe[];
  list: Suggestion[];
  month: number;
  opening: string | null;
  selected: string | null;
  onOpen: (d: Destination) => void;
  onSearchAsPlace: () => void;
}) {
  // Swipeable row: touch swipes natively, mouse can drag, arrows step one card.
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const [dragging, setDragging] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false });

  const updateEdges = () => {
    const el = row.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  const step = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 300) + 12), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <SectionTitle n={1}>Ideas for “{query}”</SectionTitle>
        <div className="flex items-end justify-between gap-4 pl-11">
          <p className="text-muted-foreground text-sm">
            {vibes.length
              ? `${list.length} places, best matches first. In-season picks for ${monthName(month)} are marked. `
              : `We couldn’t pin that down to one kind of trip, so here are popular places that are great around ${monthName(month)}. Try words like “beach”, “mountains” or “food” for closer matches. `}
            <button onClick={onSearchAsPlace} className="hover:text-ink underline underline-offset-4">
              Meant a place called “{query}”?
            </button>
          </p>
          <div className="hidden shrink-0 gap-2 sm:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => step(dir)}
                disabled={dir === -1 ? edge.start : edge.end}
                aria-label={dir === -1 ? "Previous ideas" : "More ideas"}
                className="border-cobalt text-cobalt hover:bg-cobalt hover:text-moon flex size-9 items-center justify-center rounded-full border-2 transition-colors disabled:pointer-events-none disabled:opacity-30"
              >
                {dir === -1 ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={row}
        onScroll={updateEdges}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !row.current) return;
          drag.current = { down: true, x: e.clientX, left: row.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.down || !row.current) return;
          const dx = e.clientX - d.x;
          if (!d.moved && Math.abs(dx) > 6) {
            d.moved = true;
            setDragging(true);
          }
          if (d.moved) row.current.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          drag.current.down = false;
          setDragging(false);
        }}
        onPointerLeave={() => {
          drag.current.down = false;
          setDragging(false);
        }}
        onClickCapture={(e) => {
          // A drag shouldn't also open the card it ended on.
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className={`-mx-4 flex gap-3 overflow-x-auto scroll-px-4 px-4 pt-1 pb-4 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 ${
          dragging ? "cursor-grabbing snap-none select-none" : "snap-x snap-mandatory sm:cursor-grab"
        }`}
      >
        {list.map(({ d, score, seasonal }, i) => {
          const cost = costLevel(d);
          const isOpening = opening === d.name;
          const isSelected = selected === d.name;
          const lead = d.vibes.find((v) => vibes.includes(v)) ?? d.vibes[0];
          return (
            <button
              key={d.name}
              data-card
              onClick={() => onOpen(d)}
              disabled={!!opening}
              aria-busy={isOpening}
              className={`rounded-card shadow-poster group relative flex w-[82%] shrink-0 snap-start flex-col overflow-hidden bg-white text-left transition-all disabled:cursor-wait sm:w-[calc(50%-0.375rem)] motion-safe:hover:-translate-y-1 hover:shadow-lift ${
                isSelected ? "ring-sunset ring-4" : ""
              } ${opening && !isOpening ? "opacity-50" : ""}`}
            >
              <span className="relative block">
                <IdeaBand scene={sceneFor(lead)} className="pointer-events-none block h-20 w-full" />
                {i === 0 && (
                  <span className="bg-cobalt text-moon absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase">
                    Top pick
                  </span>
                )}
                {isOpening && (
                  <span className="bg-moon absolute top-3 right-3 flex size-7 items-center justify-center rounded-full">
                    <Loader2 className="text-cobalt size-4 animate-spin" aria-label="Loading" />
                  </span>
                )}
              </span>

              <span className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                <span className="flex items-start gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="font-display text-cobalt block truncate text-xl leading-tight uppercase">{d.name}</span>
                    <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <span aria-hidden>{flag(d.cc)}</span> {d.country}
                    </span>
                  </span>
                </span>

                <span className="text-sm leading-relaxed">{d.blurb}</span>

                <span className="text-muted-foreground mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span title={["Budget-friendly", "Mid-range", "Pricey"][cost - 1]}>
                    <span className="text-ink font-semibold">{"$".repeat(cost)}</span>
                    <span className="opacity-30">{"$".repeat(3 - cost)}</span>
                  </span>
                  {seasonal ? (
                    <span className="text-moss flex items-center gap-1 font-medium">
                      <CalendarCheck className="size-3.5" /> Great in {monthName(month)}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-3.5" /> Best {bestTime(d)}
                    </span>
                  )}
                </span>

                <span className="flex flex-wrap items-center gap-1">
                  {d.vibes
                    .filter((v) => vibes.includes(v))
                    .map((v) => (
                      <span key={v} className="bg-sand text-ink/80 rounded-full px-2.5 py-0.5 text-xs font-medium">
                        {VIBE_LABELS[v]}
                      </span>
                    ))}
                  {vibes.length > 1 && (
                    <span className="text-muted-foreground text-xs">
                      · matches {score}/{vibes.length}
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-muted-foreground -mt-2 text-center text-xs sm:hidden">Swipe for more ideas →</p>
    </section>
  );
}
