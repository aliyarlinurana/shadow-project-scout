import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BadgeCheck, ExternalLink } from "lucide-react";

import { EmptyState, PageHeader, ReadyToPublish } from "@/components/dashboard/parts";
import { btn, card, infoTag, okTag, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { findProject, isComplete, shortDate } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/portfolio")({
  head: () => ({ meta: dashMeta("Portfolio", "Your verified ShadowDev projects.") }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const { state } = useApp();
  const published = state.enrollments.filter((e) => e.publishedAt !== null);
  const waiting = state.enrollments.some((e) => e.publishedAt === null && isComplete(e));

  return (
    <>
      <PageHeader title="Portfolio" text="Projects your mentor approved, published as verified work." />
      <div className="mt-8 space-y-4">
        <ReadyToPublish />
        {published.length === 0 && !waiting && (
          <EmptyState
            title="Your portfolio is empty"
            text="Finish all five tasks of a project. Once your mentor approves them, you can publish it here."
          >
            <Link to="/dashboard/projects" className={btn.primary}>
              Go to My Projects
            </Link>
          </EmptyState>
        )}
        <ul className="grid gap-4 md:grid-cols-2">
          {published.map((e) => {
            const project = findProject(e.slug);
            if (!project) return null;
            const work = e.tasks.at(-1)?.submission;
            return (
              <li key={e.slug}>
                <motion.article whileHover={{ y: -4 }} transition={{ duration: 0.2 }} className={`${card} flex h-full flex-col p-6`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className={infoTag}>{project.category}</span>
                    <span className={okTag}>
                      <BadgeCheck className="size-3" aria-hidden="true" />
                      Verified
                    </span>
                  </div>
                  <h2 className="mt-5 text-xl font-semibold text-foreground">{project.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.map((s) => (
                      <li key={s} className={tag}>
                        {s}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-sm text-muted-foreground">
                    <span className="text-foreground">Skills shown:</span> {project.skills.join(", ")}
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <p className="font-mono text-xs text-muted-foreground">
                        Reviewed by {project.mentor}
                        {e.publishedAt !== null && ` · ${shortDate(e.publishedAt)}`}
                      </p>
                      <div className="flex gap-3 text-sm">
                        {work?.repoUrl && (
                          <a href={work.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-foreground hover:text-primary">
                            Code <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {work?.demoUrl && (
                          <a href={work.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-foreground hover:text-primary">
                            Live demo <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
