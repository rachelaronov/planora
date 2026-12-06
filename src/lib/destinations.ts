export type Vibe = "beach" | "adventure" | "food" | "culture" | "romantic" | "party" | "nature" | "budget" | "city";

export type Destination = {
  name: string;
  country: string;
  cc: string; // ISO country code
  q?: string; // geocoding query, if different from name
  vibes: Vibe[];
  blurb: string;
};

export const VIBE_LABELS: Record<Vibe, string> = {
  beach: "Beach & chill",
  adventure: "Adventure",
  food: "Food",
  culture: "Culture",
  romantic: "Romantic",
  party: "Party",
  nature: "Nature",
  budget: "Budget",
  city: "City break",
};

const KEYWORDS: Record<Vibe, string[]> = {
  beach: ["beach", "beaches", "chill", "relax", "relaxing", "sun", "sunny", "island", "islands", "ocean", "sea", "tropical", "warm"],
  adventure: ["adventure", "adventurous", "hiking", "hike", "trek", "trekking", "outdoor", "outdoors", "mountain", "mountains", "climbing", "surf", "surfing", "active", "ski", "skiing"],
  food: ["food", "foodie", "eat", "eating", "cuisine", "wine", "restaurants", "street"],
  culture: ["culture", "cultural", "history", "historic", "museum", "museums", "art", "architecture"],
  romantic: ["romantic", "romance", "honeymoon", "couple", "couples", "love", "anniversary"],
  party: ["party", "parties", "nightlife", "clubbing", "clubs", "bars", "fun"],
  nature: ["nature", "wildlife", "forest", "forests", "lakes", "scenery", "scenic", "parks", "landscapes"],
  budget: ["cheap", "budget", "affordable", "backpacking", "backpacker", "inexpensive"],
  city: ["city", "cities", "break", "weekend", "urban", "getaway"],
};

const STOPWORDS = new Set(["and", "or", "a", "an", "the", "with", "some", "for", "of", "&", "+", "trip", "vacation", "holiday", "something", "place", "good", "great", "lots", "lot"]);

export const DESTINATIONS: Destination[] = [
  { name: "Bali", country: "Indonesia", cc: "ID", vibes: ["beach", "nature", "romantic", "budget", "food"], blurb: "Rice terraces, surf beaches and pool villas for less." },
  { name: "Lisbon", country: "Portugal", cc: "PT", vibes: ["city", "food", "culture", "budget", "party"], blurb: "Sunny hills, pastéis de nata and late nights in Bairro Alto." },
  { name: "Porto", country: "Portugal", cc: "PT", vibes: ["food", "budget", "city", "romantic"], blurb: "Port cellars, riverside sunsets and great-value dinners." },
  { name: "Tokyo", country: "Japan", cc: "JP", vibes: ["city", "food", "culture"], blurb: "Neon streets, tiny ramen counters and quiet shrines." },
  { name: "Kyoto", country: "Japan", cc: "JP", vibes: ["culture", "romantic", "food", "nature"], blurb: "Temples, bamboo groves and refined kaiseki meals." },
  { name: "Seoul", country: "South Korea", cc: "KR", vibes: ["food", "city", "culture", "party"], blurb: "Korean BBQ, palaces and nightlife that runs till dawn." },
  { name: "Paris", country: "France", cc: "FR", vibes: ["romantic", "food", "culture", "city"], blurb: "Cafés, world-class museums and evening walks on the Seine." },
  { name: "Chamonix", country: "France", cc: "FR", vibes: ["adventure", "nature"], blurb: "Alpine hikes and climbs under Mont Blanc." },
  { name: "Barcelona", country: "Spain", cc: "ES", vibes: ["beach", "party", "food", "city", "culture"], blurb: "Gaudí, tapas and a city beach you can walk to." },
  { name: "Ibiza", country: "Spain", cc: "ES", vibes: ["party", "beach"], blurb: "Legendary clubs and turquoise coves." },
  { name: "Rome", country: "Italy", cc: "IT", vibes: ["culture", "food", "city", "romantic"], blurb: "Ancient ruins, trattorias and piazzas at golden hour." },
  { name: "Venice", country: "Italy", cc: "IT", vibes: ["romantic", "culture"], blurb: "Canals, gondolas and car-free lanes." },
  { name: "Amalfi Coast", country: "Italy", cc: "IT", q: "Positano", vibes: ["romantic", "food", "beach"], blurb: "Cliffside villages, lemons and seafood by the sea." },
  { name: "Santorini", country: "Greece", cc: "GR", vibes: ["romantic", "beach"], blurb: "White-washed cliffs and famous sunsets." },
  { name: "Mykonos", country: "Greece", cc: "GR", vibes: ["party", "beach", "romantic"], blurb: "Beach clubs, windmills and late summer nights." },
  { name: "Dubrovnik", country: "Croatia", cc: "HR", vibes: ["beach", "culture", "romantic"], blurb: "Medieval walls above the clear Adriatic." },
  { name: "Budapest", country: "Hungary", cc: "HU", vibes: ["budget", "party", "city", "culture"], blurb: "Thermal baths, ruin bars and grand architecture." },
  { name: "Prague", country: "Czechia", cc: "CZ", vibes: ["budget", "city", "culture", "romantic"], blurb: "Fairytale old town and cheap, excellent beer." },
  { name: "Kraków", country: "Poland", cc: "PL", vibes: ["budget", "city", "culture"], blurb: "Historic squares and hearty food at low prices." },
  { name: "Berlin", country: "Germany", cc: "DE", vibes: ["party", "city", "culture"], blurb: "Techno clubs, street art and deep history." },
  { name: "Istanbul", country: "Türkiye", cc: "TR", vibes: ["culture", "food", "city", "budget"], blurb: "Bazaars, mosques and kebabs where two continents meet." },
  { name: "Marrakech", country: "Morocco", cc: "MA", vibes: ["culture", "food", "budget"], blurb: "Colourful souks, riads and tagines under the stars." },
  { name: "Reykjavík", country: "Iceland", cc: "IS", vibes: ["nature", "adventure"], blurb: "Gateway to glaciers, waterfalls and northern lights." },
  { name: "Lofoten Islands", country: "Norway", cc: "NO", q: "Svolvær", vibes: ["nature", "adventure"], blurb: "Dramatic peaks rising straight out of the sea." },
  { name: "Interlaken", country: "Switzerland", cc: "CH", vibes: ["adventure", "nature"], blurb: "Paragliding, lakes and Alpine trails." },
  { name: "Bangkok", country: "Thailand", cc: "TH", vibes: ["food", "party", "city", "budget", "culture"], blurb: "Street food heaven, temples and rooftop bars." },
  { name: "Phuket", country: "Thailand", cc: "TH", vibes: ["beach", "party", "budget"], blurb: "Easy island beaches and lively nights." },
  { name: "Hanoi", country: "Vietnam", cc: "VN", vibes: ["food", "budget", "culture"], blurb: "Pho for breakfast and a buzzing old quarter." },
  { name: "Ella", country: "Sri Lanka", cc: "LK", vibes: ["nature", "adventure", "budget"], blurb: "Tea hills, scenic trains and easy hikes." },
  { name: "Maldives", country: "Maldives", cc: "MV", q: "Malé", vibes: ["beach", "romantic"], blurb: "Overwater villas and the bluest water you’ll ever see." },
  { name: "Zanzibar", country: "Tanzania", cc: "TZ", vibes: ["beach", "romantic", "budget"], blurb: "Spice-island beaches and historic Stone Town." },
  { name: "Cape Town", country: "South Africa", cc: "ZA", vibes: ["nature", "adventure", "food", "beach"], blurb: "Table Mountain, wine country and penguin beaches." },
  { name: "Queenstown", country: "New Zealand", cc: "NZ", vibes: ["adventure", "nature"], blurb: "The adventure capital: bungee, jet boats and fjords." },
  { name: "Mexico City", country: "Mexico", cc: "MX", vibes: ["food", "culture", "city", "budget"], blurb: "Tacos al pastor, murals and leafy neighbourhoods." },
  { name: "Tulum", country: "Mexico", cc: "MX", vibes: ["beach", "party", "nature"], blurb: "Jungle cenotes, Mayan ruins and beach parties." },
  { name: "La Fortuna", country: "Costa Rica", cc: "CR", vibes: ["nature", "adventure"], blurb: "Volcano views, hot springs and rainforest zip lines." },
  { name: "Cusco", country: "Peru", cc: "PE", vibes: ["adventure", "culture", "nature"], blurb: "Inca history and the trail to Machu Picchu." },
  { name: "Patagonia", country: "Argentina", cc: "AR", q: "El Chaltén", vibes: ["adventure", "nature"], blurb: "World-class hiking among glaciers and granite spires." },
  { name: "Rio de Janeiro", country: "Brazil", cc: "BR", vibes: ["beach", "party", "nature"], blurb: "Copacabana, samba and jungle-covered peaks." },
  { name: "Banff", country: "Canada", cc: "CA", vibes: ["nature", "adventure"], blurb: "Turquoise lakes and Rocky Mountain trails." },
  { name: "New Orleans", country: "United States", cc: "US", vibes: ["food", "party", "culture"], blurb: "Jazz, Creole cooking and endless festivals." },
  { name: "Honolulu", country: "United States", cc: "US", vibes: ["beach", "nature", "adventure"], blurb: "Waikiki surf, volcanic hikes and island time." },
];

/**
 * Returns the vibes in the query if it reads like a vibe ("beach and chill"),
 * or null if it reads like a place name ("Tokyo", "Mexico City").
 */
export function detectVibes(query: string): Vibe[] | null {
  const q = query.trim().toLowerCase();
  if (DESTINATIONS.some((d) => d.name.toLowerCase() === q)) return null;

  const words = q.split(/[\s,/]+/).filter((w) => w && !STOPWORDS.has(w));
  if (words.length === 0) return null;

  const found = new Set<Vibe>();
  let matched = 0;
  for (const w of words) {
    let hit = false;
    for (const [vibe, keys] of Object.entries(KEYWORDS) as [Vibe, string[]][]) {
      if (keys.includes(w)) {
        found.add(vibe);
        hit = true;
      }
    }
    if (hit) matched++;
  }
  // Treat as a vibe only when most words are vibe words (so "Quebec City" stays a place).
  return matched / words.length > 0.5 ? [...found] : null;
}

export function suggestDestinations(vibes: Vibe[], max = 8): Destination[] {
  return DESTINATIONS.map((d) => ({ d, score: d.vibes.filter((v) => vibes.includes(v)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((x) => x.d);
}

/* ---------- Extra detail for suggestions ---------- */

// [cost level 1–3, best months as ranges, e.g. "4-6,9-10" (ranges may wrap the year: "11-3")]
const EXTRA: Record<string, [1 | 2 | 3, string]> = {
  Bali: [2, "4-10"], Lisbon: [2, "4-6,9-10"], Porto: [1, "5-9"], Tokyo: [3, "3-5,10-11"], Kyoto: [3, "3-5,10-11"],
  Seoul: [2, "4-6,9-11"], Paris: [3, "4-6,9-10"], Chamonix: [3, "6-9,12-3"], Barcelona: [2, "5-6,9-10"], Ibiza: [3, "6-9"],
  Rome: [2, "4-6,9-10"], Venice: [3, "4-6,9-10"], "Amalfi Coast": [3, "5-6,9-9"], Santorini: [3, "5-6,9-10"], Mykonos: [3, "6-9"],
  Dubrovnik: [2, "5-6,9-9"], Budapest: [1, "4-6,9-10"], Prague: [1, "4-6,9-10"], "Kraków": [1, "5-9"], Berlin: [2, "5-9"],
  Istanbul: [1, "4-5,9-11"], Marrakech: [1, "3-5,9-11"], "Reykjavík": [3, "6-8,10-3"], "Lofoten Islands": [3, "6-8"],
  Interlaken: [3, "6-9"], Bangkok: [1, "11-2"], Phuket: [1, "11-4"], Hanoi: [1, "10-12,3-4"], Ella: [1, "1-4"],
  Maldives: [3, "11-4"], Zanzibar: [2, "6-10,12-2"], "Cape Town": [2, "11-3"], Queenstown: [2, "12-2,6-8"],
  "Mexico City": [1, "3-5,10-11"], Tulum: [2, "11-4"], "La Fortuna": [2, "12-4"], Cusco: [2, "5-9"], Patagonia: [2, "11-3"],
  "Rio de Janeiro": [2, "12-3"], Banff: [2, "6-9,12-3"], "New Orleans": [2, "2-5"], Honolulu: [3, "4-10"],
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function ranges(d: Destination) {
  return (EXTRA[d.name]?.[1] ?? "").split(",").filter(Boolean).map((r) => r.split("-").map(Number) as [number, number]);
}

export const costLevel = (d: Destination) => EXTRA[d.name]?.[0] ?? 2;

/** month: 1–12 */
export function inSeason(d: Destination, month: number) {
  return ranges(d).some(([a, b]) => (a <= b ? month >= a && month <= b : month >= a || month <= b));
}

export function bestTime(d: Destination) {
  return ranges(d)
    .map(([a, b]) => (a === b ? MONTHS[a - 1] : `${MONTHS[a - 1]}–${MONTHS[b - 1]}`))
    .join(", ");
}

export const monthName = (month: number) => MONTHS[month - 1];

export type Suggestion = { d: Destination; score: number; seasonal: boolean };

/** Best vibe match first; among equals, places that are in season for the travel month. */
export function rankDestinations(vibes: Vibe[], month: number, max = 8): Suggestion[] {
  return DESTINATIONS.map((d) => ({ d, score: d.vibes.filter((v) => vibes.includes(v)).length, seasonal: inSeason(d, month) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.seasonal) - Number(a.seasonal))
    .slice(0, max);
}
