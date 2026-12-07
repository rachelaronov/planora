"use client";

import { useState } from "react";
import { BedDouble, Bus, Car, MapPin, Pencil, Plane, Ship, TrainFront, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  itemDate,
  itemEnd,
  sortPlan,
  type PlanCar,
  type PlanFlight,
  type PlanItem,
  type PlanKind,
  type PlanStay,
  type PlanTransport,
  type TransportMode,
} from "@/lib/plan";

export type PlanDraft = { item: PlanItem; isNew: boolean };

const day = (iso: string) =>
  new Date(`${iso}T12:00`).toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" });
const short = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString("en", { month: "short", day: "numeric" });
const nightsBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);

const MODE_ICON: Record<TransportMode, typeof TrainFront> = { train: TrainFront, bus: Bus, ferry: Ship, other: TrainFront };
const MODE_LABEL: Record<TransportMode, string> = { train: "Train", bus: "Bus", ferry: "Ferry", other: "Transfer" };

/** Icon, colours and words for each kind of booking. */
const KIND: Record<PlanKind, { Icon: typeof Plane; dot: string; noun: string; add: string }> = {
  flight: { Icon: Plane, dot: "bg-cobalt text-moon", noun: "flight", add: "Add flight" },
  stay: { Icon: BedDouble, dot: "bg-sunset text-ink", noun: "stay", add: "Add stay" },
  car: { Icon: Car, dot: "bg-valley text-ink", noun: "car rental", add: "Add car" },
  transport: { Icon: TrainFront, dot: "bg-sea text-ink", noun: "trip", add: "Add train / bus" },
};
const iconFor = (i: PlanItem) => (i.kind === "transport" ? MODE_ICON[i.mode] : KIND[i.kind].Icon);
const nounFor = (i: PlanItem) => (i.kind === "transport" ? MODE_LABEL[i.mode].toLowerCase() : KIND[i.kind].noun);

export function MyPlan({
  plan,
  setPlan,
  draft,
  setDraft,
  onAdd,
}: {
  plan: PlanItem[];
  setPlan: (fn: (prev: PlanItem[]) => PlanItem[]) => void;
  draft: PlanDraft | null;
  setDraft: (d: PlanDraft | null) => void;
  onAdd: (kind: PlanKind) => void;
}) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const sorted = sortPlan(plan);
  const dated = sorted.filter(itemDate);
  const range = dated.length
    ? `${short(itemDate(dated[0]))} – ${short(
        dated.reduce((last, i) => {
          const end = itemEnd(i);
          return end > last ? end : last;
        }, ""),
      )}`
    : "";

  function save(item: PlanItem) {
    setPlan((prev) => (prev.some((p) => p.id === item.id) ? prev.map((p) => (p.id === item.id ? item : p)) : [...prev, item]));
    setDraft(null);
  }

  return (
    <section id="my-plan" className="scroll-mt-24 space-y-4" aria-labelledby="my-plan-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="my-plan-title" className="font-display text-cobalt flex items-center gap-3 text-2xl tracking-wide uppercase sm:text-3xl">
            My plan
            {plan.length > 0 && (
              <span className="bg-sunset text-ink font-body rounded-full px-2.5 py-0.5 text-sm font-bold tracking-normal normal-case">
                {plan.length}
              </span>
            )}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {plan.length
              ? `${plan.length} booking${plan.length === 1 ? "" : "s"}${range ? ` · ${range}` : ""} · saved only in this browser`
              : "Booked a flight, stay, car or train? Keep the details here so your whole trip is in one place."}
          </p>
        </div>
        {!draft && (
          <div className="flex flex-wrap gap-2">
            {(Object.keys(KIND) as PlanKind[]).map((k) => {
              const { Icon, add } = KIND[k];
              return (
                <AddButton key={k} onClick={() => onAdd(k)} icon={<Icon />}>
                  {add}
                </AddButton>
              );
            })}
          </div>
        )}
      </div>

      {draft && <PlanForm draft={draft} onSave={save} onCancel={() => setDraft(null)} />}

      {plan.length === 0 && !draft && (
        <div className="rounded-card border-cobalt/20 text-muted-foreground border-2 border-dashed p-6 text-center text-sm">
          Nothing here yet. After you book, add the details with the buttons above: flight times, hotel address, car pick-up and
          confirmation codes, all in one place.
        </div>
      )}

      {sorted.length > 0 && (
        <ol className="border-cobalt/25 relative ml-4 space-y-4 border-l-2 border-dashed pl-6">
          {sorted.map((item, i) => {
            const date = itemDate(item);
            const showDate = date !== (i > 0 ? itemDate(sorted[i - 1]) : null);
            return (
              <li key={item.id} className="relative">
                <span
                  aria-hidden
                  className={`absolute top-1 -left-[2.55rem] flex size-8 items-center justify-center rounded-full ring-4 ring-[var(--color-sand)] ${KIND[item.kind].dot}`}
                >
                  {(() => {
                    const Icon = iconFor(item);
                    return <Icon className="size-4" />;
                  })()}
                </span>
                {showDate && (
                  <p className="text-cobalt mb-1.5 text-xs font-semibold tracking-wide uppercase">{date ? day(date) : "No date yet"}</p>
                )}
                <div className="rounded-card shadow-poster bg-white p-4 sm:p-5">
                  {item.kind === "flight" ? (
                    <FlightView f={item} />
                  ) : item.kind === "stay" ? (
                    <StayView s={item} />
                  ) : item.kind === "car" ? (
                    <CarView c={item} />
                  ) : (
                    <TransportView t={item} />
                  )}
                  {item.notes && <p className="text-muted-foreground mt-2 text-sm">{item.notes}</p>}
                  <div className="mt-3 flex items-center gap-4 text-xs">
                    {confirmId === item.id ? (
                      <>
                        <span className="text-ink font-medium">Remove this {nounFor(item)}?</span>
                        <button
                          onClick={() => {
                            setPlan((prev) => prev.filter((p) => p.id !== item.id));
                            setConfirmId(null);
                          }}
                          className="text-coral font-semibold hover:underline"
                        >
                          Yes, remove
                        </button>
                        <button onClick={() => setConfirmId(null)} className="text-muted-foreground hover:text-ink">
                          Keep it
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => setDraft({ item, isNew: false })}
                          className="text-muted-foreground hover:text-cobalt flex items-center gap-1"
                        >
                          <Pencil className="size-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => setConfirmId(item.id)}
                          className="text-muted-foreground hover:text-coral flex items-center gap-1"
                        >
                          <Trash2 className="size-3.5" /> Remove
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function AddButton({ onClick, icon, children }: { onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      className="border-cobalt text-cobalt hover:bg-cobalt hover:text-moon rounded-full border-2 bg-transparent font-semibold"
    >
      {icon}
      {children}
    </Button>
  );
}

function Ref({ code }: { code: string }) {
  return (
    <span className="bg-sand text-ink inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-xs">
      <span className="font-body text-muted-foreground">Ref</span> {code}
    </span>
  );
}

function FlightView({ f }: { f: PlanFlight }) {
  const meta = [f.airline, f.number, f.time && `departs ${f.time}`].filter(Boolean).join(" · ");
  return (
    <div className="space-y-1.5">
      <p className="text-ink text-base font-semibold">
        {f.from || "Somewhere"} <span className="text-sunset-deep">→</span> {f.to || "Somewhere"}
      </p>
      {meta && <p className="text-muted-foreground text-sm">{meta}</p>}
      {f.confirmation && <Ref code={f.confirmation} />}
    </div>
  );
}

function StayView({ s }: { s: PlanStay }) {
  const n = s.checkin && s.checkout ? nightsBetween(s.checkin, s.checkout) : 0;
  const when = s.checkin
    ? `${short(s.checkin)}${s.checkout ? ` → ${short(s.checkout)}` : ""}${n > 0 ? ` · ${n} night${n === 1 ? "" : "s"}` : ""}`
    : "";
  const where = [s.address, s.city].filter(Boolean).join(", ");
  return (
    <div className="space-y-1.5">
      <p className="text-ink text-base font-semibold">{s.name}</p>
      <p className="text-muted-foreground text-sm">{[s.city, when].filter(Boolean).join(" · ")}</p>
      {where && (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${where}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cobalt flex w-fit items-center gap-1 text-sm hover:underline"
        >
          <MapPin className="size-3.5 shrink-0" /> {s.address || "Open in Maps"}
        </a>
      )}
      {s.confirmation && <Ref code={s.confirmation} />}
    </div>
  );
}

const when = (date: string, time: string) => [date && short(date), time].filter(Boolean).join(", ");

function CarView({ c }: { c: PlanCar }) {
  const n = c.pickupDate && c.dropoffDate ? nightsBetween(c.pickupDate, c.dropoffDate) : 0;
  const pick = when(c.pickupDate, c.pickupTime);
  const drop = when(c.dropoffDate, c.dropoffTime);
  const route = [pick && `Pick up ${pick}`, drop && `drop off ${drop}`].filter(Boolean).join(" → ");
  const span = [route, n > 0 && `${n} day${n === 1 ? "" : "s"}`].filter(Boolean).join(" · ");
  return (
    <div className="space-y-1.5">
      <p className="text-ink text-base font-semibold">{c.company || "Rental car"}</p>
      {span && <p className="text-muted-foreground text-sm">{span}</p>}
      {c.pickupPlace && (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.company} ${c.pickupPlace}`.trim())}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cobalt flex w-fit items-center gap-1 text-sm hover:underline"
        >
          <MapPin className="size-3.5 shrink-0" /> {c.pickupPlace}
        </a>
      )}
      {c.confirmation && <Ref code={c.confirmation} />}
    </div>
  );
}

function TransportView({ t }: { t: PlanTransport }) {
  const meta = [MODE_LABEL[t.mode], t.operator, t.time && `departs ${t.time}`].filter(Boolean).join(" · ");
  return (
    <div className="space-y-1.5">
      <p className="text-ink text-base font-semibold">
        {t.from || "Somewhere"} <span className="text-sunset-deep">→</span> {t.to || "Somewhere"}
      </p>
      <p className="text-muted-foreground text-sm">{meta}</p>
      {t.confirmation && <Ref code={t.confirmation} />}
    </div>
  );
}

/* ---------- Add / edit form ---------- */

function PlanForm({ draft, onSave, onCancel }: { draft: PlanDraft; onSave: (i: PlanItem) => void; onCancel: () => void }) {
  const [item, setItem] = useState<PlanItem>(draft.item);
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<PlanFlight> | Partial<PlanStay> | Partial<PlanCar> | Partial<PlanTransport>) => setItem((i) => ({ ...i, ...patch }) as PlanItem);

  const missing =
    item.kind === "flight"
      ? !item.to.trim() ? "Add where you’re flying to." : ""
      : item.kind === "stay"
        ? !item.name.trim() ? "Add the name of the place you’re staying." : ""
        : item.kind === "car"
          ? !item.company.trim() && !item.pickupPlace.trim() ? "Add the rental company or where you pick the car up." : ""
          : !item.to.trim() ? "Add where you’re going." : "";
  const { dot } = KIND[item.kind];
  const noun = nounFor(item);
  const Icon = iconFor(item);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!missing) onSave(item);
      }}
      className="rounded-card shadow-lift space-y-4 bg-white p-5 sm:p-6"
    >
      <h3 className="text-ink flex items-center gap-2.5 text-lg font-semibold">
        <span className={`flex size-8 items-center justify-center rounded-full ${dot}`}>
          <Icon className="size-4" />
        </span>
        {draft.isNew ? `Add a ${noun}` : `Edit ${noun}`}
      </h3>

      {item.kind === "flight" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="From" id="pf-from">
            <Input id="pf-from" value={item.from} onChange={(e) => set({ from: e.target.value })} placeholder="e.g. London" />
          </F>
          <F label="To" id="pf-to" error={tried && missing ? missing : ""}>
            <Input id="pf-to" value={item.to} onChange={(e) => set({ to: e.target.value })} placeholder="e.g. Lisbon" aria-invalid={tried && !!missing} />
          </F>
          <F label="Date" id="pf-date">
            <Input id="pf-date" type="date" value={item.date} onChange={(e) => set({ date: e.target.value })} />
          </F>
          <F label="Departure time" id="pf-time">
            <Input id="pf-time" type="time" value={item.time} onChange={(e) => set({ time: e.target.value })} />
          </F>
          <F label="Airline" id="pf-airline">
            <Input id="pf-airline" value={item.airline} onChange={(e) => set({ airline: e.target.value })} placeholder="e.g. TAP Air Portugal" />
          </F>
          <F label="Flight number" id="pf-number">
            <Input id="pf-number" value={item.number} onChange={(e) => set({ number: e.target.value })} placeholder="e.g. TP 1351" />
          </F>
          <F label="Booking reference" id="pf-conf">
            <Input id="pf-conf" value={item.confirmation} onChange={(e) => set({ confirmation: e.target.value })} placeholder="e.g. X7K2QP" />
          </F>
          <F label="Notes" id="pf-notes">
            <Input id="pf-notes" value={item.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="e.g. Seat 14A, 1 checked bag" />
          </F>
        </div>
      ) : item.kind === "car" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Rental company" id="pc-company" error={tried && missing ? missing : ""}>
            <Input id="pc-company" value={item.company} onChange={(e) => set({ company: e.target.value })} placeholder="e.g. Europcar" aria-invalid={tried && !!missing} />
          </F>
          <F label="Pick-up place" id="pc-place">
            <Input id="pc-place" value={item.pickupPlace} onChange={(e) => set({ pickupPlace: e.target.value })} placeholder="e.g. Lisbon Airport" />
          </F>
          <F label="Pick-up date" id="pc-pdate">
            <Input
              id="pc-pdate"
              type="date"
              value={item.pickupDate}
              onChange={(e) => {
                const v = e.target.value;
                set({ pickupDate: v, ...(item.dropoffDate && item.dropoffDate < v ? { dropoffDate: "" } : {}) });
              }}
            />
          </F>
          <F label="Pick-up time" id="pc-ptime">
            <Input id="pc-ptime" type="time" value={item.pickupTime} onChange={(e) => set({ pickupTime: e.target.value })} />
          </F>
          <F label="Drop-off date" id="pc-ddate">
            <Input id="pc-ddate" type="date" min={item.pickupDate || undefined} value={item.dropoffDate} onChange={(e) => set({ dropoffDate: e.target.value })} />
          </F>
          <F label="Drop-off time" id="pc-dtime">
            <Input id="pc-dtime" type="time" value={item.dropoffTime} onChange={(e) => set({ dropoffTime: e.target.value })} />
          </F>
          <F label="Booking reference" id="pc-conf">
            <Input id="pc-conf" value={item.confirmation} onChange={(e) => set({ confirmation: e.target.value })} placeholder="e.g. 1029384756" />
          </F>
          <F label="Notes" id="pc-notes">
            <Input id="pc-notes" value={item.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="e.g. Compact, full-to-full fuel" />
          </F>
        </div>
      ) : item.kind === "transport" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Type" id="pt-mode" wide>
            <div id="pt-mode" role="radiogroup" aria-label="Type" className="flex flex-wrap gap-2">
              {(Object.keys(MODE_LABEL) as TransportMode[]).map((m) => {
                const MIcon = MODE_ICON[m];
                const on = item.mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set({ mode: m })}
                    className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-semibold transition-colors ${
                      on ? "bg-cobalt border-cobalt text-moon" : "border-cobalt/30 text-cobalt hover:border-cobalt"
                    }`}
                  >
                    <MIcon className="size-4" /> {MODE_LABEL[m]}
                  </button>
                );
              })}
            </div>
          </F>
          <F label="From" id="pt-from">
            <Input id="pt-from" value={item.from} onChange={(e) => set({ from: e.target.value })} placeholder="e.g. Lisbon" />
          </F>
          <F label="To" id="pt-to" error={tried && missing ? missing : ""}>
            <Input id="pt-to" value={item.to} onChange={(e) => set({ to: e.target.value })} placeholder="e.g. Porto" aria-invalid={tried && !!missing} />
          </F>
          <F label="Date" id="pt-date">
            <Input id="pt-date" type="date" value={item.date} onChange={(e) => set({ date: e.target.value })} />
          </F>
          <F label="Departure time" id="pt-time">
            <Input id="pt-time" type="time" value={item.time} onChange={(e) => set({ time: e.target.value })} />
          </F>
          <F label="Operator" id="pt-op">
            <Input id="pt-op" value={item.operator} onChange={(e) => set({ operator: e.target.value })} placeholder="e.g. CP, FlixBus" />
          </F>
          <F label="Booking reference" id="pt-conf">
            <Input id="pt-conf" value={item.confirmation} onChange={(e) => set({ confirmation: e.target.value })} placeholder="e.g. 8H2K9" />
          </F>
          <F label="Notes" id="pt-notes" wide>
            <Input id="pt-notes" value={item.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="e.g. Coach 4, seat 52" />
          </F>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Place name" id="ps-name" error={tried && missing ? missing : ""}>
            <Input id="ps-name" value={item.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Casa do Rio" aria-invalid={tried && !!missing} />
          </F>
          <F label="City" id="ps-city">
            <Input id="ps-city" value={item.city} onChange={(e) => set({ city: e.target.value })} placeholder="e.g. Lisbon" />
          </F>
          <F label="Check-in" id="ps-in">
            <Input
              id="ps-in"
              type="date"
              value={item.checkin}
              onChange={(e) => {
                const v = e.target.value;
                set({ checkin: v, ...(item.checkout && item.checkout < v ? { checkout: "" } : {}) });
              }}
            />
          </F>
          <F label="Check-out" id="ps-out">
            <Input id="ps-out" type="date" min={item.checkin || undefined} value={item.checkout} onChange={(e) => set({ checkout: e.target.value })} />
          </F>
          <F label="Address" id="ps-addr" wide>
            <Input id="ps-addr" value={item.address} onChange={(e) => set({ address: e.target.value })} placeholder="e.g. Rua da Prata 12" />
          </F>
          <F label="Booking reference" id="ps-conf">
            <Input id="ps-conf" value={item.confirmation} onChange={(e) => set({ confirmation: e.target.value })} placeholder="e.g. 4821 993 012" />
          </F>
          <F label="Notes" id="ps-notes">
            <Input id="ps-notes" value={item.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="e.g. Check-in after 3pm, code on door" />
          </F>
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="submit" className="bg-sunset text-ink hover:bg-sunset-deep font-semibold">
          {draft.isNew ? `Save ${noun}` : "Save changes"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} className="hover:bg-sand">
          Cancel
        </Button>
      </div>
    </form>
  );
}

function F({ label, id, error, wide, children }: { label: string; id: string; error?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={id} className="text-muted-foreground text-xs font-medium">
        {label}
      </label>
      {children}
      {error && <p className="text-coral text-xs font-medium">{error}</p>}
    </div>
  );
}
