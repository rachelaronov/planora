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

// Words (and a few phrases) that hint at each vibe. Matching ignores case, accents and simple
// plurals/-ing endings, so "views", "hiking" and "beaches" all match.
const KEYWORDS: Record<Vibe, string[]> = {
  beach: [
    "beach", "chill", "relax", "unwind", "lazy", "sun", "sunny", "sunshine", "island", "ocean", "sea", "seaside", "coast", "coastal",
    "tropical", "tropics", "warm", "hot", "lagoon", "snorkel", "snorkeling", "dive", "diving", "swim", "swimming", "sand", "sandy",
    "turquoise", "palm", "hammock", "bay", "cove", "reef", "waves", "tan", "resort", "pool",
  ],
  adventure: [
    "adventure", "adventurous", "hike", "hiking", "trek", "trekking", "outdoor", "outdoors", "mountain", "climb", "climbing",
    "surf", "surfing", "active", "ski", "skiing", "snowboard", "snowboarding", "snow", "kayak", "kayaking", "rafting", "paragliding",
    "bungee", "zipline", "volcano", "summit", "peak", "cliff", "trail", "camp", "camping", "backcountry", "thrill", "adrenaline",
    "extreme", "bike", "biking", "cycling", "road trip", "scuba",
  ],
  food: [
    "food", "foodie", "eat", "eating", "cuisine", "wine", "winery", "vineyard", "restaurant", "street food", "tapas", "ramen", "sushi",
    "tacos", "pasta", "pizza", "coffee", "cafe", "market", "cooking", "dining", "brunch", "beer", "brewery", "cocktail", "delicious",
    "tasting", "gastronomy", "spice",
  ],
  culture: [
    "culture", "cultural", "history", "historic", "historical", "museum", "art", "architecture", "temple", "ruin", "ancient",
    "castle", "cathedral", "church", "palace", "old town", "heritage", "tradition", "traditional", "local", "festival", "theatre",
    "theater", "music", "gallery", "medieval", "monument", "shrine", "mosque",
  ],
  romantic: [
    "romantic", "romance", "honeymoon", "couple", "anniversary", "cozy", "cosy", "intimate", "partner", "girlfriend", "boyfriend",
    "wife", "husband", "proposal", "propose", "sunset", "candlelit", "dreamy",
  ],
  party: [
    "party", "nightlife", "night life", "club", "clubbing", "bar", "fun", "dance", "dancing", "rave", "techno", "drink", "drinking",
    "beach club", "festival", "lively", "wild night", "bachelor", "bachelorette", "stag", "hen",
  ],
  nature: [
    "nature", "natural", "wildlife", "animal", "safari", "forest", "wood", "woods", "lake", "scenery", "scenic", "park", "landscape",
    "view", "vista", "panorama", "panoramic", "field", "grass", "grassy", "meadow", "green", "greenery", "lush", "valley", "hill",
    "rolling", "countryside", "rural", "river", "waterfall", "glacier", "fjord", "canyon", "desert", "dune", "jungle", "rainforest",
    "star", "stargazing", "northern lights", "aurora", "remote", "quiet", "peaceful", "serene", "calm", "tranquil", "untouched",
    "wilderness", "flower", "garden", "tea", "rice terrace", "hot spring", "fresh air", "sunrise", "birds", "whale",
  ],
  budget: [
    "cheap", "budget", "affordable", "backpacking", "backpacker", "inexpensive", "low cost", "broke", "student", "hostel", "save",
    "saving", "bargain", "value", "frugal",
  ],
  city: [
    "city", "break", "weekend", "urban", "getaway", "shopping", "shop", "skyline", "rooftop", "metropolis", "downtown", "neighborhood",
    "neighbourhood", "street", "nightscape",
  ],
};

// Words that carry no place or vibe meaning ("I want somewhere with insane views").
const STOPWORDS = new Set(
  (
    "and or a an the with without some for of to in on at by from into near around about & + " +
    "i im i'm me my we us our you your it its this that these those there here is are be been was were am " +
    "want wanna would like love looking look need go going get visit see find show give take somewhere anywhere place places " +
    "spot spots destination destinations trip trips vacation vacations holiday holidays travel traveling travelling " +
    "something somewhere kind type sort style vibe vibes feel feeling lots lot plenty full very really super so too " +
    "good great best nice amazing awesome insane incredible stunning beautiful gorgeous epic perfect cool lovely pretty " +
    "breathtaking spectacular unreal crazy gorgeous dream dreamy ideal new different just also maybe please where what"
  ).split(" "),
);

/** Lowercase, drop accents and punctuation. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9'&+ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Very small stemmer: views → view, beaches → beach, hiking → hik(e), cities → city. */
function stem(w: string) {
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && /(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}
const stemKey = (w: string) => stem(w).replace(/e$/, "");

const WORD_KEYS = new Map<string, Set<Vibe>>();
const PHRASES: [string, Vibe][] = [];
for (const [vibe, keys] of Object.entries(KEYWORDS) as [Vibe, string[]][]) {
  for (const k of keys) {
    if (k.includes(" ")) PHRASES.push([k, vibe]);
    else {
      const key = stemKey(k);
      if (!WORD_KEYS.has(key)) WORD_KEYS.set(key, new Set());
      WORD_KEYS.get(key)!.add(vibe);
    }
  }
}

export type QueryReading = {
  vibes: Vibe[]; // vibes mentioned, strongest first
  terms: string[]; // meaningful words, stemmed (used to fine-tune ranking)
  content: number; // number of meaningful words
  matched: number; // how many of them are vibe words
  core: string; // the meaningful words as typed ("I want to go to Tokyo" → "tokyo")
};

/** Reads a free-text search: which vibes it mentions and which words matter. */
export function readQuery(query: string): QueryReading {
  let q = ` ${normalize(query)} `;
  const counts = new Map<Vibe, number>();
  const terms: string[] = [];
  let matched = 0;
  let phrases = 0;
  for (const [phrase, vibe] of PHRASES) {
    if (q.includes(` ${phrase} `)) {
      counts.set(vibe, (counts.get(vibe) ?? 0) + 2);
      matched++;
      phrases++;
      terms.push(...phrase.split(" ").map(stemKey));
      q = q.replace(` ${phrase} `, " ");
    }
  }
  const words = q.split(" ").filter((w) => w && !STOPWORDS.has(w) && !/^\d+$/.test(w));
  for (const w of words) {
    const key = stemKey(w);
    terms.push(key);
    const hit = WORD_KEYS.get(key);
    if (hit) {
      matched++;
      for (const v of hit) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
  }
  const vibes = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
  return { vibes, terms, content: words.length + phrases, matched, core: words.join(" ") };
}

/** A curated destination whose name is exactly the query (accents ignored), if any. */
export function findDestination(query: string): Destination | undefined {
  const q = normalize(query);
  return DESTINATIONS.find((d) => normalize(d.name) === q || (d.q && normalize(d.q) === q));
}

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
 * Returns the vibes in the query if it reads like a vibe ("beach and chill", "a field of grass with
 * insane views"), or null if it reads like a place name ("Tokyo", "Mexico City").
 */
export function detectVibes(query: string): Vibe[] | null {
  if (findDestination(query)) return null;
  const r = readQuery(query);
  if (r.content === 0 || r.vibes.length === 0) return null;
  // Most meaningful words are vibe words (so "Quebec City" and "Lake Como" stay places).
  return r.matched / r.content > 0.5 ? r.vibes : null;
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
// Extra landscape words per place, so descriptions like "green fields with big views" find the right spots.
const SCENERY: Record<string, string> = {
  Interlaken: "meadow meadows green field fields grass valley lake lakes view views alpine waterfall cabin",
  Ella: "tea hills green fields grass valley view views train jungle waterfall quiet",
  Banff: "lake lakes mountain view views cabin forest wildlife quiet canoe",
  Queenstown: "lake lakes view views fjord mountain green hills cabin",
  Chamonix: "meadow meadows mountain glacier view views alpine cabin snow ski",
  "Lofoten Islands": "fjord view views sea cliffs northern lights aurora fishing cabin quiet",
  "Reykjavík": "northern lights aurora glacier waterfall hot springs volcano black sand",
  Patagonia: "glacier lake view views mountain wild remote trek",
  Cusco: "valley green mountains view views ruins andes",
  "La Fortuna": "volcano rainforest jungle hot springs waterfall wildlife view",
  "Cape Town": "mountain view views wine coast penguins",
  Bali: "rice terraces green jungle temple waterfall surf",
  Kyoto: "garden gardens bamboo forest temple quiet",
  Tulum: "jungle cenote ruins turquoise",
  Maldives: "turquoise lagoon reef snorkel overwater",
  Zanzibar: "turquoise reef spice",
  Santorini: "sunset view views cliffs caldera",
  "Amalfi Coast": "cliffs view views lemon sea",
  Honolulu: "surf volcano hike turquoise",
  Dubrovnik: "old town walls sea view",
};

/**
 * Best destinations for the vibes. `terms` (words from the search) nudge places whose description
 * mentions them ("lakes", "tea hills"…). With no vibes at all, returns popular in-season picks
 * so a search never ends empty-handed.
 */
export function rankDestinations(vibes: Vibe[], month: number, max = 8, terms: string[] = []): Suggestion[] {
  const scored = DESTINATIONS.map((d) => {
    const text = new Set(normalize(`${d.name} ${d.blurb} ${SCENERY[d.name] ?? ""}`).split(" ").map(stemKey));
    const boost = terms.filter((t) => text.has(t)).length;
    return { d, score: d.vibes.filter((v) => vibes.includes(v)).length, seasonal: inSeason(d, month), boost };
  });
  const pool = vibes.length ? scored.filter((x) => x.score > 0) : scored;
  return pool
    .sort((a, b) => b.score + b.boost * 0.6 - (a.score + a.boost * 0.6) || Number(b.seasonal) - Number(a.seasonal) || b.d.vibes.length - a.d.vibes.length)
    .slice(0, max)
    .map(({ d, score, seasonal }) => ({ d, score, seasonal }));
}
