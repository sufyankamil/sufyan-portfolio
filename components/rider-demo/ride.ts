import { buildPath, headingOn, pointOn, UNITS_PER_MIN, type Point } from "../transit-demo/simulation";

// A simulated trip to a medical appointment. The whole trip follows from the
// booking and the minutes since the driver set off. All places are made up.

export const HOME: Point = [120, 390];

export const places = [
  { id: "dialysis", name: "Dialysis centre", at: [600, 150] as Point, via: [[120, 210], [600, 210]] as Point[] },
  { id: "physio", name: "Physio clinic", at: [280, 30] as Point, via: [[120, 90], [280, 90]] as Point[] },
  { id: "hospital", name: "City hospital", at: [720, 390] as Point, via: [[120, 330], [720, 330]] as Point[] },
];
export type Place = (typeof places)[number];

export const appointments = [9 * 60 + 30, 11 * 60, 14 * 60 + 15];

export interface Booking {
  place: Place;
  appointment: number;
  wheelchair: boolean;
}

/** Minutes the plan leaves spare before the appointment */
const SPARE = 8;
export const EXTRA_STEP = 5;
export const MAX_EXTRA = 10;

const toHome = buildPath([[440, 570], [440, 450], [120, 450], HOME]);
const rides = Object.fromEntries(places.map((p) => [p.id, buildPath([HOME, ...p.via, p.at])]));
export const rideTo = (place: Place) => rides[place.id];

/** When everything happens, in minutes of the day. `extra` is time the rider asked for at the door. */
export function plan({ place, appointment, wheelchair }: Booking, extra = 0) {
  const boarding = wheelchair ? 4 : 2;
  const drive = rideTo(place).length / UNITS_PER_MIN;
  const pickup = appointment - SPARE - drive - boarding;
  return {
    start: pickup - toHome.length / UNITS_PER_MIN,
    pickup,
    leave: pickup + boarding + extra,
    arrive: pickup + boarding + extra + drive,
  };
}
export type Plan = ReturnType<typeof plan>;

/** Where the car is at a time of day. */
export function carAt(place: Place, times: Plan, now: number) {
  const riding = now >= times.leave;
  const path = riding ? rideTo(place) : toHome;
  const distance = Math.min(path.length, Math.max(0, now - (riding ? times.leave : times.start)) * UNITS_PER_MIN);
  return { path, distance, riding, at: pointOn(path, distance), heading: headingOn(path, distance) };
}

export function clock(minutes: number) {
  const total = Math.round(minutes);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
