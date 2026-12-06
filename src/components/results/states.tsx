import { AlertCircle, ExternalLink, MapPin, ShieldCheck, Sparkles, Wallet } from "lucide-react";

const EXAMPLES = [
  { q: "Tokyo", kind: "A place", hint: "Go straight to flights, stays, weather and visa info", Icon: MapPin },
  { q: "Beach and chill", kind: "A vibe", hint: "Get 8 destination ideas with reasons", Icon: Sparkles },
  { q: "Cheap city break", kind: "A budget", hint: "Find affordable cities that are great right now", Icon: Wallet },
];

export function IdleState({ onTry }: { onTry: (q: string) => void }) {
  return (
    <section className="space-y-3">
      <p className="text-muted-foreground text-sm">Not sure where to start? Try one of these:</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {EXAMPLES.map(({ q, kind, hint, Icon }) => (
          <button
            key={q}
            onClick={() => onTry(q)}
            className="bg-card hover:border-foreground/30 flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors"
          >
            <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <Icon className="size-3.5" /> {kind}
            </span>
            <span className="font-medium">“{q}”</span>
            <span className="text-muted-foreground text-xs leading-relaxed">{hint}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <p>{message}</p>
    </div>
  );
}

function Bone({ className = "" }: { className?: string }) {
  return <div className={`bg-muted animate-pulse rounded-md ${className}`} />;
}

export function ResultsSkeleton({ label }: { label: string }) {
  return (
    <section aria-busy="true" aria-live="polite" className="space-y-6">
      <p className="text-muted-foreground text-sm">{label}</p>
      <div className="space-y-4 rounded-xl border p-6">
        <Bone className="h-3 w-24" />
        <Bone className="h-7 w-48" />
        <div className="flex gap-2">
          <Bone className="h-6 w-24" />
          <Bone className="h-6 w-28" />
        </div>
      </div>
      <div className="space-y-3 rounded-xl border p-6">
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
    <aside className="bg-muted/40 text-muted-foreground space-y-3 rounded-xl p-5 text-sm">
      <h2 className="text-foreground flex items-center gap-2 font-medium">
        <ShieldCheck className="size-4" /> How this works
      </h2>
      <ul className="space-y-2 leading-relaxed">
        <li className="flex gap-2">
          <ExternalLink className="mt-1 size-3.5 shrink-0" />
          <span>
            Flight and stay buttons open the <span className="text-foreground">real sites</span> (Google Flights, Booking.com, Airbnb) in a
            new tab with your search filled in. You compare, book and pay there. Travel Buddy never sees your payment details.
          </span>
        </li>
        <li className="flex gap-2">
          <ExternalLink className="mt-1 size-3.5 shrink-0" />
          <span>
            Weather comes live from Open-Meteo. Visa info comes from an open community dataset, so always double-check the official links.
          </span>
        </li>
        <li className="flex gap-2">
          <ExternalLink className="mt-1 size-3.5 shrink-0" />
          <span>It’s free: no accounts, no paid APIs, no tracking. Your trip and packing list are saved only in this browser.</span>
        </li>
      </ul>
    </aside>
  );
}
