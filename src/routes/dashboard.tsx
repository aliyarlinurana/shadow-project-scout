import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BadgeCheck, LogOut } from "lucide-react";

import { ProgressBar, TaskList, useDemoTasks } from "@/components/dashboard/demo";
import { Logo } from "@/components/site/Logo";
import { btn, card, EASE, infoTag, okTag, tag } from "@/components/site/ui";
import { demoFeedback, demoPortfolio, demoStudent, projects } from "@/lib/content";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Dashboard — ShadowDev" },
      { name: "description", content: "Your ShadowDev projects, tasks, mentor feedback and portfolio." },
      { property: "og:title", content: "Student Dashboard — ShadowDev" },
      { property: "og:description", content: "Your ShadowDev projects, tasks, mentor feedback and portfolio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { tasks, toggle, done, total, progress } = useDemoTasks();
  const stats = [
    { label: "Active projects", value: "1" },
    { label: "Tasks completed", value: `${done}/${total}` },
    { label: "Feedback received", value: String(demoFeedback.length) },
    { label: "Verified projects", value: String(demoPortfolio.length) },
  ];
  const suggested = projects.filter((p) => p.title !== demoStudent.project);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="ShadowDev home">
              <Logo />
            </Link>
            <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
              / student dashboard
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-sm text-foreground">
              <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card font-mono text-xs">
                A
              </span>
              {demoStudent.name}
            </span>
            <Link to="/" className={btn.ghost}>
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </Link>
          </div>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="mx-auto max-w-6xl px-5 py-10"
      >
        <span className={infoTag}>demo account</span>
        <h1 className="mt-4 text-3xl font-bold text-foreground sm:text-4xl">
          Welcome back, {demoStudent.name}
        </h1>
        <p className="mt-2 text-muted-foreground">
          You're {progress}% through {demoStudent.project}. Keep going.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-card p-5">
              <dt className="text-sm text-muted-foreground">{s.label}</dt>
              <dd className="mt-2 font-mono text-2xl text-foreground">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className={`${card} p-6`} aria-labelledby="active-project">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-muted-foreground">Active project</p>
                <h2 id="active-project" className="mt-1 text-xl font-semibold text-foreground">
                  {demoStudent.project}
                </h2>
              </div>
              <span className={okTag}>
                <span className="size-1.5 rounded-full bg-primary" />
                in progress
              </span>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <ProgressBar value={progress} label="Project progress" />
              <span className="shrink-0 font-mono text-sm text-primary">{progress}%</span>
            </div>
            <div className="mt-5">
              <TaskList tasks={tasks} onToggle={toggle} />
            </div>
          </section>

          <div className="space-y-6">
            <section className={`${card} p-6`} aria-labelledby="feedback">
              <h2 id="feedback" className="text-base font-semibold text-foreground">
                Mentor feedback
              </h2>
              <ul className="mt-4 space-y-4">
                {demoFeedback.map((f) => (
                  <li key={f.id} className="border-t border-border pt-4 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-foreground">{f.task}</p>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{f.when}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                    <p className="mt-2 font-mono text-xs text-muted-foreground">— {f.mentor}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${card} p-6`} aria-labelledby="portfolio">
              <h2 id="portfolio" className="text-base font-semibold text-foreground">
                Verified portfolio
              </h2>
              <ul className="mt-4 space-y-3">
                {demoPortfolio.map((p) => (
                  <li key={p.id} className="rounded-lg border border-border bg-background p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-foreground">{p.title}</p>
                      <span className={okTag}>
                        <BadgeCheck className="size-3" aria-hidden="true" />
                        {p.status}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.stack.map((s) => (
                        <span key={s} className={tag}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <section className="mt-10" aria-labelledby="next">
          <h2 id="next" className="text-xl font-semibold text-foreground">
            Up next
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {suggested.map((p) => (
              <li key={p.slug}>
                <Link
                  to="/projects/$slug"
                  params={{ slug: p.slug }}
                  className={`${card} block p-5`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={infoTag}>{p.category}</span>
                    <span className="font-mono text-xs text-muted-foreground">{p.duration}</span>
                  </div>
                  <p className="mt-4 text-base font-semibold text-foreground">{p.title}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{p.stack.join(" · ")}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </motion.main>
    </div>
  );
}
