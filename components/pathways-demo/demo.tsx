"use client";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MotionConfig } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Application } from "./application";
import { Finder } from "./finder";
import type { Match, Preferences } from "./matching";

const steps = ["Find a match", "Apply and track"];

export default function PathwaysDemo() {
  const [preferences, setPreferences] = useState<Preferences>({ interest: "Computing", budget: 50000, area: "Downtown" });
  const [chosen, setChosen] = useState<Match | null>(null);
  const step = chosen ? 1 : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(680px,92svh)]">
        <div className="border-b px-5 py-4 pr-14 sm:px-6">
          <DialogTitle className="text-xl font-bold leading-tight sm:text-2xl">University matching demo</DialogTitle>
          <DialogDescription className="mt-1 text-sm">
            A small simulation of the idea behind Pathways DXB. The universities and fees are made up, and a simple score stands in for the AI.
          </DialogDescription>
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
            {chosen && (
              <Button size="sm" variant="ghost" className="-ml-3 h-8 sm:ml-0" onClick={() => setChosen(null)}>
                <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" /> Start over
              </Button>
            )}
          </div>
        </div>
        {chosen ? (
          <Application university={chosen} interest={preferences.interest} />
        ) : (
          <Finder preferences={preferences} onChange={setPreferences} onApply={setChosen} />
        )}
      </div>
    </MotionConfig>
  );
}
