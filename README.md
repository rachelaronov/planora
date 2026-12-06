# Travel Buddy

A free, single-page travel companion. Type a place ("Tokyo") or a vibe ("beach and chill") and get:

- **Destination ideas** for vibes: best matches first, with cost level and best time to visit
- **Flights**: smart Google Flights links (your dates, cheapest days in a month, next weekend, nonstop, business)
- **Stays**: Booking.com and Airbnb searches side by side, pre-filled with dates and guests
- **Weather**: current conditions and forecast from Open-Meteo
- **Packing list**: grouped by category, based on forecast, trip type and length
- **Visa**: status by passport from an open dataset, plus links to official government sources

No accounts, no API keys, no paid services. Trips and packing lists are saved in the browser (localStorage).

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4 and shadcn/ui.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel (free)

No environment variables are needed.

**Option A: from GitHub**

1. Push this folder to a GitHub repository.
2. Go to https://vercel.com/new, sign in with GitHub and import the repository.
3. Keep the defaults (Framework: Next.js) and click **Deploy**.

**Option B: from your terminal**

```bash
npx vercel
```

Follow the prompts, then run `npx vercel --prod` to publish.

## Data sources (all free)

| Feature | Source |
| --- | --- |
| City search and weather | [Open-Meteo](https://open-meteo.com) (no key) |
| Visa status | [Passport Index dataset](https://github.com/ilyankou/passport-index-dataset) (MIT) |
| Flights, hotels, homes | Deep links to Google Flights, Booking.com and Airbnb |

## Project structure

```
src/app/                    page, layout, global styles, icon
src/components/travel-buddy.tsx   search + page state
src/components/results/     flights, stays, weather, packing, visa, ideas, empty/loading states
src/components/ui/          shadcn/ui components
src/lib/                    destinations, link builders, weather, packing, visa logic
```
