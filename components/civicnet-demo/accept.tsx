import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Lock, MapPin, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Match } from "./matching";

/** The helper has offered. Accepting reveals the address and opens the chat. */
export function Accept({ helper, request }: { helper: Match; request: string }) {
  const [accepted, setAccepted] = useState(false);
  const status = useRef<HTMLDivElement>(null);

  // The button just pressed is gone, so move focus to what changed
  useEffect(() => {
    status.current?.focus({ preventScroll: true });
    status.current?.scrollIntoView({ block: "nearest" });
  }, [accepted]);

  return (
    <div className="flex flex-1 flex-col justify-center gap-5 p-5 sm:p-6">
      <div ref={status} tabIndex={-1} className="flex flex-wrap items-center justify-between gap-4 outline-none">
        <div className="min-w-0 flex-1 basis-64">
          <h3 className="text-xl font-bold leading-snug">
            {accepted ? `${helper.name} is on the way` : `${helper.name} has offered to help`}
          </h3>
          <p className="mt-1 text-sm sm:text-base">
            {accepted
              ? "Accepting shared your exact location and opened the chat."
              : "Until you accept, your address stays private and nobody can message you."}
          </p>
        </div>
        {!accepted && <Button className="h-11 w-full px-6 sm:w-auto" onClick={() => setAccepted(true)}>Accept {helper.name}</Button>}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel icon={MapPin} label={`What ${helper.name} sees on the map`}>
          <LocationMap exact={accepted} />
          <p className="mt-3 text-sm font-medium">{accepted ? "Your exact location" : "Only a rough area"}</p>
        </Panel>
        <Panel icon={MessageCircle} label="Your chat">
          {accepted ? (
            <ul className="space-y-3">
              <Message delay={0.2} mine>{request}</Message>
              <Message delay={0.9} from={helper.name}>Hi! I&apos;m {helper.km} km away and can help with that.</Message>
              <Message delay={1.6} mine>Great, thank you. See you soon!</Message>
            </ul>
          ) : (
            <div className="grid h-full min-h-40 place-content-center justify-items-center gap-2 text-center text-muted-foreground">
              <Lock className="h-7 w-7" aria-hidden="true" />
              <p className="text-sm">Opens when you accept</p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Panel({ icon: Icon, label, children }: { icon: typeof Lock; label: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="flex flex-col rounded-xl border bg-card p-4 sm:p-5">
      <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-5 w-5 text-primary" aria-hidden="true" /> {label}
      </p>
      <div className="flex-1">{children}</div>
    </section>
  );
}

function Message({ mine, from = "You", delay, children }: { mine?: boolean; from?: string; delay: number; children: React.ReactNode }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-sm [overflow-wrap:anywhere] ${mine ? "ml-auto rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted"}`}
    >
      <span className="sr-only">{from}: </span>{children}
    </motion.li>
  );
}

function LocationMap({ exact }: { exact: boolean }) {
  return (
    <svg viewBox="0 0 400 220" className="block w-full rounded-lg bg-muted" aria-hidden="true">
      <path d="M262 0h88l-22 72h-84z M0 150h96l20 70H0z" className="fill-emerald-600/25" />
      <g fill="none" className="stroke-background" strokeWidth="9" strokeLinecap="round">
        <path d="M-10 62 410 92 M-10 134 410 168 M84 -10 128 230 M214 -10 196 230 M330 -10 306 230" />
        <path d="M-10 20 150 14 M250 128 410 118" strokeWidth="5" />
      </g>
      <motion.circle cx="222" cy="118" className="fill-primary/20 stroke-primary" strokeWidth="2" strokeDasharray="6 6" initial={false} animate={{ r: exact ? 20 : 84 }} transition={{ duration: 0.6 }} />
      <motion.g initial={false} animate={{ opacity: exact ? 1 : 0, y: exact ? 0 : -24 }} transition={{ duration: 0.4, delay: exact ? 0.35 : 0 }}>
        <path d="M222 118c-14-18-20-27-20-37a20 20 0 0 1 40 0c0 10-6 19-20 37z" className="fill-primary" />
        <circle cx="222" cy="81" r="7.5" className="fill-background" />
      </motion.g>
    </svg>
  );
}
