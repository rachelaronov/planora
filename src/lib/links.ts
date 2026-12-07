import type { Place, Trip } from "./trip";

/* ---------- Dates ---------- */

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function addDays(base: Date, n: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

function fmt(isoDate: string) {
  return new Date(`${isoDate}T12:00`).toLocaleDateString("en", { month: "short", day: "numeric" });
}

/** Next Friday → Sunday at least 3 days away. */
export function nextWeekend(today = new Date()) {
  const fri = addDays(today, ((5 - today.getDay() + 7) % 7) || 7);
  if ((fri.getTime() - today.getTime()) / 86_400_000 < 3) fri.setDate(fri.getDate() + 7);
  return { depart: iso(fri), ret: iso(addDays(fri, 2)) };
}

/* ---------- Google Flights ---------- */

export type FlightSearch = {
  to: string;
  from?: string;
  depart?: string; // YYYY-MM-DD
  ret?: string; // YYYY-MM-DD (ignored when oneWay)
  month?: string; // e.g. "January 2027" – searches the whole month instead of fixed dates
  oneWay?: boolean;
  travelers?: number;
  nonstop?: boolean;
  cabin?: "premium economy" | "business" | "first";
};

/**
 * Google Flights parses a natural-language `q` parameter, e.g.
 * "Nonstop flights to Tokyo from London on 2026-12-10 through 2026-12-17 for 2 adults in business class".
 * Without "from", Google uses the visitor's location.
 */
export function googleFlightsUrl(s: FlightSearch) {
  const parts = [`${s.nonstop ? "Nonstop flights" : "Flights"} to ${s.to}`];
  if (s.from?.trim()) parts.push(`from ${s.from.trim()}`);
  if (s.month) parts.push(`in ${s.month}`);
  else if (s.depart) {
    parts.push(`on ${s.depart}`);
    if (!s.oneWay && s.ret) parts.push(`through ${s.ret}`);
  }
  if (s.oneWay) parts.push("one way");
  if (s.travelers && s.travelers > 1) parts.push(`for ${s.travelers} adults`);
  if (s.cabin) parts.push(`in ${s.cabin} class`);
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(parts.join(" "))}&hl=en`;
}

export type FlightOption = { title: string; detail: string; url: string };

/** A handful of useful pre-filled searches for the results page. */
export function flightOptions(p: Place, t: Trip, today = new Date()): FlightOption[] {
  const base: FlightSearch = { to: p.name, from: t.origin, oneWay: t.oneWay, travelers: t.travelers };
  const hasDates = !!t.depart && (t.oneWay || !!t.ret);
  const dateLabel = t.depart ? (t.oneWay || !t.ret ? fmt(t.depart) : `${fmt(t.depart)} – ${fmt(t.ret)}`) : "";

  const monthDate = t.depart ? new Date(`${t.depart}T12:00`) : new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const month = monthDate.toLocaleDateString("en", { month: "long", year: "numeric" });
  const wk = nextWeekend(today);

  const options: FlightOption[] = [
    {
      title: hasDates ? "Your dates" : "Best flights now",
      detail: hasDates ? dateLabel : "Google picks dates; adjust them there",
      url: googleFlightsUrl({ ...base, depart: t.depart, ret: t.ret }),
    },
    {
      title: `Cheapest days in ${month.split(" ")[0]}`,
      detail: "Flexible: see a price calendar for the whole month",
      url: googleFlightsUrl({ ...base, month }),
    },
    {
      title: "Next weekend",
      detail: `${fmt(wk.depart)} – ${fmt(wk.ret)}, Fri to Sun`,
      url: googleFlightsUrl({ ...base, oneWay: false, ...wk }),
    },
    {
      title: "Nonstop only",
      detail: hasDates ? `Direct flights, ${dateLabel}` : "Skip the layovers",
      url: googleFlightsUrl({ ...base, depart: t.depart, ret: t.ret, nonstop: true }),
    },
    {
      title: "Business class",
      detail: "Lie-flat seats and lounge access",
      url: googleFlightsUrl({ ...base, depart: t.depart, ret: t.ret, cabin: "business" }),
    },
  ];
  return options;
}

/* ---------- Stays ---------- */

function placeLabel(p: Place) {
  return [p.name, p.country].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");
}

/** Two guests per room is a sensible default for hotels. */
export const roomsFor = (travelers: number) => Math.max(1, Math.ceil(travelers / 2));

/** Stay dates: the trip dates when both are set and in order. */
export function stayDates(t: Trip): { checkin: string; checkout: string } | null {
  if (t.depart && t.ret && t.ret > t.depart && !t.oneWay) return { checkin: t.depart, checkout: t.ret };
  return null;
}

export function bookingUrl(p: Place, t: Trip) {
  const params = new URLSearchParams({
    ss: placeLabel(p),
    group_adults: String(t.travelers),
    no_rooms: String(roomsFor(t.travelers)),
    group_children: "0",
    lang: "en-us",
  });
  const d = stayDates(t);
  if (d) {
    params.set("checkin", d.checkin);
    params.set("checkout", d.checkout);
  }
  return `https://www.booking.com/searchresults.html?${params}`;
}

export function airbnbUrl(p: Place, t: Trip) {
  const slug = placeLabel(p).replace(/,\s*/g, "--").replace(/\s+/g, "-");
  const params = new URLSearchParams({ adults: String(t.travelers), refinement_paths: "/homes" });
  const d = stayDates(t);
  if (d) {
    params.set("checkin", d.checkin);
    params.set("checkout", d.checkout);
  }
  return `https://www.airbnb.com/s/${encodeURIComponent(slug)}/homes?${params}`;
}

/* ---------- Getting around: car rental + transport ---------- */

/** Rental dates: the trip dates, or next weekend when none are set (Kayak needs dates in the link). */
export function carDates(t: Trip): { pickup: string; dropoff: string; guessed: boolean } {
  if (t.depart && t.ret && t.ret > t.depart && !t.oneWay) return { pickup: t.depart, dropoff: t.ret, guessed: false };
  if (t.depart) return { pickup: t.depart, dropoff: iso(addDays(new Date(`${t.depart}T12:00`), 3)), guessed: true };
  const w = nextWeekend();
  return { pickup: w.depart, dropoff: w.ret, guessed: true };
}

/** Kayak car search, e.g. kayak.com/cars/Lisbon/2027-03-20/2027-03-26 (city name alone matches best). */
export function kayakCarsUrl(p: Place, t: Trip) {
  const d = carDates(t);
  return `https://www.kayak.com/cars/${encodeURIComponent(p.name)}/${d.pickup}/${d.dropoff}`;
}

/** Google search for car hire in the city (a second place to compare). */
export function googleCarsUrl(p: Place) {
  return `https://www.google.com/search?q=${encodeURIComponent(`car rental ${placeLabel(p)}`)}`;
}

/** Rome2rio: every way between two places (train, bus, ferry, drive, fly). */
export function rome2rioUrl(from: string, to: string) {
  return `https://www.rome2rio.com/s/${encodeURIComponent(from)}/${encodeURIComponent(to)}`;
}

/** Google Maps public-transport directions, e.g. airport → city centre. */
export function transitUrl(origin: string, destination: string) {
  const params = new URLSearchParams({ api: "1", origin, destination, travelmode: "transit" });
  return `https://www.google.com/maps/dir/?${params}`;
}
