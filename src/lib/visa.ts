// Free, open dataset (MIT): https://github.com/ilyankou/passport-index-dataset
const DATA_URL =
  "https://raw.githubusercontent.com/ilyankou/passport-index-dataset/master/passport-index-tidy-iso2.csv";

let cache: Promise<Map<string, string>> | null = null;

function load() {
  cache ??= fetch(DATA_URL)
    .then((r) => {
      if (!r.ok) throw new Error("visa data failed");
      return r.text();
    })
    .then((csv) => {
      const map = new Map<string, string>();
      for (const line of csv.split("\n").slice(1)) {
        const [from, to, req] = line.trim().split(",");
        if (from && to) map.set(`${from}-${to}`, req);
      }
      return map;
    })
    .catch((e) => {
      cache = null;
      throw e;
    });
  return cache;
}

export type VisaResult = { kind: "free" | "arrival" | "evisa" | "eta" | "required" | "banned" | "home"; label: string; days?: number };

export async function visaRequirement(passport: string, destination: string): Promise<VisaResult | null> {
  if (passport === destination) return { kind: "home", label: "It's your own country — no visa needed" };
  const raw = (await load()).get(`${passport}-${destination}`);
  if (!raw) return null;
  const days = Number(raw);
  if (!Number.isNaN(days)) {
    if (days === -1) return { kind: "home", label: "No visa needed" };
    return { kind: "free", label: `Visa-free for up to ${days} days`, days };
  }
  switch (raw) {
    case "visa free":
      return { kind: "free", label: "Visa-free" };
    case "visa on arrival":
      return { kind: "arrival", label: "Visa on arrival" };
    case "e-visa":
      return { kind: "evisa", label: "e-Visa required (apply online before you go)" };
    case "eta":
      return { kind: "eta", label: "Electronic travel authorisation (ETA) required" };
    case "no admission":
      return { kind: "banned", label: "Entry not currently permitted" };
    default:
      return { kind: "required", label: "Visa required (apply at an embassy or consulate)" };
  }
}
