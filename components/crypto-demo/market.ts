// A simulated market. The same state always gives the same next state, so the
// random numbers come from a seed kept in it. The coins are made up.

export const coins = [
  { id: "nova", name: "Nova", symbol: "NVA", start: 240, swing: 0.008 },
  { id: "orbit", name: "Orbit", symbol: "ORB", start: 58, swing: 0.012 },
  { id: "tidal", name: "Tidal", symbol: "TDL", start: 4.2, swing: 0.018 },
] as const;
export type CoinId = (typeof coins)[number]["id"];

const POINTS = 60;
const PUSH_TICKS = 5;

export interface Alert { coin: CoinId; price: number; above: boolean; fired: boolean }
export interface Market {
  seed: number;
  prices: Record<CoinId, number[]>;
  held: Record<CoinId, number>;
  alerts: Partial<Record<CoinId, Alert>>;
  /** Ticks left of a pushed rise (1) or fall (-1) */
  push: { coin: CoinId; direction: 1 | -1; left: number } | null;
}

const nextSeed = (seed: number) => (seed * 48271) % 2147483647;

export function tick(market: Market): Market {
  let { seed } = market;
  const prices = { ...market.prices };
  const alerts = { ...market.alerts };
  for (const coin of coins) {
    seed = nextSeed(seed);
    const history = prices[coin.id];
    const last = history[history.length - 1];
    // Pulled gently back to where it started, so prices stay sensible
    let change = (seed / 2147483647 - 0.5) * 2 * coin.swing + (coin.start - last) / coin.start * 0.02;
    if (market.push?.coin === coin.id) change = market.push.direction * 0.012 + change * 0.3;
    const price = last * (1 + change);
    prices[coin.id] = [...history.slice(1 - POINTS), price];

    const alert = alerts[coin.id];
    if (alert && !alert.fired && (alert.above ? price >= alert.price : price <= alert.price)) alerts[coin.id] = { ...alert, fired: true };
  }
  const push = market.push && market.push.left > 1 ? { ...market.push, left: market.push.left - 1 } : null;
  return { ...market, seed, prices, alerts, push };
}

export function openMarket(): Market {
  let market: Market = {
    seed: 20261,
    prices: Object.fromEntries(coins.map((c) => [c.id, [c.start]])) as Record<CoinId, number[]>,
    held: { nova: 2, orbit: 10, tidal: 0 },
    alerts: {},
    push: null,
  };
  for (let i = 1; i < POINTS; i++) market = tick(market);
  return market;
}

export type Action =
  | { type: "tick" | "restart" }
  | { type: "hold"; coin: CoinId; amount: number }
  | { type: "alert"; coin: CoinId; price: number }
  | { type: "clear"; coin: CoinId }
  | { type: "push"; coin: CoinId; direction: 1 | -1 };

export const priceOf = (market: Market, coin: CoinId) => market.prices[coin][market.prices[coin].length - 1];

export function reducer(market: Market, action: Action): Market {
  switch (action.type) {
    case "tick": return tick(market);
    case "restart": return openMarket();
    case "hold": return { ...market, held: { ...market.held, [action.coin]: Math.max(0, action.amount) } };
    case "alert": return {
      ...market,
      alerts: { ...market.alerts, [action.coin]: { coin: action.coin, price: action.price, above: action.price > priceOf(market, action.coin), fired: false } },
    };
    case "clear": return { ...market, alerts: { ...market.alerts, [action.coin]: undefined } };
    case "push": return { ...market, push: { coin: action.coin, direction: action.direction, left: PUSH_TICKS } };
  }
}

export const total = (market: Market) => coins.reduce((sum, c) => sum + market.held[c.id] * priceOf(market, c.id), 0);
export const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
/** Percent change across the visible chart */
export const changeOf = (history: number[]) => (history[history.length - 1] / history[0] - 1) * 100;
