import { DESTINATIONS, type Vibe } from "./destinations";
import type { Place, Trip } from "./trip";
import { stayDates } from "./links";
import type { WeatherStats } from "./weather";

export const CATEGORIES = ["Documents", "Clothes", "Toiletries", "Health", "Electronics", "Activities", "Your items"] as const;
export type Category = (typeof CATEGORIES)[number];

export type PackingItem = { id: string; label: string; done: boolean; category: Category; why?: string; custom?: boolean };

export type TripStyle = { beach: boolean; city: boolean; active: boolean; nightlife: boolean; hot: boolean; cold: boolean; freezing: boolean; wet: boolean };

/** What kind of trip is this? Uses our curated vibes when we know the place, plus the forecast. */
export function tripStyle(place: Place & { population?: number }, w: WeatherStats): TripStyle {
  const plain = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const known = DESTINATIONS.find((d) => d.cc === place.country_code && [d.name, d.q].some((x) => x && plain(x) === plain(place.name)));
  const v = (x: Vibe) => !!known?.vibes.includes(x);
  return {
    beach: v("beach") || (!known && w.max >= 28),
    city: v("city") || v("culture") || v("food") || (!known && (place.population ?? 0) > 300_000),
    active: v("adventure") || v("nature"),
    nightlife: v("party") || v("romantic"),
    hot: w.max >= 26,
    cold: w.min < 10,
    freezing: w.min <= 0 || w.snow,
    wet: w.rain >= 40,
  };
}

export function tripNights(t: Trip) {
  const d = stayDates(t);
  if (!d) return 7;
  return Math.max(1, Math.round((new Date(d.checkout).getTime() - new Date(d.checkin).getTime()) / 86_400_000));
}

export function generatePacking(place: Place, trip: Trip, w: WeatherStats): PackingItem[] {
  const s = tripStyle(place, w);
  const nights = tripNights(trip);
  const n = Math.min(nights + 1, 8); // pack for a week max – do laundry after that
  const abroad = !trip.passport || trip.passport !== place.country_code;
  const out: PackingItem[] = [];
  const add = (category: Category, label: string, why?: string) => out.push({ id: `${category}:${label}`, label, category, why, done: false });

  // Documents
  add("Documents", abroad ? "Passport (valid 6+ months)" : "ID card / driver’s licence");
  if (abroad) add("Documents", "Visa or e-visa confirmation, if needed", "see Visa section");
  add("Documents", "Travel insurance details");
  add("Documents", "Flight and hotel confirmations");
  add("Documents", "Bank card + a little local cash");

  // Clothes
  add("Clothes", `Underwear ×${n}`);
  add("Clothes", `Socks ×${n}`);
  add("Clothes", `${s.hot ? "T-shirts / light tops" : "Tops"} ×${Math.ceil(n * 0.7)}`);
  add("Clothes", s.hot ? "Shorts / skirts ×2–3" : "Trousers / jeans ×2");
  add("Clothes", "Sleepwear");
  add("Clothes", s.active ? "Hiking boots or trail shoes" : "Comfortable walking shoes", s.city ? "lots of walking" : undefined);
  if (s.hot || s.beach) add("Clothes", "Sandals or flip-flops");
  if (s.beach || s.hot) add("Clothes", "Swimwear", s.beach ? "beach destination" : `highs of ${Math.round(w.max)}°`);
  if (s.hot) add("Clothes", "Sun hat + sunglasses", `up to ${Math.round(w.max)}°`);
  if (s.cold && !s.freezing) add("Clothes", "Warm jacket + a sweater", `lows of ${Math.round(w.min)}°`);
  if (s.freezing) add("Clothes", "Winter coat", w.snow ? "snow forecast" : `lows of ${Math.round(w.min)}°`);
  if (s.freezing) add("Clothes", "Thermal base layers");
  if (s.freezing) add("Clothes", "Gloves, hat and scarf");
  if (s.wet) add("Clothes", "Waterproof jacket", `up to ${w.rain}% chance of rain`);
  if (s.wet && !s.active) add("Clothes", "Compact umbrella");
  if (s.active) add("Clothes", "Quick-dry layers / fleece");
  if (s.nightlife || s.city) add("Clothes", "One smart outfit for evenings");

  // Toiletries
  add("Toiletries", "Toothbrush + toothpaste");
  add("Toiletries", "Deodorant");
  add("Toiletries", "Travel-size shampoo & body wash", "liquids ≤100 ml in carry-on");
  if (s.hot || s.beach || w.uv >= 6) add("Toiletries", "Sunscreen SPF 30+", w.uv >= 6 ? `UV index up to ${Math.round(w.uv)}` : undefined);
  if (s.cold) add("Toiletries", "Lip balm + moisturiser", "cold, dry air");
  if (s.hot && (s.beach || s.active)) add("Toiletries", "Insect repellent");
  if (s.beach) add("Toiletries", "After-sun / aloe gel");

  // Health
  add("Health", "Personal medication (+ prescriptions)");
  add("Health", "Painkillers + plasters");
  if (s.active) add("Health", "Blister plasters");
  if (abroad) add("Health", "Anti-diarrhoea tablets");

  // Electronics
  add("Electronics", "Phone + charger");
  add("Electronics", "Power bank");
  if (abroad) add("Electronics", "Travel adapter", "check the plug type");
  add("Electronics", "Headphones");

  // Activities
  add("Activities", "Day bag / small backpack");
  add("Activities", "Reusable water bottle", s.hot ? "stay hydrated" : undefined);
  if (s.beach) add("Activities", "Quick-dry beach towel");
  if (s.beach) add("Activities", "Waterproof phone pouch");
  if (s.active) add("Activities", "Headlamp / torch");
  if (s.active) add("Activities", "Offline maps downloaded");
  if (nights >= 4) add("Activities", "Book or e-reader");

  return out;
}

/** Regenerate suggestions but keep ticks on items that are still suggested, and keep custom items. */
export function mergePacking(fresh: PackingItem[], prev: PackingItem[]): PackingItem[] {
  const done = new Set(prev.filter((i) => i.done).map((i) => i.id));
  return [...fresh.map((i) => ({ ...i, done: done.has(i.id) })), ...prev.filter((i) => i.custom)];
}

/** Items saved by older versions have no category. */
export function normalizeItems(items: Partial<PackingItem>[]): PackingItem[] {
  return items
    .filter((i) => i.label)
    .map((i) => ({ id: i.id ?? i.label!, label: i.label!, done: !!i.done, custom: i.custom, why: i.why, category: i.category ?? (i.custom ? "Your items" : "Clothes") }));
}
