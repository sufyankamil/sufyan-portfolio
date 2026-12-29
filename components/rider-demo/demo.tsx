"use client";

import { Button } from "@/components/ui/button";
import { Accessibility, Check, Clock, FastForward, Pause, Play } from "lucide-react";
import { useState } from "react";
import { bad, DemoHeader, good, Pin, usePlaying, useStepFocus, useTicker } from "../demo-parts";
import { Bus, CityMap } from "../transit-demo/city-map";
import { appointments, carAt, clock, EXTRA_STEP, HOME, MAX_EXTRA, places, plan, rideTo, type Booking, type Plan } from "./ride";

/** Simulated minutes per real second */
const PACE = 1;

export default function RiderDemo() {
  const [booking, setBooking] = useState<Booking>({ place: places[0], appointment: appointments[0], wheelchair: false });
  const [booked, setBooked] = useState(false);
  const [extra, setExtra] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = usePlaying();

  const times = plan(booking, extra);
  const now = Math.min(times.start + elapsed, times.arrive);
  const arrived = booked && now >= times.arrive;
  const car = carAt(booking.place, times, now);
  useTicker(booked && playing && !arrived, (seconds) => setElapsed((e) => e + seconds * PACE));

  const restart = () => {
    setBooked(false);
    setElapsed(0);
    setExtra(0);
  };

  return (
    <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(720px,92svh)]">
      <DemoHeader
        title="Ride booking demo"
        description="A small simulation of the idea behind Transit Rider, which takes people to medical appointments. The places and times are made up."
        steps={["Book a ride", "Track it"]}
        step={booked ? 1 : 0}
        onRestart={restart}
      />
      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[1fr_380px]">
        <div className="relative h-[34svh] min-h-[230px] overflow-hidden lg:h-auto">
          <CityMap focus={booked ? car.at : [(HOME[0] + booking.place.at[0]) / 2, (HOME[1] + booking.place.at[1]) / 2]} minScale={0.62} label={booked ? `Map. The car is ${car.riding ? `driving you to the ${booking.place.name}` : "coming to your home"}.` : `Map of the ride from home to the ${booking.place.name}.`}>
            <g fill="none" strokeWidth="7" strokeLinejoin="round">
              <path d={rideTo(booking.place).d} stroke="var(--route)" opacity={booked && !car.riding ? 0.35 : 1} />
              {booked && <path d={car.path.d} stroke="var(--route)" />}
              {booked && <path d={car.path.d} stroke="var(--route-done)" strokeDasharray={`${car.distance} ${car.path.length + 50}`} />}
            </g>
            <Pin at={HOME} label="Home" active={!car.riding} below />
            {places.map((p) => <Pin key={p.id} at={p.at} label={p.name} active={p === booking.place} below={p.id === "hospital"} />)}
            {booked && <g transform={`translate(${car.at[0]} ${car.at[1]}) rotate(${car.heading})`}><Bus /></g>}
          </CityMap>
          {booked && (
            <>
              <p className="absolute left-3 top-3 rounded-full bg-background px-3 py-1.5 text-sm font-bold tabular-nums shadow-md">{clock(now)}</p>
              {!arrived && (
                <div className="absolute bottom-3 left-3 flex gap-2">
                  <Button size="sm" className="rounded-full shadow-md" onClick={() => setPlaying((p) => !p)}>
                    {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} {playing ? "Pause" : "Play"}
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-full shadow-md" onClick={() => setElapsed((now < times.pickup ? times.pickup : now < times.leave ? times.leave : times.arrive) - times.start)}>
                    <FastForward aria-hidden="true" /> Skip ahead
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
        <div className="border-t p-5 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
          {booked ? (
            <Tracking booking={booking} times={times} now={now} extra={extra} onExtra={() => setExtra((e) => e + EXTRA_STEP)} />
          ) : (
            <Form booking={booking} onChange={setBooking} onBook={() => setBooked(true)} />
          )}
        </div>
      </div>
    </div>
  );
}

function Form({ booking, onChange, onBook }: { booking: Booking; onChange: (b: Booking) => void; onBook: () => void }) {
  const times = plan(booking);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onBook(); }} className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-base font-bold">Where to?</legend>
        <div className="grid gap-2">
          {places.map((p) => (
            <Choice key={p.id} name="place" checked={p === booking.place} onChange={() => onChange({ ...booking, place: p })}>{p.name}</Choice>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-base font-bold">Appointment time</legend>
        <div className="grid grid-cols-3 gap-2">
          {appointments.map((a) => (
            <Choice key={a} name="time" center checked={a === booking.appointment} onChange={() => onChange({ ...booking, appointment: a })}>{clock(a)}</Choice>
          ))}
        </div>
      </fieldset>
      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={booking.wheelchair} onChange={(e) => onChange({ ...booking, wheelchair: e.target.checked })} className="h-5 w-5 accent-[hsl(var(--primary))]" />
        <Accessibility className="h-5 w-5 text-primary" aria-hidden="true" /> I use a wheelchair
      </label>
      <div className="border-t pt-5">
        <div aria-live="polite">
          <p className="text-sm text-muted-foreground">We&apos;ll pick you up at</p>
          <p className="text-4xl font-extrabold tabular-nums tracking-tight">{clock(times.pickup)}</p>
          <p className="mt-1 text-sm">
            You arrive at {clock(times.arrive)}.{booking.wheelchair && " Includes 2 extra minutes for the ramp."}
          </p>
        </div>
        <Button type="submit" className="mt-4 h-11 w-full">Book this ride</Button>
      </div>
    </form>
  );
}

function Choice({ name, checked, onChange, center, children }: { name: string; checked: boolean; onChange: () => void; center?: boolean; children: React.ReactNode }) {
  return (
    <label className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors hover:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${center ? "text-center tabular-nums" : ""} ${checked ? "border-primary bg-primary/10" : ""}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

function Tracking({ booking, times, now, extra, onExtra }: { booking: Booking; times: Plan; now: number; extra: number; onExtra: () => void }) {
  const heading = useStepFocus<HTMLDivElement>();
  const spare = Math.round(booking.appointment - times.arrive);
  const place = booking.place.name.toLowerCase();
  const steps = [
    { text: "Driver on the way", at: times.start },
    { text: "Driver at your door", at: times.pickup },
    { text: "You're on board", at: times.leave },
    { text: `Arrived at the ${place}`, at: times.arrive },
  ];
  const current = steps.filter((s) => now >= s.at - 1e-6).length - 1;
  const left = (until: number) => `${Math.max(1, Math.ceil(until - now))} min`;
  const [label, value] = [
    ["Your driver arrives in", left(times.pickup)],
    ["Your driver is outside", "Time to go"],
    [`You reach the ${place} in`, left(times.arrive)],
    ["You're here", clock(times.arrive)],
  ][current];

  return (
    <>
      <div ref={heading} tabIndex={-1} className="outline-none">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-4xl font-extrabold tabular-nums tracking-tight">{value}</p>
        <p className="mt-1.5 text-sm" aria-live="polite">
          Appointment at {clock(booking.appointment)},{" "}
          <span className={spare < 0 ? bad : good}>{spare < 0 ? `${-spare} min late` : `${spare} min to spare`}</span>
        </p>
      </div>

      <ol className="mt-6 space-y-4" aria-label="Trip progress">
        {steps.map((s, i) => (
          <li key={s.text} aria-current={i === current ? "step" : undefined} className={`flex items-center gap-3 text-sm ${i === current ? "font-bold" : i > current ? "text-muted-foreground" : ""}`}>
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${i <= current ? "bg-primary text-primary-foreground" : "border-2"}`}>
              {i <= current && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            </span>
            <span className="flex-1">{s.text}</span>
            <span className="tabular-nums">{clock(s.at)}</span>
          </li>
        ))}
      </ol>

      {current < 2 && (
        <div className="mt-6 border-t pt-5">
          <Button variant="outline" className="h-11 w-full" disabled={extra >= MAX_EXTRA} onClick={onExtra}>
            <Clock aria-hidden="true" /> I need {EXTRA_STEP} more minutes
          </Button>
          <p className="mt-2 text-sm text-muted-foreground">
            {extra === 0 ? "Not ready? Ask the driver to wait and see what it does to your arrival." : `The driver will wait ${extra} extra minutes.`}
          </p>
        </div>
      )}
      {current === 3 && <p className="mt-6 border-t pt-5 text-sm">Trip finished. Start over to try another place or time.</p>}
    </>
  );
}
