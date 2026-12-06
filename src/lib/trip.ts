export type Trip = {
  origin: string;
  depart: string;
  ret: string;
  travelers: number;
  passport: string; // ISO 3166 alpha-2, e.g. "GB"
  oneWay: boolean;
};

export type Place = {
  id: number;
  name: string;
  country: string;
  country_code: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  population?: number;
};

export const EMPTY_TRIP: Trip = { origin: "", depart: "", ret: "", travelers: 1, passport: "", oneWay: false };
