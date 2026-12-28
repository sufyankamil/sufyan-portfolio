import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Minus } from "lucide-react";
import { areas, BUDGET, interests, money, rank, type Area, type Match, type Preferences } from "./matching";

const SHOWN = 3;

export function Finder({ preferences, onChange, onApply }: {
  preferences: Preferences;
  onChange: (preferences: Preferences) => void;
  onApply: (match: Match) => void;
}) {
  const matches = rank(preferences).slice(0, SHOWN);
  const set = (change: Partial<Preferences>) => onChange({ ...preferences, ...change });

  return (
    <div className="grid flex-1 lg:grid-cols-[320px_1fr]">
      <form className="space-y-6 border-b p-5 sm:p-6 lg:border-b-0 lg:border-r" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend className="text-sm font-semibold">What do you want to study?</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {interests.map((interest) => (
              <label key={interest} className="cursor-pointer">
                <input
                  type="radio"
                  name="demo-interest"
                  className="peer sr-only"
                  checked={preferences.interest === interest}
                  onChange={() => set({ interest })}
                />
                <span className="block rounded-lg border px-3 py-2.5 text-center text-sm font-medium transition-colors hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                  {interest}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="demo-budget" className="flex items-baseline justify-between gap-3 text-sm font-semibold">
            Yearly budget
            <span className="text-base tabular-nums text-primary">{money(preferences.budget)}</span>
          </label>
          <input
            id="demo-budget"
            type="range"
            {...BUDGET}
            value={preferences.budget}
            aria-valuetext={money(preferences.budget)}
            onChange={(e) => set({ budget: Number(e.target.value) })}
            className="mt-3 h-6 w-full cursor-pointer accent-[hsl(var(--primary))]"
          />
        </div>

        <div>
          <label htmlFor="demo-area" className="text-sm font-semibold">Where do you live?</label>
          <div className="relative mt-2.5">
            <select
              id="demo-area"
              value={preferences.area}
              onChange={(e) => set({ area: e.target.value as Area })}
              className="w-full appearance-none rounded-lg border border-input bg-background py-2.5 pl-3 pr-10 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            >
              {areas.map((area) => <option key={area}>{area}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          </div>
        </div>
      </form>

      <div className="p-5 sm:p-6">
        <h3 className="text-base font-bold">Your top {SHOWN} matches</h3>
        <p className="text-sm text-muted-foreground">Change any answer and watch the order update.</p>
        <p className="sr-only" aria-live="polite">Best match: {matches[0].name}, {matches[0].score}%</p>
        <ul className="relative mt-4 space-y-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {matches.map((match, i) => (
              <motion.li
                key={match.id}
                layout
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
                className={`flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border bg-card p-4 sm:flex-nowrap ${i === 0 ? "border-primary" : ""}`}
              >
                <Score value={match.score} />
                <div className="min-w-0 flex-1 basis-40">
                  <h4 className="font-bold leading-snug">{match.name}</h4>
                  <ul className="mt-1.5 space-y-1">
                    {match.reasons.map((reason, r) => (
                      <li key={r} className={`flex items-start gap-2 text-sm ${reason.good ? "" : "text-muted-foreground"}`}>
                        {reason.good
                          ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                          : <Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                        {reason.text}
                      </li>
                    ))}
                  </ul>
                </div>
                <Button className="w-full rounded-full sm:w-auto" variant={i === 0 ? "default" : "outline"} onClick={() => onApply(match)}>
                  Apply<span className="sr-only"> to {match.name}</span>
                </Button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}

function Score({ value }: { value: number }) {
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
