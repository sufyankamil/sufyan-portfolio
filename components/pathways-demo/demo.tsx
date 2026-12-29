"use client";

import { MotionConfig } from "framer-motion";
import { useState } from "react";
import { DemoHeader } from "../demo-parts";
import { Application } from "./application";
import { Finder } from "./finder";
import type { Match, Preferences } from "./matching";

export default function PathwaysDemo() {
  const [preferences, setPreferences] = useState<Preferences>({ interest: "Computing", budget: 50000, area: "Downtown" });
  const [chosen, setChosen] = useState<Match | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(680px,92svh)]">
        <DemoHeader
          title="University matching demo"
          description="A small simulation of the idea behind Pathways DXB. The universities and fees are made up, and a simple score stands in for the AI."
          steps={["Find a match", "Apply and track"]}
          step={chosen ? 1 : 0}
          onRestart={() => setChosen(null)}
        />
        {chosen ? (
          <Application university={chosen} interest={preferences.interest} />
        ) : (
          <Finder preferences={preferences} onChange={setPreferences} onApply={setChosen} />
        )}
      </div>
    </MotionConfig>
  );
}
