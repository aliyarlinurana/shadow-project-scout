import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, RotateCcw, Target } from "lucide-react";

import { EmptyState, PageHeader, ReadyToPublish, VerdictBadge } from "@/components/dashboard/parts";
import { btn, card } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { findProject, reviewScorecard, timeAgo } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard/feedback")({
  head: () => ({
    meta: dashMeta(
      "Feedback",
      "Structured mentor scorecards for every task you submitted on ShadowDev.",
    ),
  }),
  component: FeedbackPage,
});

function FeedbackPage() {
  const { state } = useApp();
  const now = Date.now();

  return (
    <>
      <PageHeader
        title="Feedback"
        text="A clear score, what worked and exactly what to improve on every reviewed task."
      />
      <div className="mt-8 space-y-5">
        <ReadyToPublish />
        {state.feedback.length === 0 && (
          <EmptyState
            title="No feedback yet"
            text="Submit a task and your mentor's structured scorecard will appear here."
          >
            <Link to="/dashboard/tasks" className={btn.primary}>
              Go to Tasks
            </Link>
          </EmptyState>
        )}
        {state.feedback.map((feedback) => {
          const project = findProject(feedback.slug);
          const task = state.enrollments.find((enrollment) => enrollment.slug === feedback.slug)
            ?.tasks[feedback.taskIndex];
          const scorecard = reviewScorecard(feedback);
          return (
            <article
              key={feedback.id}
              className={`${card} overflow-hidden`}
              data-testid={`review-${feedback.id}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 p-6 sm:p-7">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">
                    {project?.title} · Task {feedback.taskIndex + 1}
                  </p>
                  <h2 className="mt-1.5 text-lg font-semibold text-foreground">
                    {project?.tasks[feedback.taskIndex]?.title}
                  </h2>
                  <p className="mt-2 font-mono text-xs text-muted-foreground">
                    Reviewed by {project?.mentor} · {timeAgo(feedback.at, now)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <VerdictBadge verdict={feedback.verdict} />
                  <div className="text-right" aria-label={`Score ${scorecard.score} out of 10`}>
                    <p className="font-mono text-3xl leading-none text-foreground">
                      {scorecard.score}
                      <span className="text-base text-muted-foreground">/10</span>
                    </p>
                    <p className="mt-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                      Mentor score
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-px border-y border-border bg-border sm:grid-cols-2">
                <section className="bg-background p-6" aria-labelledby={`strengths-${feedback.id}`}>
                  <h3
                    id={`strengths-${feedback.id}`}
                    className="flex items-center gap-2 text-sm font-semibold text-foreground"
                  >
                    <Check className="size-4 text-primary" aria-hidden="true" />
                    Strengths
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {scorecard.strengths.map((strength) => (
                      <li
                        key={strength}
                        className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        <span
                          className="mt-2 size-1 shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        {strength}
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="bg-background p-6" aria-labelledby={`improve-${feedback.id}`}>
                  <h3
                    id={`improve-${feedback.id}`}
                    className="flex items-center gap-2 text-sm font-semibold text-foreground"
                  >
                    <Target className="size-4 text-info" aria-hidden="true" />
                    Areas to Improve
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {scorecard.improvements.map((improvement) => (
                      <li
                        key={improvement}
                        className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        <span
                          className="mt-2 size-1 shrink-0 rounded-full bg-info"
                          aria-hidden="true"
                        />
                        {improvement}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="p-6 sm:p-7">
                <h3 className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                  Mentor's detailed comments
                </h3>
                <blockquote className="mt-3 border-l-2 border-border-strong pl-4 leading-relaxed text-foreground">
                  {feedback.text}
                </blockquote>
                {feedback.verdict === "changes" && task?.status === "needs_improvement" && (
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                    <p className="text-sm text-muted-foreground">
                      Address the points above, then send a new version for review.
                    </p>
                    <Link
                      to="/dashboard/tasks"
                      search={{ project: feedback.slug, task: feedback.taskIndex }}
                      className={btn.primary}
                    >
                      <RotateCcw className="size-4" aria-hidden="true" />
                      Resubmit Project
                    </Link>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
