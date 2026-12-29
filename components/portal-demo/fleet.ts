import { buildPath, headingOn, pointOn, UNITS_PER_MIN, type Path, type Point } from "../transit-demo/simulation";

// A simulated school morning with one broken-down bus. Every number shown comes
// from the map distances and seats below. All names are made up.

export const BREAKDOWN: Point = [280, 330];
export const SCHOOL: Point = [720, 415];
export const NOW = 7 * 60 + 18;
export const BELL = 7 * 60 + 40;
export const WAITING = 14;
/** Minutes to move the waiting students across */
const TRANSFER = 2;

export interface Vehicle {
  id: number;
  name: string;
  driver: string;
  students: number;
  seats: number;
  /** The planned way to school; the spare has none */
  route: Path | null;
  toBreakdown: Path;
}

export const vehicles: Vehicle[] = [
  {
    id: 7, name: "Bus 7", driver: "Huda", students: 32, seats: 40,
    route: buildPath([[280, 150], [280, 90], [600, 90], [600, 330], [720, 330], SCHOOL]),
    toBreakdown: buildPath([[280, 150], BREAKDOWN]),
  },
  {
    id: 9, name: "Bus 9", driver: "Imran", students: 12, seats: 30,
    route: buildPath([[440, 450], [440, 330], [720, 330], SCHOOL]),
    toBreakdown: buildPath([[440, 450], [280, 450], BREAKDOWN]),
  },
  {
    id: 21, name: "Spare bus", driver: "Maya", students: 0, seats: 40,
    route: null,
    toBreakdown: buildPath([[720, 570], [280, 570], BREAKDOWN]),
  },
];

export const onward = buildPath([BREAKDOWN, [720, 330], SCHOOL]);
const minutes = (path: Path) => path.length / UNITS_PER_MIN;

export function arrival(vehicle: Vehicle, covering: boolean) {
  if (covering) return NOW + minutes(vehicle.toBreakdown) + TRANSFER + minutes(onward);
  return vehicle.route ? NOW + minutes(vehicle.route) : null;
}

export const freeSeats = (v: Vehicle) => v.seats - v.students;
export const hasRoom = (v: Vehicle) => freeSeats(v) >= WAITING;

/** Position after `elapsed` minutes, and whether the waiting students are on board. */
export function vehicleAt(v: Vehicle, covering: boolean, elapsed: number) {
  const reach = minutes(v.toBreakdown);
  const loaded = covering && elapsed >= reach + TRANSFER;
  const path = !covering ? v.route ?? v.toBreakdown : loaded ? onward : v.toBreakdown;
  const time = !covering ? (v.route ? elapsed : 0) : loaded ? elapsed - reach - TRANSFER : elapsed;
  const distance = Math.min(path.length, time * UNITS_PER_MIN);
  return { at: pointOn(path, distance), heading: headingOn(path, distance), loaded };
}

export function clock(minute: number) {
  const total = Math.round(minute);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
