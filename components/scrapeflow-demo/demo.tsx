"use client";

import { Button } from "@/components/ui/button";
import { Check, Download, FileSpreadsheet, Filter, Globe, Loader2, MousePointerClick, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { DemoHeader, useStepFocus } from "../demo-parts";
import { fields, MAX_PRICE, products, run, show, toCsv, type Field, type Workflow } from "./shop";

/** Milliseconds each step of a run takes */
const STEP_TIME = 800;
const STEPS = 4;

export default function ScrapeflowDemo() {
  const [workflow, setWorkflow] = useState<Workflow>({ fields: ["name", "price"], maxPrice: 500, inStock: false });
  /** Steps finished in this run; null while building */
  const [progress, setProgress] = useState<number | null>(null);
  const running = progress !== null && progress < STEPS;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setProgress((p) => (p ?? 0) + 1), STEP_TIME);
    return () => clearTimeout(timer);
  }, [running, progress]);

  const toggle = (field: Field) =>
    setWorkflow((w) => ({ ...w, fields: w.fields.includes(field) ? w.fields.filter((f) => f !== field) : [...w.fields, field] }));

  return (
    <div className="flex max-h-[92svh] flex-col overflow-y-auto lg:h-[min(740px,92svh)]">
      <DemoHeader
        title="Web scraping workflow demo"
        description="A small simulation of the idea behind ScrapeFlow. The shop is made up and no real website is visited."
        steps={["Build the workflow", "Get the data"]}
        step={progress === null ? 0 : 1}
        onRestart={() => setProgress(null)}
      />
      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0 bg-muted/40 p-4 sm:p-6 lg:min-h-0 lg:overflow-y-auto">
          {progress === null ? <ShopPage chosen={workflow.fields} onToggle={toggle} /> : <Results workflow={workflow} progress={progress} />}
        </div>
        <div className="border-t p-5 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
          <Steps workflow={workflow} progress={progress} onChange={setWorkflow} onToggle={toggle} />
          {progress === null && (
            <>
              <Button className="mt-5 h-11 w-full" disabled={!workflow.fields.length} onClick={() => setProgress(0)}>
                <Play aria-hidden="true" /> Run the workflow
              </Button>
              {!workflow.fields.length && <p className="mt-2 text-sm">Choose at least one thing to collect.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** The page being scraped. Clicking a value anywhere selects that value on every product. */
function ShopPage({ chosen, onToggle }: { chosen: Field[]; onToggle: (field: Field) => void }) {
  return (
    <>
      <p className="mb-3 text-sm font-medium">Click a name, price, rating or stock label to collect it from every product.</p>
      <div className="overflow-hidden rounded-xl border bg-card">
        <p className="flex items-center gap-2 border-b px-4 py-2.5 text-sm text-muted-foreground">
          <Globe className="h-4 w-4" aria-hidden="true" /> desk-shop.example
        </p>
        <ul className="grid grid-cols-2 gap-px bg-border">
          {products.map((p, i) => (
            <li key={p.name} className="flex flex-col items-start gap-1 bg-card p-3 sm:p-4">
              {fields.map((f) => {
                const on = chosen.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    // The workflow's own checkboxes do the same job, so the keyboard stops here once per field
                    tabIndex={i === 0 ? 0 : -1}
                    aria-pressed={on}
                    onClick={() => onToggle(f.id)}
                    className={`rounded px-1.5 py-0.5 text-left text-sm outline-2 outline-offset-0 focus-visible:ring-2 focus-visible:ring-ring ${f.id === "name" ? "font-bold" : ""} ${on ? "bg-primary/10 outline outline-primary" : "outline-dashed outline-1 outline-border hover:outline-primary"}`}
                  >
                    {f.id === "rating" ? `${p.rating} out of 5` : show(p, f.id)}
                  </button>
                );
              })}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Steps({ workflow, progress, onChange, onToggle }: { workflow: Workflow; progress: number | null; onChange: (w: Workflow) => void; onToggle: (f: Field) => void }) {
  const building = progress === null;
  return (
    <ol className="relative space-y-3">
      <Step index={0} progress={progress} icon={Globe} title="Open the page">
        <p className="text-sm text-muted-foreground">desk-shop.example</p>
      </Step>
      <Step index={1} progress={progress} icon={MousePointerClick} title="Collect">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {fields.map((f) => (
            <label key={f.id} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" disabled={!building} checked={workflow.fields.includes(f.id)} onChange={() => onToggle(f.id)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
              {f.label}
            </label>
          ))}
        </div>
      </Step>
      <Step index={2} progress={progress} icon={Filter} title="Keep only">
        <label className="block text-sm">
          <span className="flex justify-between">Price up to <strong className="tabular-nums">AED {workflow.maxPrice}</strong></span>
          <input type="range" min={50} max={MAX_PRICE} step={50} disabled={!building} value={workflow.maxPrice} onChange={(e) => onChange({ ...workflow, maxPrice: Number(e.target.value) })} className="mt-2 w-full accent-[hsl(var(--primary))]" />
        </label>
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" disabled={!building} checked={workflow.inStock} onChange={(e) => onChange({ ...workflow, inStock: e.target.checked })} className="h-4 w-4 accent-[hsl(var(--primary))]" />
          In stock
        </label>
      </Step>
      <Step index={3} progress={progress} icon={FileSpreadsheet} title="Save as a spreadsheet">
        <p className="text-sm text-muted-foreground">CSV file</p>
      </Step>
    </ol>
  );
}

function Step({ index, progress, icon: Icon, title, children }: { index: number; progress: number | null; icon: typeof Globe; title: string; children: React.ReactNode }) {
  const done = progress !== null && progress > index;
  const active = progress === index;
  return (
    <li className={`rounded-xl border bg-card p-4 transition-colors ${active ? "border-primary bg-primary/10" : ""}`}>
      <div className="mb-2 flex items-center gap-2.5">
        <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
        <h3 className="flex-1 text-sm font-bold">{title}</h3>
        {active && <Loader2 className="h-4 w-4 animate-spin text-primary motion-reduce:animate-none" aria-label="Running" />}
        {done && <Check className="h-4 w-4 text-primary" aria-label="Done" />}
      </div>
      {children}
    </li>
  );
}

function Results({ workflow, progress }: { workflow: Workflow; progress: number }) {
  const heading = useStepFocus<HTMLHeadingElement>();
  const kept = run(workflow);
  const columns = fields.filter((f) => workflow.fields.includes(f.id));
  const filtered = progress >= 3;
  const finished = progress >= STEPS;

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(kept, workflow.fields)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "scrapeflow-demo.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h3 ref={heading} tabIndex={-1} aria-live="polite" className="text-xl font-bold outline-none">
          {progress === 0 ? "Opening the page" : progress === 1 ? "Collecting the data" : !filtered ? `Found ${products.length} products` : `Kept ${kept.length} of ${products.length} products`}
        </h3>
        {finished && kept.length > 0 && (
          <Button onClick={download}><Download aria-hidden="true" /> Download CSV</Button>
        )}
      </div>
      {progress >= 2 && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                {columns.map((c) => <th key={c.id} className="whitespace-nowrap px-2.5 py-3 font-medium sm:px-4">{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {(filtered ? kept : products).map((p) => (
                <tr key={p.name} className={`border-b last:border-0 ${!filtered && !kept.includes(p) ? "text-muted-foreground line-through" : ""}`}>
                  {columns.map((c) => <td key={c.id} className="whitespace-nowrap px-2.5 py-3 tabular-nums sm:px-4">{show(p, c.id)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered && !kept.length && <p className="p-4 text-sm">Nothing matched. Start over and raise the price limit.</p>}
        </div>
      )}
    </>
  );
}
