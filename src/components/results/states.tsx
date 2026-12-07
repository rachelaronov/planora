import { AlertCircle, ExternalLink, MapPin, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { IdeaBand, type Scene } from "@/components/brand/idea-band";

const EXAMPLES = [
  { q: "Tokyo", kind: "A place", hint: "Go straight to flights, stays, weather and visa info", Icon: MapPin, scene: "town" as Scene },
  { q: "Beach and chill", kind: "A vibe", hint: "Get 8 destination ideas with reasons", Icon: Sparkles, scene: "sea" as Scene },
  { q: "Cheap city break", kind: "A budget", hint: "Find affordable cities that are great right now", Icon: Wallet, scene: "mountain" as Scene },
];

export function IdleState({ onTry }: { onTry: (q: string) => void }) {
  return (
    <section className="space-y-3">
      <p className="text-muted-foreground text-sm">Not sure where to start? Try one of these:</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {EXAMPLES.map(({ q, kind, hint, Icon, scene }) => (
          <button
            key={q}
            onClick={() => onTry(q)}
            className="rounded-card shadow-poster hover:shadow-lift group flex flex-col overflow-hidden bg-white text-left transition-all motion-safe:hover:-translate-y-1"
          >
            <IdeaBand scene={scene} className="block h-14 w-full" />
            <span className="flex flex-col gap-1.5 p-4">
              <span className="text-cobalt flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
                <Icon className="size-3.5" /> {kind}
              </span>
              <span className="font-display text-ink text-lg leading-tight uppercase">“{q}”</span>
              <span className="text-muted-foreground text-xs leading-relaxed">{hint}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div role="alert" className="bg-moon border-gold flex items-start gap-2 rounded-r-xl border-l-4 p-3 text-sm">
      <AlertCircle className="text-sunset-deep mt-0.5 size-4 shrink-0" />
      <p>{message}</p>
    </div>
  );
}

function Bone({ className = "" }: { className?: string }) {
  return <div className={`bg-sand animate-pulse rounded-md motion-reduce:animate-none ${className}`} />;
}

export function ResultsSkeleton({ label }: { label: string }) {
  return (
    <section aria-busy="true" aria-live="polite" className="space-y-6">
      <p className="text-muted-foreground text-sm">{label}</p>
      <div className="rounded-card shadow-poster space-y-4 bg-white p-6">
        <Bone className="h-3 w-24" />
        <Bone className="h-7 w-48" />
        <div className="flex gap-2">
          <Bone className="h-6 w-24" />
          <Bone className="h-6 w-28" />
        </div>
      </div>
      <div className="rounded-card shadow-poster space-y-3 bg-white p-6">
        <Bone className="h-5 w-40" />
        <Bone className="h-9 w-full" />
        <Bone className="h-10 w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Bone className="h-40 rounded-xl" />
        <Bone className="h-40 rounded-xl" />
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <aside className="rounded-card border-cobalt/15 text-ink/75 space-y-3 border-2 border-dashed p-5 text-sm sm:p-6">
      <h2 className="font-display text-cobalt flex items-center gap-2 text-lg uppercase">
        <ShieldCheck className="size-5" /> How this works
      </h2>
      <ul className="space-y-2 leading-relaxed">
        <li className="flex gap-2">
          <ExternalLink className="text-sunset-deep mt-1 size-3.5 shrink-0" />
          <span>
            Flight and stay buttons open the <span className="text-ink font-medium">real sites</span> (Google Flights, Booking.com, Airbnb) in a
            new tab with your search filled in. You compare, book and pay there. Planora never sees your payment details.
          </span>
        </li>
        <li className="flex gap-2">
          <ExternalLink className="text-sunset-deep mt-1 size-3.5 shrink-0" />
          <span>
            Weather comes live from Open-Meteo. Visa info comes from an open community dataset, so always double-check the official links.
          </span>
        </li>
        <li className="flex gap-2">
          <ExternalLink className="text-sunset-deep mt-1 size-3.5 shrink-0" />
          <span>It’s free: no accounts, no paid APIs, no tracking. Your trip and packing list are saved only in this browser.</span>
        </li>
      </ul>
    </aside>
  );
}
