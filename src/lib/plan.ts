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

export type PlanCar = {
  id: string;
  kind: "car";
  company: string;
  pickupPlace: string;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
  confirmation: string;
  notes: string;
};

export type TransportMode = "train" | "bus" | "ferry" | "other";

export type PlanTransport = {
  id: string;
  kind: "transport";
  mode: TransportMode;
  from: string;
  to: string;
  date: string;
  time: string;
  operator: string;
  confirmation: string;
  notes: string;
};

export type PlanItem = PlanFlight | PlanStay | PlanCar | PlanTransport;
export type PlanKind = PlanItem["kind"];

export const EMPTY_FLIGHT: Omit<PlanFlight, "id"> = {
  kind: "flight", from: "", to: "", date: "", time: "", airline: "", number: "", confirmation: "", notes: "",
};
export const EMPTY_STAY: Omit<PlanStay, "id"> = {
  kind: "stay", name: "", city: "", address: "", checkin: "", checkout: "", confirmation: "", notes: "",
};

export const EMPTY_CAR: Omit<PlanCar, "id"> = {
  kind: "car", company: "", pickupPlace: "", pickupDate: "", pickupTime: "", dropoffDate: "", dropoffTime: "", confirmation: "", notes: "",
};
export const EMPTY_TRANSPORT: Omit<PlanTransport, "id"> = {
  kind: "transport", mode: "train", from: "", to: "", date: "", time: "", operator: "", confirmation: "", notes: "",
};

/** Date used to put an item on the timeline. */
export const itemDate = (i: PlanItem) =>
  i.kind === "stay" ? i.checkin : i.kind === "car" ? i.pickupDate : i.date;

/** Last day an item covers (stays and cars span several days). */
export const itemEnd = (i: PlanItem) =>
  i.kind === "stay" ? i.checkout || i.checkin : i.kind === "car" ? i.dropoffDate || i.pickupDate : i.date;

const itemTime = (i: PlanItem) => (i.kind === "car" ? i.pickupTime : i.kind === "stay" ? "" : i.time);
const ORDER: Record<PlanKind, number> = { flight: 0, transport: 1, car: 2, stay: 3 };

export function sortPlan(items: PlanItem[]) {
  return [...items].sort((a, b) => {
    const da = itemDate(a) || "9999";
    const db = itemDate(b) || "9999";
    if (da !== db) return da < db ? -1 : 1;
    // Same day: by time if both have one, else flights → trains/buses → car → check in.
    const ta = itemTime(a), tb = itemTime(b);
    if (ta && tb && ta !== tb) return ta.localeCompare(tb);
    return ORDER[a.kind] - ORDER[b.kind];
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
