"use client";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Bell, Check, ChevronDown, FastForward, Pause, Play, Route, RotateCcw, TriangleAlert } from "lucide-react";
import { useEffect, useReducer, useState } from "react";
import { BusMap } from "./bus-map";
import {
  advance,
  BELL,
  canReportTraffic,
  canTakeDetour,
  clock,
  delayAt,
  minutesAfterBell,
  minutesTo,
  newTrip,
  reportTraffic,
  SCHOOL,
  stops,
  takeDetour,
  type Trip,
} from "./simulation";

/** Simulated minutes per real second. A normal trip takes about a minute. */
const PACE = 0.38;

type Action = { type: "tick"; minutes: number } | { type: "traffic" | "detour" | "restart" };

function reducer(trip: Trip, action: Action): Trip {
  switch (action.type) {
    case "tick": return trip.done ? trip : advance(trip, action.minutes);
    case "traffic": return reportTraffic(trip);
    case "detour": return takeDetour(trip);
    case "restart": return newTrip();
  }
}

const bellTime = `${String(Math.floor(BELL / 60)).padStart(2, "0")}:${BELL % 60}`;
const wait = (minutes: number) => (minutes < 1 ? "Under 1 min" : `${Math.round(minutes)} min`);

export default function TransitDemo() {
  const [trip, dispatch] = useReducer(reducer, undefined, newTrip);
  const [role, setRole] = useState<"parent" | "driver">("parent");
  const [stop, setStop] = useState(3);
  const [fast, setFast] = useState(false);
  // Nothing moves until asked for people who prefer reduced motion
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const running = playing && !trip.done;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // Capped so the bus doesn't leap ahead after the tab was in the background
      const seconds = Math.min((now - last) / 1000, 0.1);
      last = now;
      dispatch({ type: "tick", minutes: seconds * PACE * (fast ? 3 : 1) });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, fast]);

  const restart = () => {
    dispatch({ type: "restart" });
    setPlaying(true);
  };

  return (
    <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(720px,92svh)] lg:overflow-hidden">
      <div className="border-b px-5 py-4 pr-14 sm:px-6">
        <DialogTitle className="text-xl font-bold leading-tight sm:text-2xl">Live school bus demo</DialogTitle>
        <DialogDescription className="mt-1 text-sm">
          A small simulation of the idea behind TransitMS. The people, places and trip are made up.
        </DialogDescription>
      </div>

      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[1fr_360px]">
        <div className="relative h-[40svh] min-h-[260px] overflow-hidden lg:h-auto">
          <BusMap trip={trip} highlight={role === "parent" ? stop : null} />
          <p className="absolute left-3 top-3 rounded-full bg-background px-3 py-1.5 text-sm font-bold tabular-nums shadow-md">
            {clock(trip.minute)}
          </p>
          <div className="absolute bottom-3 left-3 flex gap-2">
            {trip.done ? (
              <Button size="sm" className="rounded-full shadow-md" onClick={restart}>
                <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" /> Run it again
              </Button>
            ) : (
              <>
                <Button size="sm" className="rounded-full shadow-md" onClick={() => setPlaying((p) => !p)}>
                  {playing ? <Pause className="mr-2 h-4 w-4" aria-hidden="true" /> : <Play className="mr-2 h-4 w-4" aria-hidden="true" />}
                  {playing ? "Pause" : "Play"}
                </Button>
                <Button size="sm" variant={fast ? "default" : "outline"} aria-pressed={fast} className="rounded-full shadow-md" onClick={() => setFast((f) => !f)}>
                  <FastForward className="mr-2 h-4 w-4" aria-hidden="true" /> 3× speed
                </Button>
                <Button size="icon" variant="outline" className="h-9 w-9 rounded-full shadow-md" onClick={restart} aria-label="Restart the trip">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col border-t p-5 lg:min-h-0 lg:border-l lg:border-t-0">
          <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1" role="group" aria-label="Choose whose view to see">
            {(["parent", "driver"] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={role === r}
                onClick={() => setRole(r)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  role === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {r === "parent" ? "Parent view" : "Driver view"}
              </button>
            ))}
          </div>
          {role === "parent" ? (
            <ParentPanel trip={trip} stop={stop} onStop={setStop} />
          ) : (
            <DriverPanel trip={trip} onTraffic={() => dispatch({ type: "traffic" })} onDetour={() => dispatch({ type: "detour" })} />
          )}
        </div>
      </div>
    </div>
  );
}

function ParentPanel({ trip, stop, onStop }: { trip: Trip; stop: number; onStop: (stop: number) => void }) {
  const child = stops[stop].student;
  const onBoard = trip.next > stop;
  const target = onBoard ? SCHOOL : stop;
  const minutes = minutesTo(trip, target);
  const delay = Math.round(delayAt(trip, target));
  const boarding = trip.next === stop && trip.dwell > 0;
  const alerts = trip.events.filter((e) => e.stop === undefined || e.stop === stop);

  return (
    <>
      <label className="mt-5 text-sm font-medium" htmlFor="demo-stop">Your child</label>
      <div className="relative mt-1.5">
      <select
        id="demo-stop"
        value={stop}
        onChange={(e) => onStop(Number(e.target.value))}
        className="w-full appearance-none rounded-lg border border-input bg-background py-2.5 pl-3 pr-10 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
      >
        {stops.slice(0, SCHOOL).map((s, i) => <option key={s.name} value={i}>{s.student}, {s.name}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      </div>

      <div className="mt-5">
        <p className="text-sm text-muted-foreground">
          {trip.done ? `${child} is at school` : boarding ? `At ${stops[stop].name}` : onBoard ? `${child} is on the bus. School in` : "Bus arrives in"}
        </p>
        <p className="mt-0.5 text-4xl font-extrabold tabular-nums tracking-tight">
          {trip.done ? clock(trip.minute) : boarding ? "Boarding now" : wait(minutes)}
        </p>
        {!trip.done && !boarding && (
          <p className="mt-1.5 text-sm">
            Expected at {clock(trip.minute + minutes)},{" "}
            <span className={delay > 0 ? "font-semibold text-red-700 dark:text-red-300" : "font-semibold text-emerald-700 dark:text-emerald-300"}>
              {delay > 0 ? `${delay} min late` : "on time"}
            </span>
          </p>
        )}
      </div>

      <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold">
        <Bell className="h-4 w-4 text-primary" aria-hidden="true" /> Alerts
      </h3>
      <ul className="mt-2 min-h-[140px] space-y-3 pb-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto" aria-live="polite">
        {alerts.map((e) => (
          <li key={e.id} className="flex gap-3 text-sm">
            <span className="shrink-0 tabular-nums text-muted-foreground">{clock(e.minute)}</span>
            <span>{e.text}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function DriverPanel({ trip, onTraffic, onDetour }: { trip: Trip; onTraffic: () => void; onDetour: () => void }) {
  const arrival = trip.minute + minutesTo(trip, SCHOOL);
  const late = Math.floor(minutesAfterBell(arrival));

  let hint = "Report traffic, then see how the parent's arrival time changes.";
  if (trip.done) hint = "Trip finished. Run it again to try a different choice.";
  else if (trip.route === "detour") hint = "Route changed. Parents have been told the new time.";
  else if (canTakeDetour(trip)) hint = "Palm Road is clear. Change route before the bus passes Lake View.";
  else if (trip.traffic) hint = "Too late to change route on this trip. Restart to try again.";
  else if (!canReportTraffic(trip)) hint = "The bus is already past the busy road.";

  return (
    <>
      <div className="mt-5">
        <p className="text-sm text-muted-foreground">{trip.done ? "Arrived at school" : "School arrival"}</p>
        <p className="mt-0.5 text-4xl font-extrabold tabular-nums tracking-tight">{clock(arrival)}</p>
        <p className="mt-1.5 text-sm">
          School starts at {bellTime},{" "}
          <span className={late > 0 ? "font-semibold text-red-700 dark:text-red-300" : "font-semibold text-emerald-700 dark:text-emerald-300"}>
            {late > 0 ? `${late} min too late` : "in time"}
          </span>
        </p>
      </div>

      <div className="mt-5 grid gap-2">
        <Button variant="outline" className="h-11 justify-start" disabled={!canReportTraffic(trip)} onClick={onTraffic}>
          <TriangleAlert className="mr-2 h-4 w-4" aria-hidden="true" /> {trip.traffic ? "Traffic reported" : "Report traffic"}
        </Button>
        <Button className="h-11 justify-start" disabled={!canTakeDetour(trip)} onClick={onDetour}>
          <Route className="mr-2 h-4 w-4" aria-hidden="true" /> {trip.route === "detour" ? "Taking Palm Road" : "Take Palm Road instead"}
        </Button>
        <p className="min-h-[2.5rem] text-sm text-muted-foreground" aria-live="polite">{hint}</p>
      </div>

      <h3 className="mt-3 text-sm font-semibold">Stops</h3>
      <ol className="mt-2 space-y-2.5 pb-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {stops.map((s, i) => {
          const done = trip.done || i < trip.next;
          const here = !done && i === trip.next && trip.dwell > 0;
          return (
            <li key={s.name} className="flex items-center gap-3 text-sm">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-primary text-primary-foreground" : "border-2 border-primary"}`}>
                {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
              </span>
              <span className="flex-1">
                {s.name}
                {s.student && <span className="text-muted-foreground"> · {s.student}</span>}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {done ? (i === SCHOOL ? "Arrived" : "On board") : here ? "Boarding" : clock(trip.minute + minutesTo(trip, i))}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
