"use client";

import { ArrowUpRight, Plane } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { flightOptions } from "@/lib/links";
import type { Place, Trip } from "@/lib/trip";
import { Label, LinkButton, Stepper } from "./shared";

export function FlightsCard({
  place,
  trip,
  setTrip,
  onAddToPlan,
}: {
  place: Place;
  trip: Trip;
  setTrip: (t: Partial<Trip>) => void;
  onAddToPlan: () => void;
}) {
  const options = flightOptions(place, trip);
  return (
    <Card className="rounded-card shadow-poster border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2.5 text-lg">
          <span className="bg-cobalt text-moon flex size-8 items-center justify-center rounded-full">
            <Plane className="size-4" />
          </span>
          Flights to {place.name}
        </CardTitle>
        <CardDescription>Set the basics, then compare live prices on Google Flights.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="bg-sand inline-flex rounded-full p-1" role="radiogroup" aria-label="Trip type">
          {[
            { label: "Round trip", oneWay: false },
            { label: "One way", oneWay: true },
          ].map((o) => (
            <button
              key={o.label}
              role="radio"
              aria-checked={trip.oneWay === o.oneWay}
              onClick={() => setTrip({ oneWay: o.oneWay })}
              className={`rounded-full px-4 py-1.5 text-sm transition-colors ${trip.oneWay === o.oneWay ? "bg-cobalt text-moon font-medium shadow-sm" : "text-muted-foreground hover:text-ink"}`}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <div className="col-span-2 space-y-1.5 md:col-span-1">
            <Label htmlFor="f-origin">From</Label>
            <Input id="f-origin" value={trip.origin} onChange={(e) => setTrip({ origin: e.target.value })} placeholder="Any city or airport" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-depart">Depart</Label>
            <Input
              id="f-depart"
              type="date"
              value={trip.depart}
              onChange={(e) => setTrip({ depart: e.target.value, ...(trip.ret && trip.ret < e.target.value ? { ret: "" } : {}) })}
            />
          </div>
          {!trip.oneWay && (
            <div className="space-y-1.5">
              <Label htmlFor="f-ret">Return</Label>
              <Input id="f-ret" type="date" min={trip.depart || undefined} value={trip.ret} onChange={(e) => setTrip({ ret: e.target.value })} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Travelers</Label>
            <Stepper label="Travelers" value={trip.travelers} onChange={(v) => setTrip({ travelers: v })} />
          </div>
        </div>

        <LinkButton href={options[0].url}>Search flights on Google</LinkButton>

        <div className="space-y-3 pt-2">
          <p className="flex items-baseline justify-between text-sm font-medium">
            More ways to search <span className="text-muted-foreground text-xs font-normal sm:hidden">Swipe →</span>
          </p>
          <div className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0">
            {options.slice(1).map((o) => (
              <a
                key={o.title}
                href={o.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group hover:border-sunset hover:shadow-poster flex min-w-[72%] snap-start items-start justify-between gap-3 rounded-xl border bg-white p-4 transition-all motion-safe:hover:-translate-y-0.5 sm:min-w-0"
              >
                <span>
                  <span className="block text-sm font-medium">{o.title}</span>
                  <span className="text-muted-foreground block text-xs">{o.detail}</span>
                </span>
                <ArrowUpRight className="text-muted-foreground group-hover:text-sunset-deep size-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
          {!trip.origin && (
            <p className="text-muted-foreground text-xs">Tip: add where you’re flying from. Otherwise Google guesses from your location.</p>
          )}
        </div>
        <div className="bg-sand/70 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm">
          <span className="text-ink/80">Booked a flight? Save the details to your trip.</span>
          <button
            type="button"
            onClick={onAddToPlan}
            className="text-cobalt hover:bg-cobalt hover:text-moon border-cobalt rounded-full border-2 px-3 py-1 text-xs font-semibold transition-colors"
          >
            + Add to My plan
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
