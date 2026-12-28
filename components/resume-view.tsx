"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { resume } from "@/lib/resume";
import { Award, Briefcase, Code, GraduationCap } from "lucide-react";

function BulletList({ items }: { items: string[] }) {
  return (
    <div className="space-y-2.5 text-muted-foreground text-sm leading-relaxed">
      {items.map((item) => (
        <div key={item} className="flex items-start gap-2.5">
          <span className="text-primary mt-1 select-none font-bold">•</span>
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

function ResumeCard({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <Card className="border border-border/40 bg-card/45 backdrop-blur-md rounded-2xl hover:border-primary/20 transition-all duration-300">
      <CardContent className={className}>{children}</CardContent>
    </Card>
  );
}

export default function ResumeView() {
  const { education } = resume;
  return (
    <div className="space-y-8 py-4 text-left">
      {/* Contact Information */}
      <div className="border-b border-border/20 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
            {resume.name}
          </h2>
          <p className="text-muted-foreground text-sm font-semibold tracking-wide mt-1 uppercase">{resume.headline}</p>
        </div>
        <div className="text-sm text-muted-foreground md:text-right space-y-0.5">
          {resume.contact.map(({ text }) => <p key={text}>{text}</p>)}
        </div>
      </div>

      {/* Work Experience */}
      <div>
        <h3 className="text-xl font-bold mb-5 flex items-center gap-3">
          <Briefcase className="h-5 w-5 text-primary" /> Work Experience
        </h3>
        <div className="space-y-6">
          {resume.experience.map((job) => (
            <ResumeCard key={job.company} className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <div>
                  <h4 className="text-xl font-bold leading-none">{job.title}</h4>
                  <p className="text-primary font-semibold text-sm mt-1.5">{job.company}</p>
                </div>
                <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/10 rounded-full px-3 py-0.5 text-[10px] font-mono">
                  {job.period}
                </Badge>
              </div>
              <BulletList items={job.achievements} />
            </ResumeCard>
          ))}
        </div>
      </div>

      {/* Education */}
      <div>
        <h3 className="text-xl font-bold mb-5 flex items-center gap-3">
          <GraduationCap className="h-5 w-5 text-primary" /> Education
        </h3>
        <ResumeCard className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h4 className="text-xl font-bold leading-none">{education.degree}</h4>
              <p className="text-primary font-semibold text-sm mt-1.5">{education.school}</p>
            </div>
            <Badge variant="outline" className="rounded-full px-3 py-0.5 text-[10px] font-mono">{education.period}</Badge>
          </div>
          <p className="mt-4 text-muted-foreground text-sm font-mono bg-muted/50 dark:bg-zinc-800/40 inline-block px-3 py-1 rounded-md border border-border/20">
            {education.grade}
          </p>
        </ResumeCard>
      </div>

      {/* Skills */}
      <div>
        <h3 className="text-xl font-bold mb-5 flex items-center gap-3">
          <Code className="h-5 w-5 text-primary" /> Skills
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resume.skills.map(({ group, items }) => (
            <ResumeCard key={group} className="p-5">
              <h4 className="font-bold text-sm mb-3">{group}</h4>
              <div className="flex flex-wrap gap-2">
                {items.map((tech) => (
                  <Badge key={tech} className="bg-primary/5 text-primary border-primary/10 hover:bg-primary/20 transition-colors text-[10px] font-mono rounded-full px-3 py-0.5">{tech}</Badge>
                ))}
              </div>
            </ResumeCard>
          ))}
        </div>
      </div>

      {/* Certifications & Achievements */}
      <div>
        <h3 className="text-xl font-bold mb-5 flex items-center gap-3">
          <Award className="h-5 w-5 text-primary" /> Certifications & Achievements
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ResumeCard className="p-6">
            <h4 className="font-bold text-sm mb-3">Certifications</h4>
            <BulletList items={resume.certifications} />
          </ResumeCard>
          <ResumeCard className="p-6">
            <h4 className="font-bold text-sm mb-3">Achievements</h4>
            <BulletList items={resume.achievements} />
          </ResumeCard>
        </div>
      </div>
    </div>
  );
}
