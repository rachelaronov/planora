import { ExternalLink, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Stepper({ value, onChange, min = 1, max = 20, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      <Button type="button" variant="outline" size="icon" className="size-8" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}>
        <Minus />
      </Button>
      <span className="w-8 text-center text-sm font-medium tabular-nums">{value}</span>
      <Button type="button" variant="outline" size="icon" className="size-8" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`}>
        <Plus />
      </Button>
    </div>
  );
}

export function LinkButton({ href, children, variant = "default" }: { href: string; children: React.ReactNode; variant?: "default" | "outline" }) {
  return (
    <Button
      asChild
      size="lg"
      variant={variant}
      className={`w-full font-semibold motion-safe:active:translate-y-px ${
        variant === "outline"
          ? "border-cobalt text-cobalt hover:bg-cobalt hover:text-moon border-2 bg-transparent"
          : "bg-sunset text-ink hover:bg-sunset-deep"
      }`}
    >
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <ExternalLink />
      </a>
    </Button>
  );
}

export function SectionTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="font-display text-cobalt flex items-center gap-3 text-2xl tracking-wide uppercase sm:text-3xl">
      <span className="bg-sunset text-ink font-body flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold">{n}</span>
      {children}
    </h2>
  );
}

export function Label({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-muted-foreground text-xs font-medium">
      {children}
    </label>
  );
}
