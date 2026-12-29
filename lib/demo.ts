import { count } from "./stats";

export type DemoId = "transit" | "pathways" | "civicnet" | "rider" | "portal" | "scrapeflow" | "crypto" | "donor";

interface Request {
  id: DemoId;
  /** Gets focus back when the demo closes */
  trigger: HTMLElement | null;
}

const EVENT = "portfolio:open-demo";

export function openDemo(id: DemoId, trigger: HTMLElement | null) {
  count(`demo-${id}`);
  window.dispatchEvent(new CustomEvent<Request>(EVENT, { detail: { id, trigger } }));
}

export function onOpenDemo(handler: (request: Request) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<Request>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
