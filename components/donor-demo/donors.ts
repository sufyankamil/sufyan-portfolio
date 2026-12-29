import { buildPath, headingOn, pointOn, UNITS_PER_MIN, type Path, type Point } from "../transit-demo/simulation";

// A simulated call for blood donors. The people and places are made up; which
// blood types can help each other follows the real rules for red blood cells.

export const HOSPITAL: Point = [720, 390];
export const NEEDED = 2;
export const types = ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"] as const;
export type BloodType = (typeof types)[number];
/** How far to search, in minutes of driving */
export const ranges = [5, 10, 15] as const;

export interface Donor {
  name: string;
  type: BloodType;
  /** Weeks since they last gave blood, when that is too recent to give again */
  restedWeeks?: number;
  /** Minutes until they answer the alert */
  replyAfter: number;
  canCome: boolean;
  path: Path;
  /** Minutes of driving to the hospital */
  away: number;
}

const donor = (name: string, type: BloodType, replyAfter: number, canCome: boolean, way: Point[], restedWeeks?: number): Donor => {
  const path = buildPath([...way, HOSPITAL]);
  return { name, type, replyAfter, canCome, restedWeeks, path, away: path.length / UNITS_PER_MIN };
};

export const donors: Donor[] = [
  donor("Aisha", "O−", 1, true, [[600, 270], [600, 330], [720, 330]], 3),
  donor("Priya", "O+", 1, false, [[720, 180]]),
  donor("Yusuf", "B+", 2, true, [[600, 510], [600, 450], [720, 450]]),
  donor("Daniel", "A+", 2.5, true, [[440, 390], [440, 330], [720, 330]]),
  donor("Lena", "O−", 3.5, true, [[600, 30], [600, 90], [720, 90]]),
  donor("Mei", "AB+", 1.5, true, [[440, 150], [440, 210], [720, 210]]),
  donor("Fatima", "A−", 4, true, [[280, 510], [280, 450], [720, 450]]),
  donor("Omar", "O+", 5, true, [[120, 270], [120, 330], [720, 330]]),
  donor("Carlos", "O−", 3, true, [[280, 30], [280, 90], [720, 90]]),
];

/** Red cells are safe when they carry nothing (A, B or +) that the patient lacks. */
export const canGive = (from: BloodType, to: BloodType) =>
  ["A", "B", "+"].every((marker) => !from.includes(marker) || to.includes(marker));

export type Fit = "match" | "type" | "resting" | "far";

export function fit(d: Donor, need: BloodType, range: number): Fit {
  if (!canGive(d.type, need)) return "type";
  if (d.restedWeeks) return "resting";
  return d.away > range ? "far" : "match";
}

/** Everyone who gets the alert, nearest first. The first to say yes are the ones who come. */
export function call(need: BloodType, range: number) {
  const alerted = donors.filter((d) => fit(d, need, range) === "match").sort((a, b) => a.away - b.away);
  const coming = alerted.filter((d) => d.canCome).sort((a, b) => a.replyAfter - b.replyAfter).slice(0, NEEDED);
  const end = Math.max(0, ...alerted.map((d) => d.replyAfter), ...coming.map((d) => d.replyAfter + d.away));
  return { alerted, coming, end };
}
export type Call = ReturnType<typeof call>;

export type Status = "waiting" | "no" | "standby" | "driving" | "arrived";

export function statusOf(d: Donor, { coming }: Call, elapsed: number): Status {
  if (elapsed < d.replyAfter) return "waiting";
  if (!d.canCome) return "no";
  if (!coming.includes(d)) return "standby";
  return elapsed >= d.replyAfter + d.away - 1e-6 ? "arrived" : "driving";
}

export function carAt(d: Donor, elapsed: number) {
  const distance = Math.min(d.path.length, Math.max(0, elapsed - d.replyAfter) * UNITS_PER_MIN);
  return { at: pointOn(d.path, distance), heading: headingOn(d.path, distance) };
}
