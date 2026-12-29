import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { Score } from "../demo-parts";
import { examples, rank, read, type Match } from "./matching";

const SHOWN = 3;

export function Ask({ request, onChange, onChoose }: {
  request: string;
  onChange: (request: string) => void;
  onChoose: (match: Match) => void;
}) {
  const reading = read(request);
  const matches = reading ? rank(reading).slice(0, SHOWN) : [];

  return (
    <div className="grid flex-1 lg:grid-cols-[360px_1fr]">
      <form className="border-b p-5 sm:p-6 lg:border-b-0 lg:border-r" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="demo-request" className="text-sm font-semibold">What do you need help with?</label>
        <textarea
          id="demo-request"
          rows={2}
          maxLength={140}
          value={request}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2.5 block w-full resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <p className="mt-4 text-sm text-muted-foreground">Type your own, or try one of these:</p>
        <div className="mt-2 flex flex-col items-start gap-2">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              aria-pressed={example === request}
              onClick={() => onChange(example)}
              className={`rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${example === request ? "border-primary bg-primary/10" : ""}`}
            >
              {example}
            </button>
          ))}
        </div>
      </form>

      <div className="p-5 sm:p-6">
        <p className="sr-only" aria-live="polite">
          {reading && `${reading.category}, ${reading.urgency} urgency. Best match: ${matches[0].name}, ${matches[0].score}%`}
        </p>
        {reading ? (
          <>
            <h3 className="text-base font-bold">What the app understood</h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-[auto_auto_1fr] sm:gap-x-8">
              <Fact label="Category">{reading.category}</Fact>
              <Fact label="Urgency">{reading.urgency}</Fact>
              <Fact label="Bring along" className="col-span-2 sm:col-span-1">{reading.tools.join(", ")}</Fact>
            </dl>

            <h3 className="mt-6 text-base font-bold">Best neighbours for this</h3>
            <p className="text-sm text-muted-foreground">This demo ranks by skill and distance. The more urgent it is, the more distance counts.</p>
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
                      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                        {match.reasons.map((reason) => (
                          <li key={reason.text} className={`flex items-start gap-1.5 text-sm ${reason.good ? "" : "text-muted-foreground"}`}>
                            {reason.good
                              ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                              : <Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                            {reason.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button className="w-full rounded-full sm:w-auto" variant={i === 0 ? "default" : "outline"} onClick={() => onChoose(match)}>
                      Ask {match.name}
                    </Button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </>
        ) : (
          <div className="grid h-full min-h-48 place-content-center text-center">
            <h3 className="text-base font-bold">{request.trim() ? "The demo doesn't know those words" : "Describe what you need"}</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {request.trim()
                ? "The real app uses AI to understand any request. This demo only knows common ones, such as moving, repairs, tutoring or shopping."
                : "Your matches will show up here as you type."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Fact({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}
