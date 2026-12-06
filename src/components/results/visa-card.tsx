"use client";

import { useEffect, useState } from "react";
import { CircleCheck, CircleAlert, CircleX, ExternalLink, FileText, Loader2 } from "lucide-react";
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
      ? { Icon: CircleCheck, cls: "text-emerald-600 dark:text-emerald-400" }
      : result?.kind === "required" || result?.kind === "banned"
        ? { Icon: CircleX, cls: "text-red-600 dark:text-red-400" }
        : { Icon: CircleAlert, cls: "text-amber-600 dark:text-amber-400" };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="size-4" /> Visa requirements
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
            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border bg-transparent px-3 text-base shadow-xs md:text-sm outline-none focus-visible:ring-[3px]"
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
          <div className="bg-muted/50 flex items-start gap-3 rounded-lg p-4">
            <tone.Icon className={`mt-0.5 size-5 shrink-0 ${tone.cls}`} />
            <div>
              <p className="font-medium">{result.label}</p>
              <p className="text-muted-foreground text-sm">
                {countryName(trip.passport)} passport → {place.country}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">We don’t have data for this combination.</p>
        )}

        <div className="space-y-2">
          <p className="text-sm font-medium">Official sources</p>
          <ul className="space-y-1.5">
            {officialVisaLinks(place.country_code, place.country, trip.passport).map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline">
                  {l.label}
                  <ExternalLink className="text-muted-foreground size-3.5" />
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
