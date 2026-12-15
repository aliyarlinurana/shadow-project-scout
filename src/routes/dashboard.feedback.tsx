import { createFileRoute, Link } from "@tanstack/react-router";

import { EmptyState, PageHeader, ReadyToPublish, VerdictBadge } from "@/components/dashboard/parts";
import { btn, card } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { findProject, timeAgo } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/feedback")({
  head: () => ({ meta: dashMeta("Feedback", "Mentor reviews of the tasks you submitted on ShadowDev.") }),
  component: FeedbackPage,
});

function FeedbackPage() {
  const { state } = useApp();
  const now = Date.now();

  return (
    <>
      <PageHeader title="Feedback" text="What your mentor said about each task you submitted." />
      <div className="mt-8 space-y-4">
        <ReadyToPublish />
        {state.feedback.length === 0 && (
          <EmptyState title="No feedback yet" text="Submit a task and your mentor's review will appear here.">
            <Link to="/dashboard/tasks" className={btn.primary}>
              Go to Tasks
            </Link>
          </EmptyState>
        )}
        {state.feedback.map((f) => {
          const project = findProject(f.slug);
          const task = state.enrollments.find((e) => e.slug === f.slug)?.tasks[f.taskIndex];
          return (
            <article key={f.id} className={`${card} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">
                    {project?.title} · Task {f.taskIndex + 1}
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-foreground">{project?.tasks[f.taskIndex]?.title}</h2>
                </div>
                <VerdictBadge verdict={f.verdict} />
              </div>
              <p className="mt-4 leading-relaxed text-muted-foreground">{f.text}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-xs text-muted-foreground">
                  — {project?.mentor} · {timeAgo(f.at, now)}
                </p>
                {f.verdict === "changes" && task?.status === "needs_improvement" && (
                  <Link to="/dashboard/tasks" search={{ project: f.slug }} className={`${btn.secondary} h-9 px-3`}>
                    Resubmit this task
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
