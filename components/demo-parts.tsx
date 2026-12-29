import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Check, RotateCcw } from "lucide-react";

// Pieces shared by the step-by-step demos

export function DemoHeader({ title, description, steps, step, onRestart }: {
  title: string;
  description: string;
  steps: string[];
  step: number;
  onRestart: () => void;
}) {
  return (
    <div className="border-b px-5 py-4 pr-14 sm:px-6">
      <DialogTitle className="text-xl font-bold leading-tight sm:text-2xl">{title}</DialogTitle>
      <DialogDescription className="mt-1 text-sm">{description}</DialogDescription>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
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
      </div>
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
