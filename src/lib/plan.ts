"use client";

import { useEffect, useState } from "react";

// "My plan": flights and stays the traveler has booked elsewhere, typed in by hand.
// Saved only in this browser (separate key from the search state, so neither can wipe the other).

export const PLAN_KEY = "planora-plan";
export const PLAN_EVENT = "planora-plan-change";

export type PlanFlight = {
  id: string;
  kind: "flight";
  from: string;
  to: string;
  date: string; // yyyy-mm-dd
  time: string; // hh:mm, optional
  airline: string;
  number: string; // flight number, e.g. TP 1234
  confirmation: string;
  notes: string;
};

export type PlanStay = {
  id: string;
  kind: "stay";
  name: string;
  city: string;
  address: string;
  checkin: string; // yyyy-mm-dd
  checkout: string;
  confirmation: string;
  notes: string;
};

export type PlanItem = PlanFlight | PlanStay;

export const EMPTY_FLIGHT: Omit<PlanFlight, "id"> = {
  kind: "flight", from: "", to: "", date: "", time: "", airline: "", number: "", confirmation: "", notes: "",
};
export const EMPTY_STAY: Omit<PlanStay, "id"> = {
  kind: "stay", name: "", city: "", address: "", checkin: "", checkout: "", confirmation: "", notes: "",
};

/** Date used to put an item on the timeline. */
export const itemDate = (i: PlanItem) => (i.kind === "flight" ? i.date : i.checkin);

export function sortPlan(items: PlanItem[]) {
  return [...items].sort((a, b) => {
    const da = itemDate(a) || "9999";
    const db = itemDate(b) || "9999";
    if (da !== db) return da < db ? -1 : 1;
    // Same day: flights first (you land, then check in), then by time.
    if (a.kind !== b.kind) return a.kind === "flight" ? -1 : 1;
    return a.kind === "flight" && b.kind === "flight" ? a.time.localeCompare(b.time) : 0;
  });
}

export function usePlan() {
  const [plan, setPlan] = useState<PlanItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PLAN_KEY) ?? "[]");
      if (Array.isArray(saved)) setPlan(saved);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    // Only write after restoring, so a fresh render never wipes a saved plan.
    if (!hydrated) return;
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: plan.length }));
  }, [hydrated, plan]);

  return { plan, setPlan, hydrated };
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
