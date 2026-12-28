import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Check, GraduationCap, School } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Interest, Match } from "./matching";

const stages = ["Applied", "Documents", "Interview", "Offer", "Place confirmed"];
const DONE = stages.length - 1;
const times = ["Monday, 10:00", "Tuesday, 14:00"];

/** Stage = the last one completed. The two sides take turns to move it on. */
export function Application({ university, interest }: { university: Match; interest: Interest }) {
  const [stage, setStage] = useState(0);
  const [time, setTime] = useState(times[0]);
  const action = useRef<HTMLDivElement>(null);

  // The button just pressed is gone, so move focus on to whoever acts next
  useEffect(() => {
    action.current?.focus({ preventScroll: true });
    action.current?.scrollIntoView({ block: "nearest" });
  }, [stage]);

  const next = () => setStage((s) => s + 1);
  const turn = stage === DONE ? null : stage % 2 === 0 ? "school" : "student";

  const student = [
    { title: "Application sent", text: `${university.name} is checking your documents.` },
    { title: "Your documents are approved", text: "Choose a time for your interview." },
    { title: "Interview booked", text: `${time}. The university will decide after you meet.` },
    { title: "You have an offer", text: `${university.name} would like you to join its ${interest} course.` },
    { title: "Your place is confirmed", text: `See you at ${university.name}.` },
  ][stage];

  const school = [
    { title: "New application from Noor", text: `${interest} course. Passport and grades attached.` },
    { title: "Waiting for Noor", text: "Noor is choosing an interview time." },
    { title: "Interview finished", text: `Noor's interview (${time}) went well.` },
    { title: "Waiting for Noor", text: "The offer has been sent." },
    { title: "Noor has accepted", text: "One more student enrolled." },
  ][stage];

  return (
    <div className="flex flex-1 flex-col justify-center p-5 sm:p-6">
      <ol className="grid grid-cols-5">
        {stages.map((label, i) => (
          <li key={label} className="relative flex flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span className="absolute right-[calc(50%+1rem)] top-[14px] h-1 w-[calc(100%-2rem)] bg-muted" aria-hidden="true">
                <motion.span className="block h-full origin-left bg-primary" initial={false} animate={{ scaleX: i <= stage ? 1 : 0 }} transition={{ duration: 0.4 }} />
              </span>
            )}
            <span className={`relative grid h-8 w-8 place-items-center rounded-full text-sm font-bold transition-colors ${i <= stage ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {i <= stage ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className={`text-[11px] font-medium leading-tight sm:text-sm ${i <= stage ? "" : "text-muted-foreground"}`}>
              {label}
              {i <= stage && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-center text-sm font-medium sm:text-base" aria-live="polite">
        {turn === "school" && "You're now the university. Press the button on its side."}
        {turn === "student" && "Now you're Noor, the student. Press a button on that side."}
        {turn === null && "All done. Both sides followed the same application from start to finish."}
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Side icon={GraduationCap} label="What the student sees" active={turn === "student"} {...student} actionRef={turn === "student" ? action : undefined}>
          {stage === 1 && times.map((t) => (
            <Button key={t} variant="outline" className="h-11 flex-1 border-primary" onClick={() => { setTime(t); next(); }}>{t}</Button>
          ))}
          {stage === 3 && <Button className="h-11 flex-1" onClick={next}>Accept offer</Button>}
        </Side>
        <Side icon={School} label="What the university sees" active={turn === "school"} {...school} actionRef={turn === "school" ? action : undefined}>
          {stage === 0 && <Button className="h-11 flex-1" onClick={next}>Approve documents</Button>}
          {stage === 2 && <Button className="h-11 flex-1" onClick={next}>Send offer</Button>}
        </Side>
      </div>
    </div>
  );
}

function Side({ icon: Icon, label, title, text, active, actionRef, children }: {
  icon: typeof School;
  label: string;
  title: string;
  text: string;
  active: boolean;
  actionRef?: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}) {
  return (
    <section
      ref={actionRef}
      tabIndex={-1}
      aria-label={label}
      className={`flex flex-col rounded-xl border-2 bg-card p-5 outline-none transition-colors md:min-h-[270px] ${active ? "border-primary" : "border-border"}`}
    >
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-5 w-5 text-primary" aria-hidden="true" /> {label}
      </p>
      <motion.div key={title + text} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mt-4">
        <h3 className="text-xl font-bold leading-snug">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed sm:text-base">{text}</p>
      </motion.div>
      {active && <div className="mt-auto flex flex-wrap gap-2 pt-5">{children}</div>}
    </section>
  );
}
