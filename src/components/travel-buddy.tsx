"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Clock, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { EMPTY_TRIP, type Place, type Trip } from "@/lib/trip";
import { COUNTRIES, countryName } from "@/lib/countries";
import { FlightsCard } from "@/components/results/flights-card";
import { StaysCards } from "@/components/results/stays-cards";
import { GettingAround } from "@/components/results/getting-around";
import { TownScene } from "@/components/brand/town-scene";
import { VisaCard } from "@/components/results/visa-card";
import { WeatherSection } from "@/components/results/weather-section";
import { PackingCard } from "@/components/results/packing-card";
import { describeWeather, forecastDays, getWeather, weatherStats, type Weather } from "@/lib/weather";
import { generatePacking, mergePacking, normalizeItems, tripNights, tripStyle, type PackingItem } from "@/lib/packing";
import { SectionTitle } from "@/components/results/shared";
import { detectVibes, findDestination, normalize, rankDestinations, readQuery, type Destination, type Vibe } from "@/lib/destinations";
import { IdeasSection } from "@/components/results/ideas-section";
import { ErrorNote, HowItWorks, IdleState, ResultsSkeleton } from "@/components/results/states";
import { MountainStrip } from "@/components/brand/mountain-strip";
import { MyPlan, type PlanDraft } from "@/components/plan/my-plan";
import { EMPTY_CAR, EMPTY_FLIGHT, EMPTY_STAY, EMPTY_TRANSPORT, newId, usePlan, type PlanKind } from "@/lib/plan";

const CHIP =
  "bg-moon/10 text-moon ring-moon/25 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 [&_svg]:size-3.5";

/* ---------- Types ---------- */

type View = "idle" | "ideas" | "place";

const STORAGE_KEY = "travel-buddy";
const QUICK_VIBES = ["Beach and chill", "Adventure and hiking", "Food and culture", "Romantic", "Party", "Nature", "Cheap city break"];

/* ---------- Free APIs (no keys) ---------- */

async function searchPlaces(query: string): Promise<Place[]> {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
  );
  if (!res.ok) throw new Error("search failed");
  const data = await res.json();
  return data.results ?? [];
}

/* ---------- Helpers ---------- */

function flagEmoji(code: string) {
  return code.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

function localTime(tz: string) {
  return new Intl.DateTimeFormat("en", { timeZone: tz, hour: "numeric", minute: "2-digit", weekday: "short" }).format(
    new Date()
  );
}

function shortDate(iso: string) {
  return new Date(`${iso}T12:00`).toLocaleDateString("en", { month: "short", day: "numeric" });
}

function tripSummary(t: Trip): string[] {
  const parts: string[] = [];
  if (t.origin) parts.push(`From ${t.origin}`);
  if (t.depart) parts.push(t.ret && !t.oneWay ? `${shortDate(t.depart)} – ${shortDate(t.ret)}` : `Leaving ${shortDate(t.depart)}`);
  parts.push(`${t.travelers} traveler${t.travelers === 1 ? "" : "s"}`);
  if (t.passport) parts.push(`${countryName(t.passport)} passport`);
  return parts;
}

/* ---------- Component ---------- */

export function TravelBuddy() {
  const [query, setQuery] = useState("");
  // "describe": free text (places still work too) · "place": the user already knows where they're going
  const [mode, setMode] = useState<"describe" | "place">("describe");
  const [trip, setTrip] = useState<Trip>(EMPTY_TRIP);
  const [showOptions, setShowOptions] = useState(false);

  const [view, setView] = useState<View>("idle");
  const [matches, setMatches] = useState<Place[]>([]);
  const [ideas, setIdeas] = useState<{ query: string; vibes: Vibe[]; terms: string[] } | null>(null);
  const [opening, setOpening] = useState<string | null>(null);

  const [place, setPlace] = useState<Place | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [items, setItems] = useState<PackingItem[]>([]);
  const [newItem, setNewItem] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const { plan, setPlan } = usePlan();
  const [planDraft, setPlanDraft] = useState<PlanDraft | null>(null);

  /** Open the My plan form, pre-filled from the current search so there's little to type. */
  function addToPlan(kind: PlanKind) {
    const city = place?.name ?? "";
    if (kind === "flight") {
      // If the outbound flight is already saved, offer the return leg next.
      const hasOutbound = plan.some((p) => p.kind === "flight" && p.to === city && p.date === trip.depart);
      const back = hasOutbound && !trip.oneWay && trip.ret;
      setPlanDraft({
        isNew: true,
        item: back
          ? { ...EMPTY_FLIGHT, id: newId(), from: city, to: trip.origin, date: trip.ret }
          : { ...EMPTY_FLIGHT, id: newId(), from: trip.origin, to: city, date: trip.depart },
      });
    } else if (kind === "car") {
      setPlanDraft({
        isNew: true,
        item: { ...EMPTY_CAR, id: newId(), pickupPlace: city, pickupDate: trip.depart, dropoffDate: trip.oneWay ? "" : trip.ret },
      });
    } else if (kind === "transport") {
      setPlanDraft({ isNew: true, item: { ...EMPTY_TRANSPORT, id: newId(), from: city, date: trip.depart } });
    } else {
      setPlanDraft({ isNew: true, item: { ...EMPTY_STAY, id: newId(), city, checkin: trip.depart, checkout: trip.oneWay ? "" : trip.ret } });
    }
    setTimeout(() => document.getElementById("my-plan")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  // Restore last trip
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    setHydrated(true);
    if (!saved) return;
    try {
      const s = JSON.parse(saved) as { place?: Place; items?: PackingItem[]; trip?: Trip };
      setItems(normalizeItems(s.items ?? []));
      if (s.trip) setTrip({ ...EMPTY_TRIP, ...s.trip, passport: s.trip.passport?.length === 2 ? s.trip.passport : "" });
      if (s.place) {
        setPlace(s.place);
        loadPlace(s.place, false);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist
  useEffect(() => {
    // Wait until the saved trip is restored, so we don't overwrite it with empty state.
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify({ place, items, trip }));
  }, [hydrated, place, items, trip]);

  // Tick the local clock
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  function setTripField<K extends keyof Trip>(key: K, value: Trip[K]) {
    setTrip((t) => ({ ...t, [key]: value }));
  }

  async function runSearch(raw: string, forcePlace = false) {
    const q = raw.trim();
    if (!q) return;
    setError(null);
    setMatches([]);

    const r = readQuery(q);
    const showIdeas = (vibes: Vibe[]) => {
      setIdeas({ query: q, vibes, terms: r.terms });
      setView("ideas");
    };

    {
      // One of our curated places ("Bali", "take me to Kyoto")? Open it straight away.
      const known = findDestination(q) ?? (!forcePlace && r.core ? findDestination(r.core) : undefined);
      if (known) {
        setIdeas(null);
        return openIdea(known);
      }
    }

    const vibes = forcePlace ? null : detectVibes(q);
    const wordCount = normalize(q).split(" ").length;
    if (!forcePlace) {
      // Clearly a description: "beach", "a field of grass with insane views", "somewhere cheap with good food".
      if (vibes && (wordCount === 1 || wordCount > 3)) return showIdeas(vibes);
      if (r.vibes.length && r.content >= 3) return showIdeas(r.vibes);
    }

    setIdeas(null);
    setLoading(true);
    try {
      // Try what was typed, then just the meaningful words, then the part before a comma ("Paris, France"),
      // then without a trailing "city"/"town" ("Quebec City" is listed as "Québec").
      const first = q.split(",")[0].trim();
      const attempts = [...new Set([q, forcePlace ? "" : r.core, first, first.replace(/\s+(city|town)$/i, "")].filter(Boolean))];
      let found: Place[] = [];
      for (const a of attempts) {
        found = await searchPlaces(a);
        if (found.length) break;
      }
      // For longer text, only trust a place whose name actually appears in what was typed.
      if (!forcePlace && wordCount > 3) found = found.filter((p) => normalize(q).includes(normalize(p.name)));
      // Short vibe-like text ("palm beach", "green bay") counts as a place only on an exact name match.
      if (vibes && !found.some((p) => normalize(p.name) === normalize(q))) found = [];

      if (found.length) {
        // Results are ranked by population, so the first one is almost always right.
        await loadPlace(found[0], true);
        setMatches(found.slice(1));
      } else if (forcePlace) {
        setError(`We couldn't find a place called "${q}". Check the spelling, or switch to “Describe your trip”.`);
      } else {
        // Never a dead end: show the best ideas we can (popular picks if nothing matched).
        showIdeas(vibes ?? r.vibes);
      }
    } catch {
      if (!forcePlace && r.vibes.length) showIdeas(r.vibes);
      else setError("Search isn't responding right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function openIdea(d: Destination) {
    setMatches([]);
    setOpening(d.name);
    setLoading(true);
    setError(null);
    try {
      const found = await searchPlaces(d.q ?? d.name);
      const match = found.find((p) => p.country_code === d.cc) ?? found[0];
      if (!match) throw new Error();
      await loadPlace({ ...match, name: d.name }, true);
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setError(`Couldn't load ${d.name} right now. Try again in a moment.`);
    } finally {
      setOpening(null);
      setLoading(false);
    }
  }

  async function loadPlace(p: Place, freshList: boolean) {
    setLoading(true);
    setError(null);
    try {
      const w = await getWeather(p);
      setPlace(p);
      setWeather(w);
      setView("place");
      if (freshList) {
        const fresh = generatePacking(p, trip, weatherStats(w, forecastDays(w, trip).idx));
        setItems((prev) => [...fresh, ...prev.filter((i) => i.custom).map((i) => ({ ...i, done: false }))]);
      }
    } catch {
      setError("Weather couldn't be loaded. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  const stats = weather ? weatherStats(weather, forecastDays(weather, trip).idx) : null;
  const refreshPacking = () => place && stats && setItems((prev) => mergePacking(generatePacking(place, trip, stats), prev));
  const packingContext = (() => {
    if (!place || !stats) return "";
    const st = tripStyle(place, stats);
    const kind = st.beach ? "beach trip" : st.active ? "outdoor trip" : st.city ? "city trip" : "trip";
    const n = tripNights(trip);
    return `For a ${n}-night ${kind} · ${Math.round(stats.min)}° to ${Math.round(stats.max)}°C${st.wet ? " · rain likely" : ""}${trip.depart ? "" : " · add dates for a tailored list"}`;
  })();
  const summary = tripSummary(trip);
  const base = ideas ? 1 : 0;
  const month = trip.depart ? Number(trip.depart.slice(5, 7)) : new Date().getMonth() + 1;
  const patchTrip = (patch: Partial<Trip>) => setTrip((t) => ({ ...t, ...patch }));

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ---------- Search ---------- */}
      <Card className="rounded-card shadow-lift gap-5 border-0">
        <CardContent className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query, mode === "place");
            }}
            className="space-y-5"
          >
            <div className="space-y-3">
              <div className="bg-sand grid w-full grid-cols-2 rounded-full p-1 sm:inline-grid sm:w-auto" role="radiogroup" aria-label="How do you want to search?">
                {(
                  [
                    { id: "describe", label: "Describe your trip", short: "Describe a trip" },
                    { id: "place", label: "I know where I’m going", short: "I have a place" },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === o.id}
                    onClick={() => {
                      setMode(o.id);
                      document.getElementById("destination")?.focus();
                    }}
                    className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition-colors sm:px-4 ${
                      mode === o.id ? "bg-cobalt text-moon font-medium shadow-sm" : "text-muted-foreground hover:text-ink"
                    }`}
                  >
                    <span className="sm:hidden">{o.short}</span>
                    <span className="hidden sm:inline">{o.label}</span>
                  </button>
                ))}
              </div>
              <label htmlFor="destination" className="block text-sm font-medium">
                {mode === "describe" ? "What kind of trip are you dreaming of?" : "Where are you going?"}
              </label>
              <div className="flex gap-2">
                <Input
                  id="destination"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={mode === "describe" ? "e.g. green fields with huge views, beach and chill…" : "e.g. Tokyo, Lisbon, Banff"}
                  className="h-11 text-base"
                  autoComplete="off"
                />
                <Button type="submit" size="lg" className="bg-sunset text-ink hover:bg-sunset-deep h-11 font-semibold active:translate-y-px" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" /> : <Search />}
                  Search
                </Button>
              </div>
              {mode === "describe" && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_VIBES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setQuery(v);
                      runSearch(v);
                    }}
                    className="text-muted-foreground hover:text-ink hover:bg-sand hover:border-sunset rounded-full border px-3 py-1 text-xs transition-colors"
                  >
                    {v}
                  </button>
                ))}
              </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowOptions((s) => !s)}
                aria-expanded={showOptions}
                className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm"
              >
                <ChevronDown className={`size-4 transition-transform ${showOptions ? "rotate-180" : ""}`} />
                Trip details <span className="text-xs">(optional)</span>
              </button>

              {showOptions && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Flying from" id="origin">
                    <Input id="origin" value={trip.origin} onChange={(e) => setTripField("origin", e.target.value)} placeholder="e.g. London" />
                  </Field>
                  <Field label="Passport country" id="passport">
                    <select
                      id="passport"
                      value={trip.passport}
                      onChange={(e) => setTripField("passport", e.target.value)}
                      className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border bg-transparent px-3 text-base shadow-xs md:text-sm outline-none focus-visible:ring-[3px]"
                    >
                      <option value="">Choose a country…</option>
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Departure" id="depart">
                    <Input
                      id="depart"
                      type="date"
                      value={trip.depart}
                      onChange={(e) => {
                        const v = e.target.value;
                        setTrip((t) => ({ ...t, depart: v, ret: t.ret && t.ret < v ? "" : t.ret }));
                      }}
                    />
                  </Field>
                  <Field label="Return" id="ret">
                    <Input id="ret" type="date" min={trip.depart || undefined} value={trip.ret} onChange={(e) => setTripField("ret", e.target.value)} />
                  </Field>
                  <Field label="Travelers" id="travelers">
                    <Input
                      id="travelers"
                      type="number"
                      min={1}
                      max={20}
                      value={trip.travelers}
                      onChange={(e) => setTripField("travelers", Math.max(1, Number(e.target.value) || 1))}
                    />
                  </Field>
                </div>
              )}
            </div>
          </form>
          {error && <ErrorNote message={error} />}
        </CardContent>
      </Card>

      {/* ---------- Idle ---------- */}
      {view === "idle" && !loading && (
        <IdleState
          onTry={(q) => {
            // The "Tokyo" example is a place; the others are descriptions.
            setMode(findDestination(q) ? "place" : "describe");
            setQuery(q);
            runSearch(q);
          }}
        />
      )}

      {/* ---------- Vibe ideas ---------- */}
      {ideas && view !== "idle" && (
        <IdeasSection
          query={ideas.query}
          vibes={ideas.vibes}
          list={rankDestinations(ideas.vibes, month, 8, ideas.terms)}
          month={month}
          opening={opening}
          selected={view === "place" ? (place?.name ?? null) : null}
          onOpen={openIdea}
          onSearchAsPlace={() => {
            setMode("place");
            runSearch(ideas.query, true);
          }}
        />
      )}

      {/* ---------- Loading ---------- */}
      {loading && <ResultsSkeleton label={opening ? `Getting ${opening} ready…` : "Looking that up…"} />}

      {/* ---------- Place results ---------- */}
      {view === "place" && !loading && place && weather && stats && (
        <section id="results" className="scroll-mt-6 space-y-10">
          {matches.length > 0 && (
            <p className="text-muted-foreground text-sm">
              Not this {place.name}?{" "}
              {matches.map((m, n) => (
                <span key={m.id}>
                  {n > 0 && " · "}
                  <button
                    onClick={() => {
                      setMatches((prev) => [place, ...prev.filter((x) => x.id !== m.id)]);
                      loadPlace(m, true);
                    }}
                    className="hover:text-foreground underline underline-offset-4"
                  >
                    {[m.admin1, m.country].filter(Boolean).join(", ")}
                  </button>
                </span>
              ))}
            </p>
          )}

          {/* Overview: poster banner */}
          <div className="grain bg-cobalt text-moon rounded-card shadow-poster relative overflow-hidden">
            <MountainStrip className="absolute inset-x-0 bottom-0 h-20 w-full sm:h-24" />
            <div className="relative z-10 p-6 pb-20 sm:p-8 sm:pb-24">
              <p className="text-gold text-xs font-semibold tracking-[0.18em] uppercase">
                {[place.admin1, place.country].filter(Boolean).join(", ")}
              </p>
              <h2 className="font-display mt-2 flex flex-wrap items-center gap-x-3 text-4xl leading-none uppercase sm:text-5xl">
                {place.name}
                <span aria-hidden className="text-2xl sm:text-3xl">{flagEmoji(place.country_code)}</span>
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {(() => {
                  const { Icon, label } = describeWeather(weather.current.weather_code, weather.current.is_day === 1);
                  return (
                    <span className={CHIP}>
                      <Icon /> {Math.round(weather.current.temperature_2m)}°C · {label}
                    </span>
                  );
                })()}
                <span className={CHIP} key={now}>
                  <Clock /> {localTime(place.timezone)}
                </span>
                {summary.map((s) => (
                  <span key={s} className={`${CHIP} bg-transparent`}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Flights */}
          <section className="space-y-4">
            <SectionTitle n={base + 1}>Flights</SectionTitle>
            <FlightsCard place={place} trip={trip} setTrip={patchTrip} onAddToPlan={() => addToPlan("flight")} />
          </section>

          {/* Stays */}
          <section className="space-y-4">
            <SectionTitle n={base + 2}>Stays</SectionTitle>
            <StaysCards place={place} trip={trip} onAddToPlan={() => addToPlan("stay")} />
          </section>

          {/* Getting around */}
          <section className="space-y-4">
            <SectionTitle n={base + 3}>Getting around</SectionTitle>
            <div className="grain rounded-card shadow-poster relative overflow-hidden bg-[var(--color-pink)]">
              <TownScene className="block h-[clamp(140px,19vw,230px)] w-full" />
            </div>
            <GettingAround place={place} trip={trip} onAddToPlan={addToPlan} />
          </section>

          {/* Weather + packing */}
          <section className="space-y-4">
          <SectionTitle n={base + 4}>Weather & packing list</SectionTitle>
          <WeatherSection weather={weather} trip={trip} />
          <PackingCard items={items} setItems={setItems} onRefresh={refreshPacking} context={packingContext} />
          </section>

          {/* Visa */}
          <section className="space-y-4">
            <SectionTitle n={base + 5}>Visa requirements</SectionTitle>
            <VisaCard place={place} trip={trip} setTrip={patchTrip} />
          </section>
        </section>
      )}
      <MyPlan plan={plan} setPlan={setPlan} draft={planDraft} setDraft={setPlanDraft} onAdd={addToPlan} />
      <HowItWorks />
    </div>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}
