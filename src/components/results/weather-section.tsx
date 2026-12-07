import { Droplets, Thermometer, Umbrella, Wind } from "lucide-react";
import { describeWeather, forecastDays, weatherStats, type Weather } from "@/lib/weather";
import type { Trip } from "@/lib/trip";

export function WeatherSection({ weather, trip }: { weather: Weather; trip: Trip }) {
  const c = weather.current;
  const { idx, inTrip } = forecastDays(weather, trip);
  const now = describeWeather(c.weather_code, c.is_day === 1);
  const stats = weatherStats(weather, idx);
  // Shared scale so the temperature bars line up across days.
  const lo = Math.min(...idx.map((i) => weather.daily.temperature_2m_min[i]));
  const hi = Math.max(...idx.map((i) => weather.daily.temperature_2m_max[i]));
  const span = Math.max(1, hi - lo);
  const day = c.is_day === 1;

  return (
    <div className="rounded-card shadow-poster overflow-hidden bg-white">
      {/* Now: a little poster sky (turquoise by day, cobalt at night) */}
      <div
        className={`grain relative flex flex-wrap items-center justify-between gap-6 overflow-hidden p-6 sm:p-8 ${
          day ? "bg-sea text-ink" : "bg-cobalt-deep text-moon"
        }`}
      >
        <span
          aria-hidden
          className={`absolute -top-12 -left-12 size-36 rounded-full sm:size-40 ${day ? "bg-sunset" : "bg-moon"} opacity-90`}
        />
        <div className="relative z-10 flex items-center gap-4">
          <now.Icon className="size-14 stroke-[1.25]" />
          <div>
            <div className="font-display text-6xl leading-none">{Math.round(c.temperature_2m)}°</div>
            <div className="mt-1 text-sm opacity-80">{now.label} right now</div>
          </div>
        </div>
        <dl className="relative z-10 grid grid-cols-3 gap-6 text-sm">
          <Stat icon={<Thermometer />} label="Feels like" value={`${Math.round(c.apparent_temperature)}°`} />
          <Stat icon={<Droplets />} label="Humidity" value={`${c.relative_humidity_2m}%`} />
          <Stat icon={<Wind />} label="Wind" value={`${Math.round(c.wind_speed_10m)} km/h`} />
        </dl>
      </div>

      {/* Days */}
      <div className="p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-cobalt text-sm font-semibold">{inTrip ? "During your trip" : "Next 7 days"}</h3>
          <p className="text-muted-foreground text-xs">
            {Math.round(stats.min)}° to {Math.round(stats.max)}°C · up to {stats.rain}% chance of rain
          </p>
        </div>
        {trip.depart && !inTrip && (
          <p className="text-muted-foreground -mt-2 mb-4 text-xs">Your dates are more than 16 days away, so this is this week’s forecast.</p>
        )}
        <ul className="divide-y">
          {idx.map((i) => {
            const day = weather.daily.time[i];
            const { Icon, label } = describeWeather(weather.daily.weather_code[i]);
            const min = weather.daily.temperature_2m_min[i];
            const max = weather.daily.temperature_2m_max[i];
            const rain = weather.daily.precipitation_probability_max[i] ?? 0;
            return (
              <li key={day} className="grid grid-cols-[3.6rem_1.25rem_2.9rem_1fr] items-center gap-2 py-2.5 sm:gap-3 text-sm sm:grid-cols-[6rem_1.5rem_7rem_1fr]">
                <span className="font-medium">
                  {i === 0 ? "Today" : new Date(`${day}T12:00`).toLocaleDateString("en", { weekday: "short", day: "numeric" })}
                </span>
                <Icon className="size-5 stroke-[1.5]" aria-label={label} />
                <span className={`flex items-center gap-1 text-xs ${rain >= 40 ? "text-cobalt font-semibold" : "text-muted-foreground"}`}>
                  <Umbrella className="size-3.5" />
                  {rain}%<span className="hidden sm:inline"> rain</span>
                </span>
                <span className="flex items-center gap-2 sm:gap-3">
                  <span className="text-muted-foreground w-7 sm:w-8 text-right tabular-nums">{Math.round(min)}°</span>
                  <span className="bg-sand relative h-2 flex-1 rounded-full">
                    <span
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sea to-sunset"
                      style={{ left: `${((min - lo) / span) * 100}%`, right: `${((hi - max) / span) * 100}%` }}
                    />
                  </span>
                  <span className="w-7 tabular-nums sm:w-8">{Math.round(max)}°</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-xs opacity-75 [&_svg]:size-3.5">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 text-base font-semibold">{value}</dd>
    </div>
  );
}
