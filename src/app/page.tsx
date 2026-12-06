import { Plane } from "lucide-react";
import { TravelBuddy } from "@/components/travel-buddy";

export default function Home() {
  return (
    <div className="min-h-dvh">
      <header className="bg-background sticky top-0 z-20 border-b">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4 sm:h-16 sm:px-6">
          <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
            <Plane className="size-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Travel Buddy</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
        <div className="mb-6 sm:mb-10">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">Where are you headed?</h1>
          <p className="text-muted-foreground mt-2">
            Type a place, or describe the kind of trip you’re dreaming of.
          </p>
        </div>
        <TravelBuddy />
      </main>

      <footer className="text-muted-foreground mx-auto max-w-3xl px-4 pb-10 text-xs sm:px-6">
        Weather by Open-Meteo
      </footer>
    </div>
  );
}
