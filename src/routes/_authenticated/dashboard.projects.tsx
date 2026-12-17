import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck } from "lucide-react";

import { ProgressBar } from "@/components/dashboard/demo";
import { EmptyState, ExploreLink, PageHeader, StatusBadge } from "@/components/dashboard/parts";
import { btn, card, infoTag, okTag, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { findProject, isComplete, progressOf } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard/projects")({
  head: () => ({ meta: dashMeta("My Projects", "The ShadowDev projects you joined and how far along each one is.") }),
  component: MyProjectsPage,
});

function MyProjectsPage() {
  const { state, publishProject } = useApp();

  return (
    <>
      <PageHeader
        title="My Projects"
        text="Every project you joined, with its tasks and progress."
        action={<ExploreLink label="Join another project" />}
      />
      <div className="mt-8 space-y-4">
        {state.enrollments.length === 0 && (
          <EmptyState title="You haven't joined a project yet" text="Open a project in Explore Projects and press Join Project. It will show up here.">
            <ExploreLink />
          </EmptyState>
        )}
        {state.enrollments.map((e) => {
          const project = findProject(e.slug);
          if (!project) return null;
          const p = progressOf(e);
          const published = e.publishedAt !== null;
          return (
            <article key={e.slug} className={`${card} p-6`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className={infoTag}>{project.category}</span>
                  <h2 className="mt-3 text-xl font-semibold text-foreground">{project.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Mentor: {project.mentor}</p>
                </div>
                {published ? (
                  <span className={okTag}>
                    <BadgeCheck className="size-3" aria-hidden="true" />
                    published
                  </span>
                ) : isComplete(e) ? (
                  <span className={okTag}>ready to publish</span>
                ) : (
                  <span className={tag}>in progress</span>
                )}
              </div>
              <div className="mt-5 flex items-center gap-4">
                <ProgressBar value={p.percent} label={`${project.title} progress`} />
                <span className="shrink-0 font-mono text-sm text-primary">{p.percent}%</span>
              </div>
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                {p.done} completed · {p.remaining} remaining
              </p>
              <ol className="mt-5 divide-y divide-border border-t border-border">
                {e.tasks.map((t, i) => (
                  <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                    <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                    <span className="truncate text-sm text-foreground">{project.tasks[i]?.title}</span>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap gap-3">
                {published ? (
                  <Link to="/dashboard/portfolio" className={btn.secondary}>
                    View in Portfolio
                  </Link>
                ) : isComplete(e) ? (
                  <button type="button" className={btn.primary} onClick={() => publishProject(e.slug)}>
                    <BadgeCheck className="size-4" aria-hidden="true" />
                    Publish to Portfolio
                  </button>
                ) : (
                  <Link to="/dashboard/tasks" search={{ project: e.slug }} className={btn.primary}>
                    Continue Project
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
