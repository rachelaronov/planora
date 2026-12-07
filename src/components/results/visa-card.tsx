"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CircleCheck, CircleAlert, CircleX, FileText, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { COUNTRIES, countryName } from "@/lib/countries";
import { visaRequirement, type VisaResult } from "@/lib/visa";
import { officialVisaLinks } from "@/lib/visa-links";
import type { Place, Trip } from "@/lib/trip";
import { Label } from "./shared";

export function VisaCard({ place, trip, setTrip }: { place: Place; trip: Trip; setTrip: (t: Partial<Trip>) => void }) {
  const [result, setResult] = useState<VisaResult | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!trip.passport) return;
    let alive = true;
    setLoading(true);
    setFailed(false);
    visaRequirement(trip.passport, place.country_code)
      .then((r) => alive && setResult(r))
      .catch(() => alive && setFailed(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [trip.passport, place.country_code]);

  const tone =
    result?.kind === "free" || result?.kind === "home"
      ? { Icon: CircleCheck, cls: "text-moss", stamp: "border-valley bg-valley/10" }
      : result?.kind === "required" || result?.kind === "banned"
        ? { Icon: CircleX, cls: "text-coral", stamp: "border-coral bg-coral/10" }
        : { Icon: CircleAlert, cls: "text-sunset-deep", stamp: "border-gold bg-gold/15" };

  return (
    <Card className="rounded-card shadow-poster border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2.5 text-lg">
          <span className="bg-cobalt text-moon flex size-8 items-center justify-center rounded-full">
            <FileText className="size-4" />
          </span>
          Visa requirements
        </CardTitle>
        <CardDescription>Entry rules for {place.country} based on your passport.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="max-w-xs space-y-1.5">
          <Label htmlFor="v-passport">Your passport</Label>
          <select
            id="v-passport"
            value={trip.passport}
            onChange={(e) => setTrip({ passport: e.target.value })}
            className="border-input focus-visible:border-cobalt focus-visible:ring-cobalt/30 h-10 w-full rounded-lg border bg-white px-3 text-base shadow-xs md:text-sm outline-none focus-visible:ring-[3px]"
          >
            <option value="">Choose a country…</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {!trip.passport ? (
          <p className="text-muted-foreground text-sm">Pick your passport to see whether you need a visa.</p>
        ) : loading ? (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <Loader2 className="size-4 animate-spin" /> Checking entry rules…
          </p>
        ) : failed ? (
          <p className="text-muted-foreground text-sm">Visa info couldn’t be loaded. Try again in a moment.</p>
        ) : result ? (
          /* passport stamp */
          <div className={`inline-flex max-w-full -rotate-1 items-start gap-3 rounded-xl border-[3px] border-double px-5 py-4 ${tone.stamp}`}>
            <tone.Icon className={`mt-1 size-6 shrink-0 ${tone.cls}`} />
            <div>
              <p className="font-display text-ink text-xl leading-tight uppercase">{result.label}</p>
              <p className="text-ink/70 mt-1 text-sm">
                {countryName(trip.passport)} passport → {place.country}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">We don’t have data for this combination.</p>
        )}

        <div className="space-y-2">
          <p className="text-sm font-medium">Official sources</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {officialVisaLinks(place.country_code, place.country, trip.passport).map((l) => (
              <li key={l.url}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group hover:border-sunset hover:shadow-poster flex h-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-sm font-medium transition-all motion-safe:hover:-translate-y-0.5"
                >
                  {l.label}
                  <ArrowUpRight className="text-muted-foreground group-hover:text-sunset-deep size-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-muted-foreground text-xs">
          The status above is a guide from a community dataset, not legal advice. Rules change often. Always confirm with the official embassy or government site before you book. Data:{" "}
          <a href="https://github.com/ilyankou/passport-index-dataset" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            Passport Index dataset
          </a>
          .
        </p>
      </CardContent>
    </Card>
  );
}
