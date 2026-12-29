"use client";

import { MotionConfig } from "framer-motion";
import { useState } from "react";
import { DemoHeader } from "../demo-parts";
import { Accept } from "./accept";
import { Ask } from "./ask";
import { examples, type Match } from "./matching";

export default function CivicnetDemo() {
  const [request, setRequest] = useState(examples[0]);
  const [helper, setHelper] = useState<Match | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(720px,92svh)]">
        <DemoHeader
          title="Neighbour matching demo"
          description="A small simulation of CivicNet. The neighbours are made up, and a word list stands in for the AI. Nothing you type is sent anywhere."
          steps={["Ask for help", "Accept a helper"]}
          step={helper ? 1 : 0}
          onRestart={() => setHelper(null)}
        />
        {helper ? <Accept helper={helper} request={request.trim()} /> : <Ask request={request} onChange={setRequest} onChoose={setHelper} />}
      </div>
    </MotionConfig>
  );
}
