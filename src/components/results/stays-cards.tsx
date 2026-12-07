import { BedDouble, Home, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { airbnbUrl, bookingUrl, roomsFor, stayDates } from "@/lib/links";
import type { Place, Trip } from "@/lib/trip";
import { LinkButton } from "./shared";

function nights(t: Trip) {
  const d = stayDates(t);
  if (!d) return null;
  return Math.round((new Date(d.checkout).getTime() - new Date(d.checkin).getTime()) / 86_400_000);
}

function fmt(iso: string) {
  return new Date(`${iso}T12:00`).toLocaleDateString("en", { month: "short", day: "numeric" });
}

export function StaysCards({ place, trip }: { place: Place; trip: Trip }) {
  const n = nights(trip);
  const when =
    n != null && n > 0
      ? `${fmt(trip.depart)} – ${fmt(trip.ret)} · ${n} night${n === 1 ? "" : "s"}`
      : trip.oneWay
        ? "One-way trip: pick your check-out date on the site"
        : "Add departure and return dates to see availability";
  const rooms = roomsFor(trip.travelers);
  const who = `${trip.travelers} guest${trip.travelers === 1 ? "" : "s"}`;

  return (
    <div className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="rounded-card shadow-poster border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2.5 text-lg">
            <span className="bg-cobalt text-moon flex size-8 items-center justify-center rounded-full">
              <BedDouble className="size-4" />
            </span>
            Hotels
          </CardTitle>
          <CardDescription>Hotels, hostels and guesthouses in {place.name}.</CardDescription>
        </CardHeader>
        <CardContent className="mt-auto space-y-4">
          <p className="text-muted-foreground text-sm">
            {when}
            <br />
            {who} · {rooms} room{rooms === 1 ? "" : "s"}
          </p>
          <LinkButton href={bookingUrl(place, trip)}>View hotels on Booking</LinkButton>
        </CardContent>
      </Card>
      <Card className="rounded-card shadow-poster border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2.5 text-lg">
            <span className="bg-sunset text-ink flex size-8 items-center justify-center rounded-full">
              <Home className="size-4" />
            </span>
            Homes & apartments
          </CardTitle>
          <CardDescription>Whole places and rooms in {place.name}.</CardDescription>
        </CardHeader>
        <CardContent className="mt-auto space-y-4">
          <p className="text-muted-foreground text-sm">
            {when}
            <br />
            {who}
          </p>
          <LinkButton href={airbnbUrl(place, trip)} variant="outline">
            View Airbnbs
          </LinkButton>
        </CardContent>
      </Card>
    </div>
    <div className="bg-moon border-gold text-ink/75 flex gap-3 rounded-r-xl border-l-4 p-4 text-sm">
      <Info className="text-sunset-deep mt-0.5 size-4 shrink-0" />
      <p>
        <span className="text-foreground font-medium">Comparing prices?</span> Both sites open with your dates and guests filled in. Use
        “Sort by price” and the price filter on each, and turn on Airbnb’s “Display total price” so cleaning and service fees are
        included. Booking.com prices sometimes exclude local taxes, so check the final total before you choose.
      </p>
    </div>
    </div>
  );
}
