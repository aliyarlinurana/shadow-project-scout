import { BadgeCheck, CalendarDays, ExternalLink, Github } from "lucide-react";

import { infoTag, okTag, tag } from "@/components/site/ui";
import type { Project } from "@/lib/content";
import { fullDate, type Enrollment } from "@/lib/journey";

export function ProjectPortfolioCard({
  project,
  enrollment,
}: {
  project: Project;
  enrollment: Enrollment;
}) {
  const finalWork = enrollment.tasks.at(-1)?.submission;
  const completedAt = finalWork?.at ?? enrollment.publishedAt ?? enrollment.joinedAt;

  return (
    <article
      data-testid={`portfolio-project-${project.slug}`}
      className="flex h-full flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-border-strong sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className={infoTag}>{project.category}</span>
        <span className={okTag}>
          <BadgeCheck className="size-3.5" aria-hidden="true" />
          Verified by {project.mentor}
        </span>
      </div>
      <h2 className="mt-5 text-xl font-semibold text-foreground">{project.title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.description}</p>

      <div className="mt-6">
        <h3 className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
          Technologies used
        </h3>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {project.stack.map((technology) => (
            <li key={technology} className={tag}>
              {technology}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-lg border border-border bg-background p-4">
        <h3 className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
          Student's contribution
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-foreground">
          {finalWork?.description ||
            `Completed all five project tasks, including ${project.tasks.at(-1)?.title.toLowerCase() ?? "final testing and handoff"}.`}
        </p>
      </div>

      <div className="mt-auto pt-6">
        <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          Completed {fullDate(completedAt)}
        </p>
        <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-4">
          {finalWork?.repoUrl && (
            <a
              href={finalWork.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              <Github className="size-4" aria-hidden="true" />
              GitHub Repo
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          )}
          {finalWork?.demoUrl && (
            <a
              href={finalWork.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              Live Demo
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
