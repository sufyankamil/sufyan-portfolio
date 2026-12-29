"use client";

import { Button } from "@/components/ui/button";
import { BellRing, FastForward, Pause, Play } from "lucide-react";
import { useState } from "react";
import { bad, DemoHeader, good, Pin, usePlaying, useStepFocus, useTicker } from "../demo-parts";
import { Bus, CityMap } from "../transit-demo/city-map";
import { call, carAt, donors, fit, HOSPITAL, NEEDED, ranges, statusOf, types, type BloodType, type Call, type Donor } from "./donors";

/** Simulated minutes per real second */
const PACE = 1.2;

export default function DonorDemo() {
  const [need, setNeed] = useState<BloodType>("A+");
  const [range, setRange] = useState<number>(10);
  const [sent, setSent] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = usePlaying();

  const plan = call(need, range);
  const done = sent && elapsed >= plan.end;
  useTicker(sent && playing && !done, (seconds) => setElapsed((e) => Math.min(plan.end, e + seconds * PACE)));

  const driving = sent ? plan.coming.filter((d) => statusOf(d, plan, elapsed) === "driving") : [];
  // On a small screen, follow the donor who is furthest away
  const furthest = [...driving].sort((a, b) => b.replyAfter + b.away - a.replyAfter - a.away)[0];

  return (
    <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(740px,92svh)]">
      <DemoHeader
        title="Blood donor matching demo"
        description="A small simulation of the idea behind Donor Connect. The people are made up, but the blood types match by the real rules."
        steps={["Ask for blood", "See who comes"]}
        step={sent ? 1 : 0}
        onRestart={() => { setSent(false); setElapsed(0); }}
      />
      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[1fr_400px]">
        <div className="relative h-[36svh] min-h-[250px] overflow-hidden lg:h-auto">
          <CityMap focus={furthest ? carAt(furthest, elapsed).at : [560, 270]} minScale={0.62} label={`Map of the hospital and ${donors.length} donors. ${plan.alerted.length} can give to a patient with ${need}.`}>
            <g fill="none" strokeWidth="7" strokeLinejoin="round" stroke="var(--route)">
              {driving.map((d) => <path key={d.name} d={d.path.d} />)}
            </g>
            <Pin at={HOSPITAL} label="City hospital" active below />
            {donors.map((d) => {
              const status = sent && plan.alerted.includes(d) ? statusOf(d, plan, elapsed) : null;
              if (status === "arrived") return null;
              if (status === "driving") {
                const { at: [x, y], heading } = carAt(d, elapsed);
                return (
                  <g key={d.name}>
                    <circle cx={x} cy={y} r="30" fill="var(--route)" opacity="0.25" />
                    <g transform={`translate(${x} ${y}) rotate(${heading})`}><Bus /></g>
                  </g>
                );
              }
              return <DonorPin key={d.name} donor={d} on={fit(d, need, range) === "match" && status !== "no"} />;
            })}
          </CityMap>
          {sent && (
            <p className="absolute left-3 top-3 rounded-full bg-background px-3 py-1.5 text-sm font-bold tabular-nums shadow-md">
              {Math.round(elapsed)} min since the alert
            </p>
          )}
          {sent && !done && (
            <div className="absolute bottom-3 left-3 flex gap-2">
              <Button size="sm" className="rounded-full shadow-md" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} {playing ? "Pause" : "Play"}
              </Button>
              <Button size="sm" variant="outline" className="rounded-full shadow-md" onClick={() => setElapsed(plan.end)}>
                <FastForward aria-hidden="true" /> Skip to the end
              </Button>
            </div>
          )}
        </div>
        <div className="border-t p-5 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
          {sent
            ? <Replies plan={plan} elapsed={elapsed} done={done} range={range} />
            : <Ask need={need} range={range} matches={plan.alerted.length} onNeed={setNeed} onRange={setRange} onSend={() => { setElapsed(0); setSent(true); }} />}
        </div>
      </div>
    </div>
  );
}

function DonorPin({ donor, on }: { donor: Donor; on: boolean }) {
  const { at: [x, y] } = carAt(donor, 0);
  return (
    <g opacity={on ? 1 : 0.65}>
      <circle cx={x} cy={y} r="23" fill={on ? "var(--route)" : "var(--stop)"} stroke={on ? "var(--stop)" : "var(--building)"} strokeWidth="4" />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill={on ? "var(--stop)" : "var(--label)"}>{donor.type}</text>
    </g>
  );
}

const option = (active: boolean) =>
  `grid h-11 cursor-pointer place-items-center rounded-lg border text-sm font-semibold transition-colors hover:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${active ? "border-primary bg-primary/10" : ""}`;

const people = (n: number) => (n === 1 ? "1 donor" : `${n} donors`);

function Ask({ need, range, matches, onNeed, onRange, onSend }: {
  need: BloodType;
  range: number;
  matches: number;
  onNeed: (t: BloodType) => void;
  onRange: (r: number) => void;
  onSend: () => void;
}) {
  const tally = (reason: ReturnType<typeof fit>) => donors.filter((d) => fit(d, need, range) === reason).length;
  const others = [
    [tally("type"), "wrong blood type"],
    [tally("resting"), "gave blood too recently"],
    [tally("far"), "too far away"],
  ] as const;

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSend(); }}>
      <p className="text-sm">A patient at the city hospital needs {NEEDED} donors.</p>
      <fieldset className="mt-5">
        <legend className="mb-2 text-base font-bold">Patient&apos;s blood type</legend>
        <div className="grid grid-cols-4 gap-2">
          {types.map((t) => (
            <label key={t} className={option(t === need)}>
              <input type="radio" name="need" checked={t === need} onChange={() => onNeed(t)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-2 text-base font-bold">How far to search</legend>
        <div className="grid grid-cols-3 gap-2">
          {ranges.map((r) => (
            <label key={r} className={option(r === range)}>
              <input type="radio" name="range" checked={r === range} onChange={() => onRange(r)} className="sr-only" />
              {r} min drive
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 border-t pt-5" aria-live="polite">
        <p className="text-xl font-bold">{people(matches)} can help</p>
        <ul className="mt-2 grid gap-1 text-sm text-muted-foreground">
          {others.map(([n, reason]) => n > 0 && <li key={reason}>{n} {reason}</li>)}
        </ul>
      </div>
      <Button type="submit" className="mt-5 h-11 w-full" disabled={!matches}>
        {matches ? <><BellRing aria-hidden="true" /> Alert {people(matches)}</> : "Search further to find donors"}
      </Button>
    </form>
  );
}

const labels = {
  waiting: ["Waiting for a reply", "text-muted-foreground"],
  no: ["Can't come today", bad],
  standby: ["Said yes, on standby", "text-muted-foreground"],
  driving: ["On the way", good],
  arrived: ["At the hospital", good],
} as const;

function Replies({ plan, elapsed, done, range }: { plan: Call; elapsed: number; done: boolean; range: number }) {
  const heading = useStepFocus<HTMLHeadingElement>();
  const rows = plan.alerted.map((d) => ({ d, status: statusOf(d, plan, elapsed) }));
  const yes = plan.coming.filter((d) => elapsed >= d.replyAfter).length;
  const enough = plan.coming.length === NEEDED;

  return (
    <>
      <h3 ref={heading} tabIndex={-1} className="text-xl font-bold leading-snug outline-none" aria-live="polite">
        {done
          ? enough ? "Both donors are at the hospital" : plan.coming.length ? `Only ${plan.coming.length} of ${NEEDED} donors could come` : "No donor could come"
          : yes ? `${yes} of ${NEEDED} donors said yes` : `${people(plan.alerted.length)} alerted`}
      </h3>
      <ul className="mt-4">
        {rows.map(({ d, status }) => (
          <li key={d.name} className="flex items-center justify-between gap-3 border-b py-3 text-sm">
            <span>
              <span className="font-semibold">{d.name}, {d.type}</span>
              <span className="block text-muted-foreground">{Math.round(d.away)} min away</span>
            </span>
            <span className={`text-right ${labels[status][1]}`}>
              {labels[status][0]}
              {status === "driving" && <span className="block font-normal tabular-nums text-muted-foreground">{Math.max(1, Math.ceil(d.replyAfter + d.away - elapsed))} min left</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted-foreground">
        {!done
          ? `The first ${NEEDED} to say yes are asked to come. Nobody else has to travel.`
          : enough
            ? `It took ${Math.round(plan.end)} minutes from the alert. Start over to try a rarer type, like O−.`
            : range < ranges[ranges.length - 1]
              ? "Start over and search further to reach more donors."
              : "This patient's type has few matching donors nearby."}
      </p>
    </>
  );
}
