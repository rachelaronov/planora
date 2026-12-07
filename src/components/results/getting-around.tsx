import { ArrowUpRight, Car, Info, TrainFront } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { carDates, googleCarsUrl, kayakCarsUrl, rome2rioUrl, transitUrl } from "@/lib/links";
import type { Place, Trip } from "@/lib/trip";
import { LinkButton } from "./shared";

const fmt = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString("en", { month: "short", day: "numeric" });

export function GettingAround({
  place,
  trip,
  onAddToPlan,
}: {
  place: Place;
  trip: Trip;
  onAddToPlan: (kind: "car" | "transport") => void;
}) {
  const d = carDates(trip);
  const days = Math.round((new Date(d.dropoff).getTime() - new Date(d.pickup).getTime()) / 86_400_000);
  const routes = [
    {
      title: "Airport → city centre",
      detail: "Trains, metro and buses on Google Maps",
      url: transitUrl(`${place.name} Airport`, `${place.name} city centre`),
    },
    ...(trip.origin
      ? [
          {
            title: `${trip.origin} → ${place.name} overland`,
            detail: "Every train, bus, ferry and drive option",
            url: rome2rioUrl(trip.origin, place.name),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-card shadow-poster border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5 text-lg">
              <span className="bg-cobalt text-moon flex size-8 items-center justify-center rounded-full">
                <Car className="size-4" />
              </span>
              Rent a car
            </CardTitle>
            <CardDescription>Compare rental companies in {place.name}.</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto space-y-4">
            <p className="text-muted-foreground text-sm">
              {d.guessed ? "Showing next weekend for now: " : ""}
              {fmt(d.pickup)} – {fmt(d.dropoff)} · {days} day{days === 1 ? "" : "s"}
              <br />
              {d.guessed ? "Change the dates on Kayak, or add your trip dates above." : `Pick up and drop off in ${place.name}`}
            </p>
            <LinkButton href={kayakCarsUrl(place, trip)}>Search cars on Kayak</LinkButton>
            <a
              href={googleCarsUrl(place)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-cobalt block text-center text-xs underline underline-offset-4"
            >
              Or compare on Google
            </a>
          </CardContent>
        </Card>

        <Card className="rounded-card shadow-poster border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5 text-lg">
              <span className="bg-sunset text-ink flex size-8 items-center justify-center rounded-full">
                <TrainFront className="size-4" />
              </span>
              Trains, buses & ferries
            </CardTitle>
            <CardDescription>Get from the airport and around without a car.</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto space-y-2">
            {routes.map((r) => (
              <a
                key={r.title}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group hover:border-sunset hover:shadow-poster flex items-start justify-between gap-3 rounded-xl border bg-white p-4 transition-all motion-safe:hover:-translate-y-0.5"
              >
                <span>
                  <span className="block text-sm font-medium">{r.title}</span>
                  <span className="text-muted-foreground block text-xs">{r.detail}</span>
                </span>
                <ArrowUpRight className="text-muted-foreground group-hover:text-sunset-deep size-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
              </a>
            ))}
            {!trip.origin && (
              <p className="text-muted-foreground pt-1 text-xs">Tip: add where you’re flying from to also see trains and buses from there.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="bg-moon border-gold text-ink/75 flex gap-3 rounded-r-xl border-l-4 p-4 text-sm">
        <Info className="text-sunset-deep mt-0.5 size-4 shrink-0" />
        <p>
          <span className="text-ink font-medium">Driving abroad?</span> Some countries ask for an International Driving Permit alongside
          your licence, and rental companies often add young-driver or one-way fees. Check the final total and the rules for{" "}
          {place.country} before you book.
        </p>
      </div>

      <div className="bg-sand/70 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm">
        <span className="text-ink/80">Booked a car, train or bus? Save it to your trip.</span>
        <span className="flex gap-2">
          {(
            [
              ["car", "+ Car"],
              ["transport", "+ Train / bus"],
            ] as const
          ).map(([kind, label]) => (
            <button
              key={kind}
              type="button"
              onClick={() => onAddToPlan(kind)}
              className="text-cobalt hover:bg-cobalt hover:text-moon border-cobalt rounded-full border-2 px-3 py-1 text-xs font-semibold transition-colors"
            >
              {label}
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}
