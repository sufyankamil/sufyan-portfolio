"use client";

import { Button } from "@/components/ui/button";
import { Bell, BellRing, Minus, Pause, Play, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { useReducer, useRef, useState } from "react";
import { bad, DemoHeader, good, usePlaying, useTicker } from "../demo-parts";
import { changeOf, coins, money, openMarket, priceOf, reducer, total, type CoinId } from "./market";

/** Seconds between price updates */
const TICK = 0.8;

export default function CryptoDemo() {
  const [market, dispatch] = useReducer(reducer, undefined, openMarket);
  const [selected, setSelected] = useState<CoinId>("nova");
  const [playing, setPlaying] = usePlaying();
  const waited = useRef(0);
  useTicker(playing, (seconds) => {
    waited.current += seconds;
    if (waited.current < TICK) return;
    waited.current = 0;
    dispatch({ type: "tick" });
  });

  const coin = coins.find((c) => c.id === selected)!;
  const price = priceOf(market, selected);
  const alert = market.alerts[selected];
  const held = market.held[selected];
  const push = (direction: 1 | -1) => {
    dispatch({ type: "push", coin: selected, direction });
    setPlaying(true);
  };

  return (
    <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(720px,92svh)]">
      <DemoHeader
        title="Price tracker demo"
        description="A small simulation of the idea behind CryptoTracker. The coins are made up and the prices are random, so nothing here is real market data."
      />
      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col p-5 sm:p-6 lg:min-h-0 lg:overflow-y-auto">
          <div className="grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Choose a coin">
            {coins.map((c) => {
              const fired = market.alerts[c.id]?.fired;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === selected}
                  onClick={() => setSelected(c.id)}
                  className={`rounded-lg border p-2.5 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3 ${c.id === selected ? "border-primary bg-primary/10" : ""}`}
                >
                  <span className="flex items-center justify-between text-sm font-bold">
                    {c.name}{fired && <BellRing className="h-4 w-4 text-primary" aria-label="Alert reached" />}
                  </span>
                  <span className="mt-0.5 block text-sm tabular-nums">{money(priceOf(market, c.id))}</span>
                  <Change value={changeOf(market.prices[c.id])} />
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <h3 className="text-sm text-muted-foreground">{coin.name} ({coin.symbol})</h3>
              <p className="text-4xl font-extrabold tabular-nums tracking-tight">{money(price)}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} {playing ? "Pause" : "Play"}
            </Button>
          </div>
          <Chart history={market.prices[selected]} target={alert?.price} name={coin.name} />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="w-full text-sm text-muted-foreground sm:mr-1 sm:w-auto">Move the market:</span>
            <Button size="sm" variant="outline" onClick={() => push(1)}><TrendingUp aria-hidden="true" /> Push price up</Button>
            <Button size="sm" variant="outline" onClick={() => push(-1)}><TrendingDown aria-hidden="true" /> Push price down</Button>
          </div>
        </div>

        <div className="space-y-7 border-t p-5 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
          {/* A new coin gets a fresh slider */}
          <AlertForm
            key={selected}
            name={coin.name}
            price={price}
            alert={alert}
            onSet={(target) => dispatch({ type: "alert", coin: selected, price: target })}
            onClear={() => dispatch({ type: "clear", coin: selected })}
          />
          <section aria-labelledby="crypto-portfolio">
            <h3 id="crypto-portfolio" className="text-base font-bold">Portfolio</h3>
            <p className="mt-1 text-3xl font-extrabold tabular-nums tracking-tight">{money(total(market))}</p>
            <ul className="mt-3 text-sm">
              {coins.map((c) => (
                <li key={c.id} className="flex justify-between border-b py-2.5 tabular-nums">
                  <span>{market.held[c.id]} {c.name}</span>
                  <span>{money(market.held[c.id] * priceOf(market, c.id))}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span>{coin.name} I hold</span>
              <span className="flex items-center gap-3">
                <Button size="icon" variant="outline" disabled={held === 0} aria-label={`One less ${coin.name}`} onClick={() => dispatch({ type: "hold", coin: selected, amount: held - 1 })}><Minus aria-hidden="true" /></Button>
                <strong className="w-6 text-center text-base tabular-nums" aria-live="polite">{held}</strong>
                <Button size="icon" variant="outline" disabled={held >= 99} aria-label={`One more ${coin.name}`} onClick={() => dispatch({ type: "hold", coin: selected, amount: held + 1 })}><Plus aria-hidden="true" /></Button>
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Change({ value }: { value: number }) {
  return <span className={`block text-sm tabular-nums ${value < 0 ? bad : good}`}>{value < 0 ? "−" : "+"}{Math.abs(value).toFixed(1)}%</span>;
}

function AlertForm({ name, price, alert, onSet, onClear }: {
  name: string;
  price: number;
  alert?: { price: number; above: boolean; fired: boolean };
  onSet: (price: number) => void;
  onClear: () => void;
}) {
  const [percent, setPercent] = useState(3);
  const target = price * (1 + percent / 100);

  return (
    <section aria-labelledby="crypto-alert">
      <h3 id="crypto-alert" className="flex items-center gap-2 text-base font-bold">
        {alert?.fired ? <BellRing className="h-5 w-5 text-primary" aria-hidden="true" /> : <Bell className="h-5 w-5 text-primary" aria-hidden="true" />} Price alert
      </h3>
      <div aria-live="polite">
        {alert && (
          <p className={`mt-3 rounded-lg p-3 text-sm font-medium ${alert.fired ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
            {alert.fired
              ? `${name} ${alert.above ? "rose" : "fell"} to ${money(alert.price)}.`
              : `We'll tell you when ${name} ${alert.above ? "rises" : "falls"} to ${money(alert.price)}.`}
          </p>
        )}
      </div>
      {alert ? (
        <Button variant="outline" className="mt-3 h-11 w-full" onClick={onClear}>{alert.fired ? "Set another alert" : "Remove this alert"}</Button>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); onSet(target); }}>
          <label className="mt-2 block text-sm">
            Tell me when {name} {percent > 0 ? "rises" : "falls"} {Math.abs(percent)}%, to <strong className="tabular-nums">{money(target)}</strong>
            <input
              type="range" min={-6} max={6} value={percent}
              // Skips 0, which would go off at once
              onChange={(e) => setPercent(Number(e.target.value) || (percent > 0 ? -1 : 1))}
              aria-valuetext={`${percent}%`}
              className="mt-3 w-full accent-[hsl(var(--primary))]"
            />
          </label>
          <Button type="submit" className="mt-3 h-11 w-full">Set alert</Button>
        </form>
      )}
    </section>
  );
}

function Chart({ history, target, name }: { history: number[]; target?: number; name: string }) {
  const values = target === undefined ? history : [...history, target];
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const y = (v: number) => 92 - ((v - low) / span) * 84;
  const line = history.map((v, i) => `${i ? "L" : "M"}${((i / (history.length - 1)) * 100).toFixed(2)} ${y(v).toFixed(2)}`).join("");

  return (
    <div className="relative mt-4 h-44 sm:h-56 lg:h-auto lg:min-h-[180px] lg:flex-1">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`${name} price chart, ${changeOf(history).toFixed(1)} percent over the period shown`}>
        <path d={`${line}L100 100L0 100Z`} className="fill-primary/10" />
        <path d={line} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {target !== undefined && <path d={`M0 ${y(target)}H100`} fill="none" className="stroke-foreground" strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />}
      </svg>
      {target !== undefined && (
        <span className={`absolute left-0 rounded bg-background px-1.5 text-sm font-semibold tabular-nums ${y(target) < 50 ? "mt-1" : "-mt-1 -translate-y-full"}`} style={{ top: `${y(target)}%` }}>
          Alert at {money(target)}
        </span>
      )}
    </div>
  );
}
