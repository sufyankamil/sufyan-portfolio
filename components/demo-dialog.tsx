"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { onOpenDemo, type DemoId } from "@/lib/demo";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const loading = () => <DialogTitle className="p-6 text-base font-medium">Loading the demo…</DialogTitle>;

// Each demo is only downloaded when someone opens it
const demos = {
  transit: dynamic(() => import("./transit-demo/demo"), { ssr: false, loading }),
  pathways: dynamic(() => import("./pathways-demo/demo"), { ssr: false, loading }),
  civicnet: dynamic(() => import("./civicnet-demo/demo"), { ssr: false, loading }),
  rider: dynamic(() => import("./rider-demo/demo"), { ssr: false, loading }),
  portal: dynamic(() => import("./portal-demo/demo"), { ssr: false, loading }),
  scrapeflow: dynamic(() => import("./scrapeflow-demo/demo"), { ssr: false, loading }),
  crypto: dynamic(() => import("./crypto-demo/demo"), { ssr: false, loading }),
  donor: dynamic(() => import("./donor-demo/demo"), { ssr: false, loading }),
};

export default function DemoDialog() {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState<DemoId>("transit");
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(
    () =>
      onOpenDemo((request) => {
        trigger.current = request.trigger;
        setId(request.id);
        setOpen(true);
      }),
    []
  );

  const Demo = demos[id];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="block w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden rounded-2xl p-0 [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-background [&>button]:p-1.5 [&>button]:opacity-100"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <Demo />
      </DialogContent>
    </Dialog>
  );
}
