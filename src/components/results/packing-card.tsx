"use client";

import { useState } from "react";
import { Plus, RefreshCw, X } from "lucide-react";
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

  function add(e: React.FormEvent) {
    e.preventDefault();
    const label = newItem.trim();
    if (!label) return;
    setItems((prev) => [...prev, { id: `custom:${label}:${Date.now()}`, label, done: false, category: "Your items", custom: true }]);
    setNewItem("");
  }

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <CardTitle>Packing list</CardTitle>
            <CardDescription>{context}</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onRefresh} title="Rebuild suggestions from the latest dates and forecast">
            <RefreshCw /> Refresh
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
            <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-muted-foreground text-xs tabular-nums">
            {packed}/{items.length} packed
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {CATEGORIES.map((cat) => {
            const list = items.filter((i) => i.category === cat);
            if (!list.length) return null;
            return (
              <section key={cat}>
                <h4 className="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase">
                  {cat} <span className="font-normal">· {list.filter((i) => i.done).length}/{list.length}</span>
                </h4>
                <ul>
                  {list.map((item) => (
                    <li key={item.id} className="group hover:bg-accent -mx-2 flex items-center gap-3 rounded-md px-2 py-1.5">
                      <Checkbox
                        id={item.id}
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
          <Button type="submit" variant="outline">
            <Plus /> Add item
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
