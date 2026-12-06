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

  return (
    <div className="bg-card overflow-hidden rounded-xl border">
      {/* Now */}
      <div className="flex flex-wrap items-center justify-between gap-6 p-6">
        <div className="flex items-center gap-4">
          <now.Icon className="size-14 stroke-[1.25]" />
          <div>
            <div className="text-5xl font-semibold tracking-tight">{Math.round(c.temperature_2m)}°</div>
            <div className="text-muted-foreground text-sm">{now.label} right now</div>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-6 text-sm">
          <Stat icon={<Thermometer />} label="Feels like" value={`${Math.round(c.apparent_temperature)}°`} />
          <Stat icon={<Droplets />} label="Humidity" value={`${c.relative_humidity_2m}%`} />
          <Stat icon={<Wind />} label="Wind" value={`${Math.round(c.wind_speed_10m)} km/h`} />
        </dl>
      </div>

      {/* Days */}
      <div className="bg-muted/30 border-t p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-medium">{inTrip ? "During your trip" : "Next 7 days"}</h3>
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
              <li key={day} className="grid grid-cols-[4.5rem_1.5rem_3.5rem_1fr] items-center gap-3 py-2.5 text-sm sm:grid-cols-[6rem_1.5rem_7rem_1fr]">
                <span className="font-medium">
                  {i === 0 ? "Today" : new Date(`${day}T12:00`).toLocaleDateString("en", { weekday: "short", day: "numeric" })}
                </span>
                <Icon className="size-5 stroke-[1.5]" aria-label={label} />
                <span className={`flex items-center gap-1 text-xs ${rain >= 40 ? "text-sky-600 dark:text-sky-400" : "text-muted-foreground"}`}>
                  <Umbrella className="size-3.5" />
                  {rain}%<span className="hidden sm:inline"> rain</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-muted-foreground w-8 text-right tabular-nums">{Math.round(min)}°</span>
                  <span className="bg-muted relative h-1.5 flex-1 rounded-full">
                    <span
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 to-amber-400"
                      style={{ left: `${((min - lo) / span) * 100}%`, right: `${((hi - max) / span) * 100}%` }}
                    />
                  </span>
                  <span className="w-8 tabular-nums">{Math.round(max)}°</span>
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
      <dt className="text-muted-foreground flex items-center gap-1 text-xs [&_svg]:size-3.5">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}
