import { CalendarCheck, CalendarDays, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { bestTime, costLevel, monthName, VIBE_LABELS, type Destination, type Suggestion, type Vibe } from "@/lib/destinations";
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
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <SectionTitle n={1}>Ideas for “{query}”</SectionTitle>
        <p className="text-muted-foreground pl-9 text-sm">
          {list.length} places, best matches first. In-season picks for {monthName(month)} are marked.{" "}
          <button onClick={onSearchAsPlace} className="hover:text-foreground underline underline-offset-4">
            Meant a place called “{query}”?
          </button>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map(({ d, score, seasonal }, i) => {
          const cost = costLevel(d);
          const isOpening = opening === d.name;
          const isSelected = selected === d.name;
          return (
            <button
              key={d.name}
              onClick={() => onOpen(d)}
              disabled={!!opening}
              aria-busy={isOpening}
              className={`bg-card group relative flex flex-col gap-3 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-wait sm:p-5 ${
                isSelected ? "border-foreground ring-foreground/10 ring-4" : "hover:border-foreground/30"
              } ${opening && !isOpening ? "opacity-50" : ""}`}
            >
              <div className="flex items-start gap-3">
                <span className="bg-muted flex size-11 shrink-0 items-center justify-center rounded-lg text-2xl" aria-hidden>
                  {flag(d.cc)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-semibold">{d.name}</span>
                    {i === 0 && <Badge className="shrink-0">Top pick</Badge>}
                  </span>
                  <span className="text-muted-foreground block text-xs">{d.country}</span>
                </span>
                {isOpening && <Loader2 className="text-muted-foreground size-4 shrink-0 animate-spin" aria-label="Loading" />}
              </div>

              <p className="text-sm leading-relaxed">{d.blurb}</p>

              <div className="text-muted-foreground mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span title={["Budget-friendly", "Mid-range", "Pricey"][cost - 1]}>
                  <span className="text-foreground font-medium">{"$".repeat(cost)}</span>
                  <span className="opacity-30">{"$".repeat(3 - cost)}</span>
                </span>
                {seasonal ? (
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CalendarCheck className="size-3.5" /> Great in {monthName(month)}
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <CalendarDays className="size-3.5" /> Best {bestTime(d)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {d.vibes
                  .filter((v) => vibes.includes(v))
                  .map((v) => (
                    <Badge key={v} variant="secondary">
                      {VIBE_LABELS[v]}
                    </Badge>
                  ))}
                {vibes.length > 1 && (
                  <span className="text-muted-foreground self-center text-xs">
                    · matches {score}/{vibes.length}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
