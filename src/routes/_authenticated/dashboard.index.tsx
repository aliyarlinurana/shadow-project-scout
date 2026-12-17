import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { ProgressBar } from "@/components/dashboard/demo";
import { EmptyState, ExploreLink, FadeUp, ReadyToPublish, StatusBadge } from "@/components/dashboard/parts";
import { btn, card } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { mentors } from "@/lib/content";
import { findProject, firstName, initials, kpis, progressOf, shortDate, timeAgo, upcomingDeadlines } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  head: () => ({ meta: dashMeta("Overview", "Your ShadowDev projects, tasks, mentor feedback and portfolio at a glance.") }),
  component: OverviewPage,
});

function OverviewPage() {
  const { state } = useApp();
  const now = Date.now();
  const k = kpis(state);
  const cards = [
    { label: "Active Projects", value: k.activeProjects },
    { label: "Completed Tasks", value: k.completedTasks },
    { label: "Pending Tasks", value: k.pendingTasks },
    { label: "Received Feedback", value: k.receivedFeedback },
    { label: "Portfolio Projects", value: k.portfolioProjects },
  ];
  const current = state.enrollments.filter((e) => e.publishedAt === null);
  const deadlines = upcomingDeadlines(state).slice(0, 4);
  const mentorProject = findProject(current.at(-1)?.slug ?? state.enrollments.at(-1)?.slug ?? "");
  const mentor = mentors.find((m) => m.name === mentorProject?.mentor);

  return (
    <>
      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
        Welcome back, {firstName(state.user?.fullName ?? "")}!
      </h1>
      <p className="mt-2 text-muted-foreground">
        {current.length > 0
          ? "Here's where your projects stand today."
          : "Join a project to start building experience you can show."}
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((c, i) => (
          <FadeUp key={c.label} delay={i * 0.05}>
            <div className={`${card} p-5`}>
              <dt className="text-sm text-muted-foreground">{c.label}</dt>
              <dd className="mt-2 font-mono text-2xl text-foreground">{c.value}</dd>
            </div>
          </FadeUp>
        ))}
      </dl>

      <div className="mt-6">
        <ReadyToPublish />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section aria-labelledby="current-projects">
            <h2 id="current-projects" className="text-lg font-semibold text-foreground">
              My Current Projects
            </h2>
            <div className="mt-4 space-y-4">
              {current.length === 0 && (
                <EmptyState
                  title="No active project yet"
                  text="Pick a project that matches your stack. It comes with five tasks and a mentor who reviews each one."
                >
                  <ExploreLink />
                </EmptyState>
              )}
              {current.map((e) => {
                const p = progressOf(e);
                return (
                  <article key={e.slug} className={`${card} p-5`}>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                      <h3 className="truncate text-base font-semibold text-foreground">
                        {findProject(e.slug)?.title}
                      </h3>
                      <span className="font-mono text-sm text-primary">{p.percent}%</span>
                    </div>
                    <div className="mt-3">
                      <ProgressBar value={p.percent} label={`${findProject(e.slug)?.title} progress`} />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="font-mono text-xs text-muted-foreground">
                        {p.done} completed · {p.remaining} remaining
                      </p>
                      <Link to="/dashboard/tasks" search={{ project: e.slug }} className={`${btn.secondary} h-9 px-3`}>
                        Continue Project
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className={`${card} p-6`} aria-labelledby="activity">
            <h2 id="activity" className="text-base font-semibold text-foreground">
              Recent Activity
            </h2>
            {state.activity.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Your activity will appear here.</p>
            ) : (
              <ol className="mt-5 space-y-4 border-l border-border pl-5">
                {state.activity.slice(0, 6).map((a) => (
                  <li key={a.id} className="relative">
                    <span className="absolute top-1.5 -left-[23.5px] size-1.5 rounded-full bg-primary" aria-hidden="true" />
                    <p className="text-sm text-foreground">{a.text}</p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">{timeAgo(a.at, now)}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className={`${card} p-6`} aria-labelledby="deadlines">
            <h2 id="deadlines" className="text-base font-semibold text-foreground">
              Upcoming Deadlines
            </h2>
            {deadlines.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No deadlines. Join a project to get your first tasks.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {deadlines.map((d) => (
                  <li key={`${d.slug}-${d.index}`} className="border-t border-border pt-4 first:border-t-0 first:pt-0">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        {findProject(d.slug)?.tasks[d.index]?.title}
                      </p>
                      <span className="font-mono text-xs text-muted-foreground">{shortDate(d.due)}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                      <p className="truncate text-xs text-muted-foreground">{findProject(d.slug)?.title}</p>
                      <StatusBadge status={d.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${card} p-6`} aria-labelledby="mentor">
            <h2 id="mentor" className="text-base font-semibold text-foreground">
              Assigned Mentor
            </h2>
            {mentor && mentorProject ? (
              <>
                <div className="mt-4 flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-xs text-foreground">
                    {initials(mentor.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{mentor.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{mentor.role}</p>
                  </div>
                </div>
                <dl className="mt-4 border-t border-border pt-4 text-sm">
                  <dt className="text-muted-foreground">Assigned project</dt>
                  <dd className="mt-1 font-medium text-foreground">{mentorProject.title}</dd>
                </dl>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                You'll be matched with a mentor as soon as you join a project.
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
