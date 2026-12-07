# Planora: notes for Claude

Planora (formerly Travel Buddy) is a single-page travel companion. Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui (new-york, neutral).
Live: https://planora-travel.vercel.app (old address travel-buddy-mu-sandy.vercel.app still works) · Repo: github.com/rachelaronov/planora

## Rules

- **Free only.** No paid APIs, no API keys, no accounts, no backend. Flights and stays are deep links to the real sites.
- **Save tokens.** Make small, targeted edits; don't rewrite or re-read whole files unnecessarily. Verify visually only when a change is visual.
- **Design (redesign in progress, section by section):** flat vintage travel poster look, calm and easy to use, mobile-first. Core colours cobalt + sunset orange + sand/cream; tokens, fonts (Bowlby One display, DM Sans body) and `.grain` texture live in `src/app/globals.css`. Orange buttons use ink text (contrast). Light theme only. Illustrations are hand-drawn inline SVG (no stock photos); motion respects `prefers-reduced-motion`. Scroll story: beach hero → mountain banner → town with a tram (`town-scene.tsx`, top of Getting around) → night camp footer. `scroll-traveler.tsx` = page progress (trail with walker in the right margin at xl+, thin line under the header below xl). Ask before adding any library.
- **Logo:** approved wordmark in `public/brand/planora-logo.svg` (cream letters + gold people on cobalt); `src/components/brand/logo.tsx` is generated from it. Icon = `src/app/icon.svg`. Logo classes are prefixed `pl-` so they can't clash with page CSS.
- The app is called **Planora** in all user-facing text. Internal names (`travel-buddy.tsx`, `TravelBuddy`, the localStorage key `travel-buddy`) still use the old name on purpose: changing the storage key would wipe users' saved trips.
- **My plan** (`src/lib/plan.ts`, `src/components/plan/`): flights, stays, rental cars and trains/buses/ferries the user booked elsewhere, typed in by hand (pre-filled from the current search). Stored under its own localStorage key `planora-plan`, written only after hydration. Header link listens for the `planora-plan-change` event for its count.
- Keep everything on one page (`src/app/page.tsx` → `TravelBuddy`).

## Running it

Node lives in `~/.local/node` (not on the default PATH, and the shell profile was not changed):

```bash
export PATH="$HOME/.local/node/bin:$PATH"
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build      # stop `npm run dev` first: they share .next/
```

## Where things live

- `src/components/travel-buddy.tsx`: search form, page state, localStorage (key `travel-buddy`), section order
- `src/components/results/`: one file per section (ideas, flights, stays, getting around, weather, packing, visa) + `states.tsx` (empty, loading, error, "How this works") + `shared.tsx`
- `src/lib/destinations.ts`: 42 curated destinations, vibe keywords, `detectVibes`, `rankDestinations`, cost and best-season data
- `src/lib/links.ts`: Google Flights (natural-language `q=`), Booking.com and Airbnb URL builders, flight preset options; Getting around: Kayak cars (city name only, always with dates or it drops the city), Google car-rental search, Rome2rio, Google Maps transit
- `src/lib/weather.ts`: Open-Meteo fetch (16 days), icons, trip-date window
- `src/lib/packing.ts`: categorized list from weather + trip style + nights; `mergePacking` keeps ticks on refresh
- `src/lib/visa.ts`: status from the Passport Index CSV (fetched from GitHub raw, cached in memory)
- `src/lib/visa-links.ts`: hand-verified official visa pages by destination + own-government travel advice by passport
- `src/lib/trip.ts`: `Trip` and `Place` types · `src/lib/countries.ts`: country list via `Intl.DisplayNames`

## Data sources

- Open-Meteo geocoding + forecast: free, no key.
- Passport Index dataset (github.com/ilyankou/passport-index-dataset): community data, can lag. UI says to confirm with official links.
- REST Countries v3 was **retired**: don't reintroduce it. Flags come from the country code.

## Gotchas

- Search has two modes: "Describe your trip" (free text; places still work) and "I know where I'm going" (place only, `forcePlace`).
- Reading free text (`readQuery` in `destinations.ts`): big keyword list per vibe + phrases, filler words ignored, simple stemming. Text is a description when most meaningful words are vibe words, or it has 3+ meaningful words and any vibe word. Short vibe-like text ("Palm Beach") is a place only on an exact geocoder name match. **Never dead-end:** if nothing matches, show popular in-season ideas. `SCENERY` adds landscape words per place to fine-tune ranking.
- Place lookup retries: as typed → meaningful words only → part before a comma → without trailing "city"/"town" (the geocoder lists "Québec", not "Quebec City").
- Destination matching ignores accents (Reykjavik = Reykjavík) and also checks `q` (geocoding name).
- Saved state is only written after hydration (`hydrated` flag); don't remove it or the saved trip gets wiped on load.
- Only add visa links to `visa-links.ts` after checking the URL loads. Unknown countries get an honest "find the embassy" search.
- Google Flights may ignore the traveler count from `q`.

## Deploying

Vercel project `planora` (Hobby, team "RACD") is connected to GitHub: every push to `main` redeploys automatically. No environment variables.
Git commits use a placeholder identity set for this repo only ("Planora Dev <dev@example.com>").
