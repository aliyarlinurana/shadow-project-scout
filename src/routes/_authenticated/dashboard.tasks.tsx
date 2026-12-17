import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { ProgressBar } from "@/components/dashboard/demo";
import { EmptyState, ExploreLink, PageHeader, StatusBadge } from "@/components/dashboard/parts";
import { SubmitTaskSheet, type SubmitTarget } from "@/components/dashboard/SubmitTaskSheet";
import { inputClass } from "@/components/site/Field";
import { btn, card } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { canSubmit, dueDate, findProject, progressOf, shortDate } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard/tasks")({
  validateSearch: z.object({
    project: z.string().optional(),
    task: z.coerce.number().int().min(0).max(4).optional(),
  }),
  head: () => ({
    meta: dashMeta("Tasks", "Start, submit and track every task in your ShadowDev projects."),
  }),
  component: TasksPage,
});

function TasksPage() {
  const { state, startTask } = useApp();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [target, setTarget] = useState<SubmitTarget | null>(() => {
    if (!search.project || search.task === undefined) return null;
    const task = state.enrollments.find((enrollment) => enrollment.slug === search.project)?.tasks[
      search.task
    ];
    return task && canSubmit(task.status) ? { slug: search.project, index: search.task } : null;
  });
  const shown = state.enrollments.filter((e) => !search.project || e.slug === search.project);

  return (
    <>
      <PageHeader
        title="Tasks"
        text="Work through each task, submit it and your mentor will review it."
        action={
          state.enrollments.length > 1 ? (
            <div>
              <label htmlFor="task-project" className="sr-only">
                Project
              </label>
              <select
                id="task-project"
                className={`${inputClass} w-56`}
                value={search.project ?? ""}
                onChange={(e) =>
                  void navigate({
                    to: ".",
                    search: (prev) => ({ ...prev, project: e.target.value || undefined }),
                    replace: true,
                  })
                }
              >
                <option value="">All projects</option>
                {state.enrollments.map((e) => (
                  <option key={e.slug} value={e.slug}>
                    {findProject(e.slug)?.title}
                  </option>
                ))}
              </select>
            </div>
          ) : undefined
        }
      />
      <div className="mt-8 space-y-6">
        {shown.length === 0 && (
          <EmptyState
            title="No tasks yet"
            text="Tasks appear here as soon as you join a project. Each project has five."
          >
            <ExploreLink />
          </EmptyState>
        )}
        {shown.map((e) => {
          const project = findProject(e.slug);
          if (!project) return null;
          const p = progressOf(e);
          return (
            <section key={e.slug} className={`${card} p-6`} aria-labelledby={`tasks-${e.slug}`}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <h2
                  id={`tasks-${e.slug}`}
                  className="truncate text-lg font-semibold text-foreground"
                >
                  {project.title}
                </h2>
                <span className="font-mono text-sm text-primary" data-testid={`progress-${e.slug}`}>
                  {p.percent}%
                </span>
              </div>
              <div className="mt-3">
                <ProgressBar value={p.percent} label={`${project.title} progress`} />
              </div>
              <ol className="mt-5 divide-y divide-border border-t border-border">
                {e.tasks.map((t, i) => {
                  const title = project.tasks[i]?.title ?? "";
                  return (
                    <li
                      key={i}
                      data-testid={`task-${e.slug}-${i + 1}`}
                      className="grid gap-3 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                    >
                      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4">
                        <span className="font-mono text-xs leading-6 text-muted-foreground">
                          0{i + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            <h3 className="text-sm leading-6 font-medium text-foreground">
                              {title}
                            </h3>
                            <StatusBadge status={t.status} />
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {project.tasks[i]?.detail}
                          </p>
                          <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                            Due {shortDate(dueDate(e, i))}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pl-9 md:pl-0">
                        {t.status === "not_started" && (
                          <button
                            type="button"
                            className={`${btn.secondary} h-9 px-3`}
                            aria-label={`Start Task: ${title}`}
                            onClick={() => startTask(e.slug, i)}
                          >
                            Start Task
                          </button>
                        )}
                        {canSubmit(t.status) && (
                          <button
                            type="button"
                            className={`${btn.primary} h-9 px-3`}
                            aria-label={`${t.status === "needs_improvement" ? "Resubmit Task" : "Submit Task"}: ${title}`}
                            onClick={() => setTarget({ slug: e.slug, index: i })}
                          >
                            {t.status === "needs_improvement" ? "Resubmit Task" : "Submit Task"}
                          </button>
                        )}
                        {(t.status === "submitted" || t.status === "under_review") && (
                          <span className="text-sm text-muted-foreground">
                            Waiting for your mentor…
                          </span>
                        )}
                        {(t.status === "completed" || t.status === "needs_improvement") && (
                          <Link to="/dashboard/feedback" className={btn.ghost}>
                            {t.status === "completed" && (
                              <Check className="size-4 text-primary" aria-hidden="true" />
                            )}
                            View feedback
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
      <SubmitTaskSheet
        target={target}
        onClose={() => {
          setTarget(null);
          if (search.task !== undefined) {
            void navigate({
              to: ".",
              search: (previous) => ({ ...previous, task: undefined }),
              replace: true,
            });
          }
        }}
      />
    </>
  );
}
