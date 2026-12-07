"use client";

import { useEffect, useState } from "react";
import { CalendarRange } from "lucide-react";
import { PLAN_EVENT, PLAN_KEY } from "@/lib/plan";

/** Header shortcut to My plan, with a count of saved bookings. */
export function PlanLink() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PLAN_KEY) ?? "[]");
      if (Array.isArray(saved)) setCount(saved.length);
    } catch {}
    const onChange = (e: Event) => setCount((e as CustomEvent<number>).detail);
    window.addEventListener(PLAN_EVENT, onChange);
    return () => window.removeEventListener(PLAN_EVENT, onChange);
  }, []);

  return (
    <a
      href="#my-plan"
      onClick={(e) => {
        const el = document.getElementById("my-plan");
        if (!el) return;
        e.preventDefault();
        el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      }}
      className="text-moon hover:bg-moon/10 focus-visible:outline-moon flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2"
    >
      <CalendarRange className="size-4" />
      My plan
      {count > 0 && <span className="bg-sunset text-ink rounded-full px-2 py-0.5 text-xs font-bold tabular-nums">{count}</span>}
    </a>
  );
}
