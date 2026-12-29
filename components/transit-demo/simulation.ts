// A simulated school run. Everything here is pure: the same state and the same
// elapsed minutes always give the same result. All names and places are made up.

export type Point = readonly [number, number];
export type RouteId = "main" | "detour";

export const MAP = { width: 800, top: -110, bottom: 650 };
export const ROADS = { x: [120, 280, 440, 600, 720], y: [-30, 90, 210, 330, 450, 570] };

const CORNER = 18;
export const UNITS_PER_MIN = 54;
const DWELL_MIN = 1;
const TRAFFIC_SPEED = 0.2;
const NEARBY_MIN = 2;
const DEPARTS = 7 * 60 + 10;
export const BELL = 7 * 60 + 40;

const STOP_POINTS: { name: string; student?: string; at: Point }[] = [
  { name: "Palm Court", student: "Layla", at: [120, 390] },
  { name: "Garden Street", student: "Omar", at: [200, 330] },
  { name: "Lake View", student: "Sara", at: [280, 270] },
  { name: "Market Square", student: "Adam", at: [600, 270] },
  { name: "Sunrise School", at: [720, 415] },
];
export const stops = STOP_POINTS;
export const SCHOOL = stops.length - 1;

const TRAFFIC_FROM: Point = [370, 210];
const TRAFFIC_TO: Point = [530, 210];

const START: Point[] = [[120, 450], [120, 330], [280, 330], [280, 210]];
const FINISH: Point[] = [[600, 210], [600, 330], [720, 330], [720, 415]];

/** A drivable line through these corners, with the corners rounded off. */
export function buildPath(corners: Point[]) {
  const points: Point[] = [corners[0]];
  for (let i = 1; i < corners.length - 1; i++) {
    const [px, py] = corners[i - 1];
    const [cx, cy] = corners[i];
    const [nx, ny] = corners[i + 1];
    const a = Math.hypot(px - cx, py - cy);
    const b = Math.hypot(nx - cx, ny - cy);
    const from: Point = [cx + ((px - cx) / a) * CORNER, cy + ((py - cy) / a) * CORNER];
    const to: Point = [cx + ((nx - cx) / b) * CORNER, cy + ((ny - cy) / b) * CORNER];
    for (let s = 0; s <= 8; s++) {
      const t = s / 8;
      const u = 1 - t;
      points.push([
        u * u * from[0] + 2 * u * t * cx + t * t * to[0],
        u * u * from[1] + 2 * u * t * cy + t * t * to[1],
      ]);
    }
  }
  points.push(corners[corners.length - 1]);

  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }

  const distanceTo = ([x, y]: Point) => {
    let best = { gap: Infinity, at: 0 };
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const length = lengths[i] - lengths[i - 1];
      if (!length) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (length * length)));
      const gap = Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
      if (gap < best.gap) best = { gap, at: lengths[i - 1] + t * length };
    }
    return best.at;
  };

  return {
    points,
    lengths,
    length: lengths[lengths.length - 1],
    d: "M" + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L"),
    distanceTo,
  };
}
export type Path = ReturnType<typeof buildPath>;

function buildRoute(corners: Point[]) {
  const path = buildPath(corners);
  return { ...path, stopAt: stops.map((s) => path.distanceTo(s.at)) };
}

export const routes = {
  main: buildRoute([...START, ...FINISH]),
  detour: buildRoute([...START, [280, 90], [600, 90], ...FINISH]),
};

/** Both routes are identical up to here, so the bus can switch any time before it. */
const TURN_OFF = routes.main.distanceTo([280, 210 + CORNER]);
const JAM = { from: routes.main.distanceTo(TRAFFIC_FROM), to: routes.main.distanceTo(TRAFFIC_TO) };

export function pointOn({ points, lengths, length }: Path, distance: number): Point {
  const d = Math.max(0, Math.min(length, distance));
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < d) i++;
  const span = lengths[i] - lengths[i - 1] || 1;
  const t = (d - lengths[i - 1]) / span;
  const [ax, ay] = points[i - 1];
  const [bx, by] = points[i];
  return [ax + (bx - ax) * t, ay + (by - ay) * t];
}

export function headingOn(path: Path, distance: number) {
  const [ax, ay] = pointOn(path, distance - 7);
  const [bx, by] = pointOn(path, distance + 7);
  return (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
}

export const pointAt = (route: RouteId, distance: number) => pointOn(routes[route], distance);
export const headingAt = (route: RouteId, distance: number) => headingOn(routes[route], distance);

export interface TripEvent {
  id: number;
  minute: number;
  text: string;
  /** Only parents at this stop see it; undefined means everyone does */
  stop?: number;
}

export interface Trip {
  minute: number;
  distance: number;
  /** Minutes left at the current stop, 0 while driving */
  dwell: number;
  next: number;
  route: RouteId;
  traffic: boolean;
  nearbySent: number;
  done: boolean;
  events: TripEvent[];
}

const addEvent = (trip: Trip, text: string, stop?: number): Trip => ({
  ...trip,
  events: [{ id: trip.events.length, minute: trip.minute, text, stop }, ...trip.events],
});

export const newTrip = (): Trip =>
  addEvent(
    { minute: 0, distance: 0, dwell: 0, next: 0, route: "main", traffic: false, nearbySent: -1, done: false, events: [] },
    "The bus has left the depot."
  );

const isJammed = (trip: Trip) => trip.traffic && trip.route === "main";

function driveMinutes(trip: Trip, from: number, to: number) {
  const jam = isJammed(trip) ? Math.max(0, Math.min(to, JAM.to) - Math.max(from, JAM.from)) : 0;
  return (to - from + jam * (1 / TRAFFIC_SPEED - 1)) / UNITS_PER_MIN;
}

/** Minutes until the bus reaches a stop; 0 if it is there or has passed. */
export function minutesTo(trip: Trip, stop: number) {
  if (trip.done || stop < trip.next || (stop === trip.next && trip.dwell > 0)) return 0;
  const pickupsBefore = stop - trip.next - (trip.dwell > 0 ? 1 : 0);
  return trip.dwell + pickupsBefore * DWELL_MIN + driveMinutes(trip, trip.distance, routes[trip.route].stopAt[stop]);
}

const schedule = stops.map((_, i) => minutesTo(newTrip(), i));

/** Minutes behind the timetable for a stop still ahead. */
export const delayAt = (trip: Trip, stop: number) => Math.max(0, trip.minute + minutesTo(trip, stop) - schedule[stop]);

export function advance(trip: Trip, minutes: number): Trip {
  let t = trip;
  let left = minutes;
  while (left > 1e-6 && !t.done) {
    if (t.dwell > 0) {
      const wait = Math.min(left, t.dwell);
      left -= wait;
      t = { ...t, minute: t.minute + wait, dwell: t.dwell - wait };
      if (t.dwell < 1e-6) {
        t = addEvent({ ...t, dwell: 0, next: t.next + 1 }, `${stops[t.next].student} is on the bus.`, t.next);
      }
      continue;
    }

    const target = routes[t.route].stopAt[t.next];
    const slow = isJammed(t) && t.distance >= JAM.from - 1e-6 && t.distance < JAM.to - 1e-6;
    const edge = isJammed(t) ? [JAM.from, JAM.to].find((d) => d > t.distance + 1e-6) : undefined;
    const goal = Math.min(target, edge ?? Infinity);
    const speed = UNITS_PER_MIN * (slow ? TRAFFIC_SPEED : 1);
    const need = Math.max(0, goal - t.distance) / speed;
    const go = Math.min(left, need);
    left -= go;
    t = { ...t, minute: t.minute + go, distance: go === need ? goal : t.distance + go * speed };

    if (t.distance >= target - 1e-6) {
      t = t.next === SCHOOL
        ? addEvent({ ...t, done: true }, "The bus has arrived at school.")
        : addEvent({ ...t, dwell: DWELL_MIN }, `The bus is at ${stops[t.next].name}.`, t.next);
    }
  }

  if (!t.done && t.next !== SCHOOL && t.dwell === 0 && t.nearbySent < t.next && minutesTo(t, t.next) <= NEARBY_MIN) {
    t = addEvent({ ...t, nearbySent: t.next }, `Almost there. The bus is close to ${stops[t.next].name}.`, t.next);
  }
  return t;
}

export const canReportTraffic = (trip: Trip) => !trip.done && !trip.traffic && trip.distance < JAM.from;
export const canTakeDetour = (trip: Trip) => isJammed(trip) && trip.distance < TURN_OFF;

const late = (trip: Trip) => Math.round(delayAt(trip, SCHOOL));

export function reportTraffic(trip: Trip): Trip {
  if (!canReportTraffic(trip)) return trip;
  const t = { ...trip, traffic: true };
  return addEvent(t, `Heavy traffic on Al Noor Road. The bus will be about ${late(t)} min late.`);
}

export function takeDetour(trip: Trip): Trip {
  if (!canTakeDetour(trip)) return trip;
  const t: Trip = { ...trip, route: "detour" };
  return addEvent(t, `The driver is taking Palm Road instead. The delay is now about ${late(t)} min.`);
}

export function clock(minute: number) {
  const total = Math.floor(DEPARTS + minute + 1e-6);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
export const minutesAfterBell = (minute: number) => DEPARTS + minute - BELL;
