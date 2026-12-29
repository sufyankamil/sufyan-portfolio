"use client";

import { Button } from "@/components/ui/button";
import { openDemo, type DemoId } from "@/lib/demo";
import { Play } from "lucide-react";

/** Opens a demo from a server-rendered page. The page also needs <DemoDialog />. */
export default function DemoButton({ id }: { id: DemoId }) {
  return (
    <Button className="rounded-full" onClick={(e) => openDemo(id, e.currentTarget)}>
      <Play className="mr-2 h-4 w-4" aria-hidden="true" /> Try the live demo
    </Button>
  );
}
