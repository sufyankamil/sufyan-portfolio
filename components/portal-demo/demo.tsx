"use client";

import { Button } from "@/components/ui/button";
import { FastForward, Pause, Play, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { bad, DemoHeader, good, Pin, usePlaying, useStepFocus, useTicker } from "../demo-parts";
import { Bus, CityMap } from "../transit-demo/city-map";
import { arrival, BELL, BREAKDOWN, clock, freeSeats, hasRoom, NOW, onward, SCHOOL, vehicleAt, vehicles, WAITING, type Vehicle } from "./fleet";

/** Simulated minutes per real second */
const PACE = 1.2;

export default function PortalDemo() {
  const [picked, setPicked] = useState<Vehicle>(vehicles[1]);
  const [sent, setSent] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = usePlaying();

  const end = arrival(picked, true)! - NOW;
  // Bus 7 can be the last one in when another bus covers
  const last = Math.max(end, ...vehicles.filter((v) => v !== picked && v.route).map((v) => arrival(v, false)! - NOW));
  const done = sent && elapsed >= last;
  useTicker(sent && playing && !done, (seconds) => setElapsed((e) => Math.min(last, e + seconds * PACE)));

  const cover = vehicleAt(picked, true, sent ? elapsed : 0);
  const focus = sent ? cover.at : ([(BREAKDOWN[0] + cover.at[0]) / 2, (BREAKDOWN[1] + cover.at[1]) / 2] as const);
  const waiting = !cover.loaded;

  return (
    <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(740px,92svh)]">
      <DemoHeader
        title="School bus control room demo"
        description="A small simulation of the idea behind the Transit Web Portal. You run the morning for a school. The buses and people are made up."
        steps={["Choose a cover bus", "Watch it arrive"]}
        step={sent ? 1 : 0}
        onRestart={() => { setSent(false); setElapsed(0); }}
      />
      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[1fr_400px]">
        <div className="relative h-[36svh] min-h-[250px] overflow-hidden lg:h-auto">
          <CityMap focus={focus} minScale={0.62} label={`Map. Bus 4 has broken down with ${WAITING} students. ${picked.name} is ${sent ? "covering" : "selected"}.`}>
            <g fill="none" strokeWidth="7" strokeLinejoin="round" stroke="var(--route)">
              <path d={picked.toBreakdown.d} strokeDasharray={sent ? undefined : "14 9"} />
              <path d={onward.d} strokeDasharray={sent ? undefined : "14 9"} />
            </g>
            <Pin at={SCHOOL} label="School" active below />
            {waiting && <circle cx={BREAKDOWN[0]} cy={BREAKDOWN[1]} r="30" fill="var(--jam)" opacity="0.25" />}
            <g transform={`translate(${BREAKDOWN[0]} ${BREAKDOWN[1]})`} opacity={waiting ? 1 : 0.5}><Bus /></g>
            <BusLabel x={BREAKDOWN[0]} y={BREAKDOWN[1] + 52} alert={waiting}>{waiting ? `Bus 4, ${WAITING} waiting` : "Bus 4, empty"}</BusLabel>
            {vehicles.map((v) => {
              const { at: [x, y], heading } = v === picked ? cover : vehicleAt(v, false, sent ? elapsed : 0);
              const near = ([px, py]: readonly [number, number], gap: number) => Math.hypot(x - px, y - py) < gap;
              // These spots have a label of their own
              const labelled = !near(SCHOOL, 2) && !(waiting && near(BREAKDOWN, 90));
              return (
                <g key={v.id}>
                  {v === picked && <circle cx={x} cy={y} r="30" fill="var(--route)" opacity="0.25" />}
                  <g transform={`translate(${x} ${y}) rotate(${heading})`}><Bus /></g>
                  {labelled && <BusLabel x={x} y={y - 26}>{v.name}</BusLabel>}
                </g>
              );
            })}
          </CityMap>
          <p className="absolute left-3 top-3 rounded-full bg-background px-3 py-1.5 text-sm font-bold tabular-nums shadow-md">{clock(NOW + (sent ? elapsed : 0))}</p>
          {sent && !done && (
            <div className="absolute bottom-3 left-3 flex gap-2">
              <Button size="sm" className="rounded-full shadow-md" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} {playing ? "Pause" : "Play"}
              </Button>
              <Button size="sm" variant="outline" className="rounded-full shadow-md" onClick={() => setElapsed(last)}>
                <FastForward aria-hidden="true" /> Skip to the end
              </Button>
            </div>
          )}
        </div>
        <div className="border-t p-5 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
          {sent ? <Live picked={picked} elapsed={elapsed} done={done} /> : <Choose picked={picked} onPick={setPicked} onSend={() => { setElapsed(0); setSent(true); }} />}
        </div>
      </div>
    </div>
  );
}

function BusLabel({ x, y, alert, children }: { x: number; y: number; alert?: boolean; children: React.ReactNode }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize="19" fontWeight="700" fill={alert ? "var(--jam)" : "var(--label)"} stroke="var(--land)" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
}

const late = (minute: number) => Math.round(minute) - BELL;

/** What choosing this bus means, in one sentence. */
function effect(v: Vehicle) {
  if (!hasRoom(v)) return `Closest, but it would leave ${WAITING - freeSeats(v)} students behind.`;
  if (!v.route) return "Comes from the depot. No other route changes.";
  return `Its own ${v.students} students arrive ${Math.round(arrival(v, true)! - arrival(v, false)!)} min later than planned.`;
}

function Choose({ picked, onPick, onSend }: { picked: Vehicle; onPick: (v: Vehicle) => void; onSend: () => void }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSend(); }}>
      <p className="flex gap-3 text-sm">
        <TriangleAlert className="h-5 w-5 shrink-0 text-red-700 dark:text-red-300" aria-hidden="true" />
        <span><strong>Bus 4 has broken down.</strong> {WAITING} students are on board and school starts at {clock(BELL)}.</span>
      </p>
      <fieldset className="mt-5">
        <legend className="mb-2 text-base font-bold">Which bus should pick them up?</legend>
        <div className="grid gap-2">
          {vehicles.map((v) => {
            const at = arrival(v, true)!;
            return (
              <label key={v.id} className={`cursor-pointer rounded-lg border p-3 text-sm transition-colors hover:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${v === picked ? "border-primary bg-primary/10" : ""}`}>
                <input type="radio" name="cover" checked={v === picked} onChange={() => onPick(v)} className="sr-only" />
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-base font-bold">{v.name}</span>
                  <span className={hasRoom(v) ? "" : bad}>{freeSeats(v)} free seats</span>
                </span>
                <span className="mt-1 block">
                  At school {clock(at)}, <span className={late(at) > 0 ? bad : good}>{late(at) > 0 ? `${late(at)} min late` : "in time"}</span>
                </span>
                <span className="mt-1 block text-muted-foreground">{effect(v)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <Button type="submit" className="mt-4 h-11 w-full" disabled={!hasRoom(picked)}>
        {hasRoom(picked) ? `Send ${picked.name}` : `${picked.name} is too full`}
      </Button>
    </form>
  );
}

function Live({ picked, elapsed, done }: { picked: Vehicle; elapsed: number; done: boolean }) {
  const heading = useStepFocus<HTMLHeadingElement>();
  const { loaded } = vehicleAt(picked, true, elapsed);
  const rows = vehicles.filter((v) => v === picked || v.route).map((v) => {
    const at = arrival(v, v === picked)!;
    return { v, at, students: v.students + (v === picked && loaded ? WAITING : 0), in: NOW + elapsed >= at - 1e-6 };
  });
  const total = rows.reduce((n, r) => n + r.v.students, WAITING);
  const inTime = rows.reduce((n, r) => n + (late(r.at) <= 0 ? r.v.students + (r.v === picked ? WAITING : 0) : 0), 0);

  return (
    <>
      <h3 ref={heading} tabIndex={-1} className="text-xl font-bold leading-snug outline-none" aria-live="polite">
        {done ? `${inTime} of ${total} students made it in time` : loaded ? `All ${WAITING} students are on ${picked.name}` : `${picked.name} is on its way to Bus 4`}
      </h3>
      <table className="mt-5 w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr className="border-b">
            <th className="py-2 font-medium">Bus</th>
            <th className="py-2 text-right font-medium">Students</th>
            <th className="py-2 text-right font-medium">At school</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.v.id} className="border-b">
              <th scope="row" className="py-3 font-semibold">
                {r.v.name}<span className="block font-normal text-muted-foreground">Driver: {r.v.driver}</span>
              </th>
              <td className="py-3 text-right tabular-nums">{r.students}</td>
              <td className="py-3 text-right tabular-nums">
                {clock(r.at)}
                <span className={`block ${late(r.at) > 0 ? bad : good}`}>{late(r.at) > 0 ? `${late(r.at)} min late` : r.in ? "Arrived" : "In time"}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 text-sm text-muted-foreground">
        {done
          ? picked.route
            ? "The trade-off: students already on this bus had a longer ride. Start over to try the spare."
            : "The trade-off: no other route changed, but the waiting students were late. Start over to try Bus 9."
          : `${picked.name}'s arrival time includes the stop at Bus 4.`}
      </p>
    </>
  );
}
