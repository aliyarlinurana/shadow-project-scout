import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Clock } from "lucide-react";

import { btn, card, infoTag, okTag, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { mentors, projects } from "@/lib/content";
import { initials } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard/explore/$slug")({
  loader: ({ params }) => {
    const project = projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: dashMeta(loaderData?.title ?? "Project", loaderData?.summary ?? "Project details on ShadowDev."),
  }),
  component: ProjectDetails,
  notFoundComponent: () => <Missing title="Project not found" />,
  errorComponent: ({ error }: ErrorComponentProps) => {
    console.error(error);
    return <Missing title="This project didn't load" />;
  },
});

function Missing({ title }: { title: string }) {
  return (
    <div className="py-24 text-center">
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <Link to="/dashboard/explore" className={`${btn.secondary} mt-6`}>
        Back to Explore Projects
      </Link>
    </div>
  );
}

function ProjectDetails() {
  const project = Route.useLoaderData();
  const { state, joinProject } = useApp();
  const joined = state.enrollments.some((e) => e.slug === project.slug);
  const mentor = mentors.find((m) => m.name === project.mentor);

  return (
    <>
      <Link to="/dashboard/explore" className={`${btn.ghost} -ml-3`}>
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        All projects
      </Link>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <span className={infoTag}>{project.category}</span>
          <h1 className="mt-4 text-3xl font-bold text-foreground sm:text-4xl">{project.title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{project.description}</p>

          <section className={`${card} mt-8 p-6`} aria-labelledby="goal">
            <h2 id="goal" className="font-mono text-xs tracking-widest text-primary uppercase">
              Project Goal
            </h2>
            <p className="mt-3 text-foreground">{project.goal}</p>
          </section>

          <section className="mt-8" aria-labelledby="skills">
            <h2 id="skills" className="text-lg font-semibold text-foreground">
              Required Skills
            </h2>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {project.skills.map((s) => (
                <li key={s} className="flex items-center gap-2.5 text-sm text-foreground">
                  <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10" aria-labelledby="roadmap">
            <h2 id="roadmap" className="text-lg font-semibold text-foreground">
              Project Roadmap
            </h2>
            <ol className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
              {project.tasks.map((t, i) => (
                <li key={t.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 px-5 py-4">
                  <span className="font-mono text-xs leading-6 text-muted-foreground">0{i + 1}</span>
                  <div>
                    <p className="text-sm leading-6 font-medium text-foreground">{t.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{t.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className={`${card} p-6 lg:sticky lg:top-20`}>
          <dl className="space-y-5 text-sm">
            <div>
              <dt className="text-muted-foreground">Tech Stack</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {project.stack.map((s) => (
                  <span key={s} className={tag}>
                    {s}
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-5">
              <dt className="text-muted-foreground">Difficulty</dt>
              <dd className="font-mono text-xs text-foreground">{project.difficulty}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-5">
              <dt className="text-muted-foreground">Duration</dt>
              <dd className="flex items-center gap-1.5 font-mono text-xs text-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                {project.duration}
              </dd>
            </div>
            {mentor && (
              <div className="border-t border-border pt-5">
                <dt className="text-muted-foreground">Mentor</dt>
                <dd className="mt-3 flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-xs text-foreground">
                    {initials(mentor.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{mentor.name}</span>
                    <span className="block truncate text-muted-foreground">{mentor.role}</span>
                  </span>
                </dd>
              </div>
            )}
          </dl>
          {joined ? (
            <div className="mt-6 space-y-3">
              <p className={`${okTag} w-full justify-center py-1.5`} role="status">
                <Check className="size-3.5" aria-hidden="true" />
                Added to My Projects
              </p>
              <Link to="/dashboard/tasks" search={{ project: project.slug }} className={`${btn.primary} w-full`}>
                Go to tasks
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <button type="button" className={`${btn.primary} mt-6 w-full`} onClick={() => joinProject(project.slug)}>
              Join Project
            </button>
          )}
        </aside>
      </div>
    </>
  );
}
