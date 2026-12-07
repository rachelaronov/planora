"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Plus, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { CATEGORIES, type PackingItem } from "@/lib/packing";

export function PackingCard({
  items,
  setItems,
  onRefresh,
  context,
}: {
  items: PackingItem[];
  setItems: (fn: (prev: PackingItem[]) => PackingItem[]) => void;
  onRefresh: () => void;
  context: string;
}) {
  const [newItem, setNewItem] = useState("");
  const packed = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((packed / items.length) * 100) : 0;
  // Categories fold open/closed. On phones start with only the first one open so the list is easy to scan.
  const [closed, setClosed] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) {
      const present = CATEGORIES.filter((c) => items.some((i) => i.category === c));
      setClosed(new Set(present.slice(1)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toggle = (cat: string) =>
    setClosed((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });

  function add(e: React.FormEvent) {
    e.preventDefault();
    const label = newItem.trim();
    if (!label) return;
    setItems((prev) => [...prev, { id: `custom:${label}:${Date.now()}`, label, done: false, category: "Your items", custom: true }]);
    setNewItem("");
  }

  return (
    <Card className="rounded-card shadow-poster border-0">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <CardTitle className="text-lg">Packing list</CardTitle>
            <CardDescription>{context}</CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="hover:bg-sand" onClick={onRefresh} title="Rebuild suggestions from the latest dates and forecast">
            <RefreshCw /> Refresh
          </Button>
        </div>
        <div className="flex items-center gap-3">
          {/* progress path with a tiny traveler walking along it */}
          <div className="relative flex-1 pt-5">
            <div className="bg-sand h-2 overflow-hidden rounded-full">
              <div className="bg-sunset h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            <svg
              aria-hidden
              viewBox="-6 -23 12 24"
              className="absolute top-0 h-5 w-2.5 -translate-x-1/2 transition-[left] duration-500"
              style={{ left: `${pct}%` }}
            >
              <path fill="#16181f" d="M-4.4 0 L-1.4 -9.4 L2 -9.4 L4.2 0 L2.2 0 L0.4 -5.2 L-2.4 0Z" />
              <path fill="#e8392b" d="M-4.6 -18 C-5.6 -18 -6 -16 -5.6 -13 L-5.2 -10.6 L-2 -10.6Z" />
              <path fill="#f06c8f" d="M-2.4 -9.2 L-3 -16.6 C-2.8 -18.6 1.6 -18.8 2.2 -16.8 L2.4 -9.2Z" />
              <circle fill="#16181f" cx="0" cy="-20.6" r="2.5" />
            </svg>
          </div>
          <span className="text-muted-foreground text-xs tabular-nums">
            {packed}/{items.length} packed
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 sm:gap-y-6">
          {CATEGORIES.map((cat) => {
            const list = items.filter((i) => i.category === cat);
            if (!list.length) return null;
            const done = list.filter((i) => i.done).length;
            const open = !closed.has(cat);
            return (
              <section key={cat} className="border-sand border-b pb-2 sm:border-0 sm:pb-0">
                <h4>
                  <button
                    type="button"
                    onClick={() => toggle(cat)}
                    aria-expanded={open}
                    className="text-cobalt flex w-full items-center justify-between gap-2 py-1.5 text-xs font-semibold tracking-wide uppercase"
                  >
                    {cat}
                    <span className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                          done === list.length ? "bg-valley text-ink" : "bg-sand text-ink/70"
                        }`}
                      >
                        {done}/{list.length}
                      </span>
                      <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
                    </span>
                  </button>
                </h4>
                <ul hidden={!open}>
                  {list.map((item) => (
                    <li key={item.id} className="group hover:bg-sand/60 -mx-2 flex items-center gap-3 rounded-md px-2 py-1.5">
                      <Checkbox
                        id={item.id}
                        className="data-[state=checked]:bg-cobalt data-[state=checked]:border-cobalt"
                        checked={item.done}
                        onCheckedChange={(v) => setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, done: v === true } : i)))}
                      />
                      <label htmlFor={item.id} className="flex-1 cursor-pointer text-sm">
                        <span className={item.done ? "text-muted-foreground line-through" : ""}>{item.label}</span>
                        {item.why && <span className="text-muted-foreground ml-1.5 text-xs">· {item.why}</span>}
                      </label>
                      <button
                        onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
                        className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                        aria-label={`Remove ${item.label}`}
                      >
                        <X className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <form onSubmit={add} className="flex gap-2">
          <label htmlFor="new-item" className="sr-only">
            New packing item
          </label>
          <Input id="new-item" value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Add your own, e.g. Camera" />
          <Button type="submit" variant="outline" className="border-cobalt text-cobalt hover:bg-cobalt hover:text-moon">
            <Plus /> Add item
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
