"use client";

import { useScroll } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { projectCardId, showProject } from "@/lib/show-project";
import { openDemo } from "@/lib/demo";
import "./drive.css";
import { DriveDefs, Landmark } from "./landmarks";
import { ProjectDialog } from "./project-dialog";
import { Car, FarSkyline, MainScene, MidSkyline } from "./scenery";
import { stops, type DriveStop } from "./stops";

/** Scene units of scrolling per unit driven. Higher = slower car. */
const SCROLL_PER_UNIT = 0.95;
/** Top speed in scene units per second, however hard the visitor scrolls. */
const MAX_SPEED = 540;

const PARK_OFFSET = 60; // the car parks slightly before the middle of a landmark
const keyframes = [0, ...stops.map((s) => s.x - PARK_OFFSET)];
const END = keyframes[keyframes.length - 1];
const TRACK = END + 160; // extra scroll at the end so the last stop can be read

/** Scroll progress to road position, slowing down around every stop. */
function roadPosition(progress: number) {
  const raw = Math.min(Math.max(progress, 0) * TRACK, END);
  let i = 1;
  while (i < keyframes.length - 1 && keyframes[i] < raw) i++;
  const from = keyframes[i - 1];
  const span = keyframes[i] - from;
  const t = (raw - from) / span;
  const eased = t * t * (3 - 2 * t);
  return from + span * (0.45 * t + 0.55 * eased);
}

function goToSection(id: string) {
  if (window.scrollToSection) window.scrollToSection(`#${id}`);
  else document.getElementById(id)?.scrollIntoView();
}

function StopSign({ stop, active, onOpen, onFocus, className = "" }: {
  stop: DriveStop;
  active: boolean;
  onOpen: (trigger: HTMLButtonElement) => void;
  onFocus?: (e: React.FocusEvent<HTMLButtonElement>) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget)}
      onFocus={onFocus}
      aria-haspopup={stop.project ? "dialog" : undefined}
      className={`group block rounded-xl border-2 bg-card p-4 text-left text-card-foreground shadow-lg transition-colors duration-500 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${active ? "border-primary" : "border-border"} ${className}`}
    >
      <span className="block text-lg font-bold leading-tight lg:text-xl">{stop.name}</span>
      <span className="mt-1 block text-sm text-muted-foreground">{stop.sign}</span>
      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
        {stop.project ? "View project" : "Get in touch"}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </button>
  );
}

const STARS = Array.from({ length: 60 }, (_, i) => [(i * i * 31 + i * 17 + 7) % 101, (i * i * i * 13 + i * 29 + 5) % 47, i % 6 === 0 ? 3 : 2]);

export default function DubaiDrive() {
  const trackRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const openedFrom = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState<DriveStop | null>(null);
  const [open, setOpen] = useState(false);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let position = roadPosition(scrollYProgress.get());
    const wheels = carRef.current?.querySelectorAll("[data-wheel]") ?? [];

    const draw = () => {
      const shift = (el: HTMLElement | null, rate: number) => {
        if (el) el.style.transform = `translate3d(calc(var(--u) * ${(-position * rate).toFixed(2)}), 0, 0)`;
      };
      shift(farRef.current, 0.18);
      shift(midRef.current, 0.42);
      shift(mainRef.current, 1);
      wheels.forEach((w) => w.setAttribute("transform", `rotate(${((position / 19) * 57.3) % 360})`));
      if (introRef.current) {
        const opacity = Math.max(0, 1 - position / 320);
        introRef.current.style.opacity = String(opacity);
        introRef.current.style.visibility = opacity === 0 ? "hidden" : "visible";
      }
      setActive(stops.findIndex((s) => Math.abs(position - (s.x - PARK_OFFSET)) < 260));
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const gap = roadPosition(scrollYProgress.get()) - position;
      if (Math.abs(gap) < 0.3) {
        position += gap;
        frame = 0;
      } else {
        const eased = gap * (1 - Math.exp(-5 * dt));
        position += Math.sign(gap) * Math.min(Math.abs(eased), MAX_SPEED * dt);
        frame = requestAnimationFrame(tick);
      }
      draw();
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    draw();
    start();
    const unsubscribe = scrollYProgress.on("change", start);
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
    };
  }, [scrollYProgress]);

  // Signs further along the road are off screen, so tabbing to one drives there.
  const driveTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const distance = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (keyframes[index + 1] / TRACK) * distance, behavior: "smooth" });
  }, []);

  const openStop = (stop: DriveStop, trigger: HTMLButtonElement) => {
    if (!stop.project) return goToSection("contact");
    openedFrom.current = trigger;
    setSelected(stop);
    setOpen(true);
  };

  const intro = (
    <>
      <h2 className="text-4xl font-bold tracking-tight md:text-5xl xl:text-6xl">A drive through my projects</h2>
      <p className="mt-4 text-base text-muted-foreground md:text-lg motion-reduce:hidden">
        Scroll to drive across Dubai. Each landmark is something I&apos;ve built.
      </p>
    </>
  );

  return (
    <section id="drive" aria-label="Featured projects" className="drive relative bg-background text-foreground">
      <DriveDefs />

      {/* The drive */}
      <div ref={trackRef} className="relative motion-reduce:hidden" style={{ height: `calc(max(100svh, 560px) + var(--u) * ${TRACK * SCROLL_PER_UNIT})` }}>
        <div className="sticky top-0 h-svh min-h-[560px] overflow-clip bg-gradient-to-b from-background via-[var(--sky-mid)] via-45% to-[var(--sky-low)] to-75%">
          <div className="absolute inset-0 hidden dark:block" aria-hidden="true">
            {STARS.map(([x, y, size], i) => (
              <span key={i} className={`absolute rounded-full bg-white ${i % 4 ? "opacity-50" : "animate-pulse"}`} style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }} />
            ))}
          </div>

          {/* Everything in here is positioned relative to the car */}
          <div className="absolute left-[36%] top-0 lg:left-[40%]">
            <div ref={farRef} className="absolute will-change-transform"><FarSkyline /></div>
            <div ref={midRef} className="absolute will-change-transform"><MidSkyline /></div>
            <div ref={mainRef} className="absolute will-change-transform">
              <MainScene />
              <ol>
                {stops.map((stop, i) => (
                  <li
                    key={stop.landmark}
                    className="absolute flex w-[200px] flex-col items-center [--sign:-45] lg:w-[240px] lg:[--sign:235]"
                    style={{ left: `calc(var(--u) * (${stop.x} + var(--sign)))`, bottom: "calc(var(--u) * -704)" }}
                  >
                    <StopSign
                      stop={stop}
                      active={i === active}
                      onOpen={(trigger) => openStop(stop, trigger)}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(":focus-visible") && i !== active) driveTo(i);
                      }}
                      className="w-full"
                    />
                    <span className="flex w-1/2 justify-between" aria-hidden="true">
                      <span className="w-1.5 bg-[var(--metal-b)]" style={{ height: "calc(var(--u) * 62)" }} />
                      <span className="w-1.5 bg-[var(--metal-b)]" style={{ height: "calc(var(--u) * 62)" }} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div ref={carRef} className="pointer-events-none absolute" style={{ left: "calc(var(--u) * -110)", top: "calc(var(--u) * 742)", width: "calc(var(--u) * 460)", height: "calc(var(--u) * 100)" }}>
              <Car />
            </div>
          </div>

          <div ref={introRef} className="pointer-events-none absolute inset-x-0 top-24 px-6 lg:left-[5%] lg:right-auto lg:top-[20%] lg:w-[30%] lg:px-0">
            {intro}
          </div>

          <button
            type="button"
            onClick={() => goToSection("about")}
            className="absolute bottom-7 right-4 inline-flex h-11 items-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:right-8"
          >
            Skip the drive
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Reduced motion: the same stops, standing still */}
      <div className="container mx-auto hidden px-4 py-24 motion-reduce:block">
        {intro}
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stops.map((stop) => (
            <li key={stop.landmark} className="flex flex-col">
              <svg viewBox="-60 60 520 540" className="block w-full rounded-t-xl bg-gradient-to-b from-[var(--sky-mid)] to-[var(--sky-low)]" aria-hidden="true">
                <Landmark id={stop.landmark} />
              </svg>
              <StopSign stop={stop} active={false} onOpen={(trigger) => openStop(stop, trigger)} className="w-full rounded-t-none" />
            </li>
          ))}
        </ul>
      </div>

      <ProjectDialog
        stop={selected}
        open={open}
        onOpenChange={setOpen}
        returnFocus={openedFrom}
        onGoToProject={() => {
          const id = selected?.project?.id;
          if (id === undefined) return;
          // Closing hands focus to the card, so keyboard users land there too
          openedFrom.current = document.getElementById(projectCardId(id)) ?? openedFrom.current;
          setOpen(false);
          showProject(id);
        }}
        onDemo={() => {
          const demo = selected?.project?.demo;
          if (!demo) return;
          // The demo takes focus now and hands it back to the sign when it closes
          const sign = openedFrom.current;
          openedFrom.current = null;
          setOpen(false);
          openDemo(demo, sign);
        }}
      />
    </section>
  );
}
