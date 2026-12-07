import { Logo } from "@/components/brand/logo";
import { HeroScene } from "@/components/brand/hero-scene";
import { NightScene } from "@/components/brand/night-scene";
import { TravelBuddy } from "@/components/travel-buddy";
import { PlanLink } from "@/components/plan/plan-link";
import { ScrollTraveler } from "@/components/brand/scroll-traveler";

export default function Home() {
  return (
    <div className="min-h-dvh">
      <header className="bg-cobalt font-body sticky top-0 z-30 [--logo-letters:#f3e9c6] [--logo-people:#f6b73c]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <a href="/" aria-label="Planora home" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon">
            <Logo className="h-9 w-auto sm:h-11" />
          </a>
          <PlanLink />
        </div>
        <ScrollTraveler />
      </header>

      {/* Hero: sunset beach poster */}
      <section className="grain bg-cobalt text-moon font-body relative overflow-hidden">
        <HeroScene className="absolute inset-x-0 bottom-0 h-[clamp(260px,32vw,440px)] w-full" />
        <div className="relative z-10 mx-auto max-w-5xl px-4 pt-10 pb-[clamp(270px,33vw,460px)] sm:px-6 sm:pt-16">
          <p className="text-gold text-xs font-semibold tracking-[0.2em] uppercase sm:text-sm">
            Planning a trip made easy
          </p>
          <h1 className="font-display mt-3 max-w-[11ch] text-[2.6rem] leading-[0.95] uppercase sm:text-6xl lg:text-7xl">
            Where are you headed?
          </h1>
        </div>
      </section>

      <main className="relative z-20 mx-auto -mt-3 max-w-3xl px-4 pb-14 lg:-mt-20 sm:px-6">
        <TravelBuddy />
      </main>

      {/* Footer: campfire under the northern lights */}
      <footer className="grain bg-cobalt-deep text-moon font-body relative mt-6 overflow-hidden [--logo-letters:#f3e9c6] [--logo-people:#f6b73c]">
        <div className="relative z-10 mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 pt-12 sm:px-6">
          <div>
            <Logo className="h-9 w-auto" />
            <p className="text-moon/75 mt-2 text-sm">Free, no sign-up. Your trip is saved only in this browser.</p>
          </div>
          <p className="text-moon/60 text-xs">Weather by Open-Meteo</p>
        </div>
        <NightScene className="relative block h-[clamp(190px,22vw,300px)] w-full" />
      </footer>
    </div>
  );
}
