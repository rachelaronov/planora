"use client";

import { ArrowUpRight, Plane } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { flightOptions } from "@/lib/links";
import type { Place, Trip } from "@/lib/trip";
import { Label, LinkButton, Stepper } from "./shared";

export function FlightsCard({ place, trip, setTrip }: { place: Place; trip: Trip; setTrip: (t: Partial<Trip>) => void }) {
  const options = flightOptions(place, trip);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plane className="size-4" /> Flights to {place.name}
        </CardTitle>
        <CardDescription>Set the basics, then compare live prices on Google Flights.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="bg-muted inline-flex rounded-lg p-1" role="radiogroup" aria-label="Trip type">
          {[
            { label: "Round trip", oneWay: false },
            { label: "One way", oneWay: true },
          ].map((o) => (
            <button
              key={o.label}
              role="radio"
              aria-checked={trip.oneWay === o.oneWay}
              onClick={() => setTrip({ oneWay: o.oneWay })}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${trip.oneWay === o.oneWay ? "bg-background font-medium shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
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
          <p className="text-sm font-medium">More ways to search</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {options.slice(1).map((o) => (
              <a
                key={o.title}
                href={o.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group hover:border-foreground/30 hover:bg-accent/50 flex items-start justify-between gap-3 rounded-lg border p-4 transition-colors"
              >
                <span>
                  <span className="block text-sm font-medium">{o.title}</span>
                  <span className="text-muted-foreground block text-xs">{o.detail}</span>
                </span>
                <ArrowUpRight className="text-muted-foreground group-hover:text-foreground size-4 shrink-0" />
              </a>
            ))}
          </div>
          {!trip.origin && (
            <p className="text-muted-foreground text-xs">Tip: add where you’re flying from. Otherwise Google guesses from your location.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
