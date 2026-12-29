import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Check, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Pieces shared by the demos

/** Calls onTick with the seconds since the last frame while running. */
export function useTicker(running: boolean, onTick: (seconds: number) => void) {
  const latest = useRef(onTick);
  useEffect(() => {
    latest.current = onTick;
  });
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // Never backwards (the first frame can be stamped before the loop began), and
      // capped so nothing leaps ahead after the tab was in the background
      latest.current(Math.min(Math.max(now - last, 0) / 1000, 0.1));
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running]);
}

/** Playing at first, except for people who prefer reduced motion. */
export const usePlaying = () => useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/** For the start of a new step: the button just pressed is gone, so focus moves here. */
export function useStepFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return ref;
}

export const good = "font-semibold text-emerald-700 dark:text-emerald-300";
export const bad = "font-semibold text-red-700 dark:text-red-300";

export function DemoHeader({ title, description, steps = [], step = 0, onRestart }: {
  title: string;
  description: string;
  /** Leave out for a demo with a single screen */
  steps?: string[];
  step?: number;
  onRestart?: () => void;
}) {
  return (
    <div className="border-b px-5 py-4 pr-14 sm:px-6">
      <DialogTitle className="text-xl font-bold leading-tight sm:text-2xl">{title}</DialogTitle>
      <DialogDescription className="mt-1 text-sm">{description}</DialogDescription>
      {steps.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <ol className="flex items-center gap-4 whitespace-nowrap text-sm font-semibold sm:gap-5">
          {steps.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined} className={`flex items-center gap-2 ${i === step ? "" : "text-muted-foreground"}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${i <= step ? "bg-primary text-primary-foreground" : "border-2 border-border"}`}>
                {i < step ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>
        {step > 0 && (
          <Button size="sm" variant="ghost" className="-ml-3 h-8 sm:ml-0" onClick={onRestart}>
            <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" /> Start over
          </Button>
        )}
      </div>}
    </div>
  );
}

export function Score({ value }: { value: number }) {
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="none" strokeWidth="6" className="stroke-muted" />
        <circle
          cx="32" cy="32" r="27" fill="none" strokeWidth="6" strokeLinecap="round" pathLength="100"
          strokeDasharray={`${value} 100`}
          className="stroke-primary transition-[stroke-dasharray] duration-500 motion-reduce:transition-none"
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-extrabold tabular-nums">
        {value}%<span className="sr-only"> match</span>
      </span>
    </div>
  );
}

/** A map marker with its name. */
export function Pin({ at: [x, y], label, active, below }: { at: readonly [number, number]; label: string; active?: boolean; below?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={active ? 12 : 9} fill="var(--stop)" stroke="var(--route)" strokeWidth="4" />
      {/* Names on the right side of the map run left, so its edge doesn't cut them off */}
      <text x={x > 500 ? x + 22 : x} y={y + (below ? 34 : -22)} textAnchor={x > 500 ? "end" : "middle"} fontSize="19" fontWeight="700" fill="var(--label)" stroke="var(--land)" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
        {label}
      </text>
    </g>
  );
}
