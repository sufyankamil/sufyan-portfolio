import type { DemoId } from "./demo";

// Counts a few actions, without cookies or anything about the visitor.
// functions/api/count.ts receives them; `npm run stats` shows the totals.
export type StatEvent = `demo-${DemoId}` | "cv-download";

export function count(event: StatEvent) {
  try {
    navigator.sendBeacon?.("/api/count", event);
  } catch {
    // Statistics must never get in the visitor's way
  }
}
