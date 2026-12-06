import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import type { Place, Trip } from "./trip";

export type Weather = {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    uv_index_max: (number | null)[];
  };
};

/** Open-Meteo: free, no API key. 16 days so trip dates up to ~2 weeks out are covered. */
export async function getWeather(p: Place): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(p.latitude),
    longitude: String(p.longitude),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max",
    forecast_days: "16",
    timezone: "auto",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error("weather failed");
  return res.json();
}

export function describeWeather(code: number, isDay = true): { label: string; Icon: LucideIcon } {
  if (code === 0) return { label: "Clear", Icon: isDay ? Sun : Moon };
  if (code <= 2) return { label: "Partly cloudy", Icon: isDay ? CloudSun : CloudMoon };
  if (code === 3) return { label: "Cloudy", Icon: Cloud };
  if (code <= 48) return { label: "Fog", Icon: CloudFog };
  if (code <= 57) return { label: "Drizzle", Icon: CloudDrizzle };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: "Rain", Icon: CloudRain };
  if (code <= 77 || code === 85 || code === 86) return { label: "Snow", Icon: CloudSnow };
  return { label: "Thunderstorm", Icon: CloudLightning };
}

export const isSnow = (c: number) => (c >= 71 && c <= 77) || c === 85 || c === 86;

/** Days to show: the trip dates if they fall in the 16-day window, else the next 7 days. */
export function forecastDays(w: Weather, trip: Trip): { idx: number[]; inTrip: boolean } {
  const days = w.daily.time;
  if (trip.depart) {
    const end = trip.oneWay || !trip.ret ? trip.depart : trip.ret;
    const idx = days.map((d, i) => (d >= trip.depart && d <= end ? i : -1)).filter((i) => i >= 0);
    if (idx.length) return { idx, inTrip: true };
  }
  return { idx: days.slice(0, 7).map((_, i) => i), inTrip: false };
}

export type WeatherStats = { max: number; min: number; rain: number; snow: boolean; uv: number };

export function weatherStats(w: Weather, idx: number[]): WeatherStats {
  const d = w.daily;
  return {
    max: Math.max(...idx.map((i) => d.temperature_2m_max[i])),
    min: Math.min(...idx.map((i) => d.temperature_2m_min[i])),
    rain: Math.max(...idx.map((i) => d.precipitation_probability_max[i] ?? 0)),
    snow: idx.some((i) => isSnow(d.weather_code[i])),
    uv: Math.max(...idx.map((i) => d.uv_index_max[i] ?? 0)),
  };
}
