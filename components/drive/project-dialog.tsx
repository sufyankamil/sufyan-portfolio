"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight, BookOpen, Check, ExternalLink, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { RefObject } from "react";
import { Landmark } from "./landmarks";
import type { DriveStop } from "./stops";

export function ProjectDialog({ stop, open, onOpenChange, onGoToProject, onDemo, returnFocus }: {
  stop: DriveStop | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGoToProject: () => void;
  onDemo: () => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const project = stop?.project;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="block max-h-[88svh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-card p-0 text-card-foreground [&>button]:right-3 [&>button]:top-3 [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-background [&>button]:p-2 [&>button]:text-foreground [&>button]:opacity-100"
        onCloseAutoFocus={(e) => {
          // Opened without a DialogTrigger, so return focus to the sign ourselves
          e.preventDefault();
          returnFocus.current?.focus({ preventScroll: true });
        }}
      >
        {stop && project && (
          <>
            <div className="drive relative h-44 overflow-hidden rounded-t-2xl bg-gradient-to-b from-[var(--sky-mid)] to-[var(--sky-low)] sm:h-72">
              {project.image ? (
                <Image src={project.image} alt={`${stop.name} app screens`} fill sizes="672px" className="object-cover" style={{ objectPosition: project.imagePosition ?? "top" }} />
              ) : (
                <svg viewBox="-480 20 1360 582" preserveAspectRatio="xMidYMax slice" className="h-full w-full" aria-hidden="true">
                  <Landmark id={stop.landmark} />
                </svg>
              )}
            </div>
            <div className="p-5 sm:p-8">
              <p className="text-sm text-muted-foreground">{project.context}</p>
              <DialogTitle className="mt-1 text-2xl font-bold leading-tight sm:text-3xl">{stop.name}</DialogTitle>
              <DialogDescription className="mt-3 text-base leading-relaxed text-foreground">{project.summary}</DialogDescription>
              <ul className="mt-5 space-y-3">
                {project.highlights.map((item) => (
                  <li key={item} className="flex gap-3 text-sm sm:text-base">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                {project.tags.map((tag) => <Badge key={tag} variant="secondary" className="font-medium">{tag}</Badge>)}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button className="rounded-full" onClick={onGoToProject}>
                  Go to this project
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Button>
                {project.demo && (
                  <Button variant="outline" className="rounded-full" onClick={onDemo}>
                    <Play className="mr-2 h-4 w-4" aria-hidden="true" />
                    Try the live demo
                  </Button>
                )}
                {project.caseStudy && (
                  <Button asChild variant="outline" className="rounded-full">
                    <Link href={project.caseStudy}>
                      <BookOpen className="mr-2 h-4 w-4" aria-hidden="true" />
                      Case study
                    </Link>
                  </Button>
                )}
                {project.link && (
                  <Button asChild variant="outline" className="rounded-full">
                    <a href={project.link.href} target="_blank" rel="noopener noreferrer">
                      {project.link.label}
                      <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
