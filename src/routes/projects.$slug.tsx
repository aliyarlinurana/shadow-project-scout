import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, Clock, MessageSquareText } from "lucide-react";

import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { btn, infoTag, tag } from "@/components/site/ui";
import { projects } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(`${loaderData.title} — ShadowDev`, loaderData.summary)
      : [{ title: "Project — ShadowDev" }, { name: "robots", content: "noindex" }],
  }),
  component: ProjectPage,
  notFoundComponent: ProjectMissing,
  errorComponent: ProjectError,
});

function ProjectMissing() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <h1 className="text-3xl font-bold text-foreground">Project not found</h1>
        <p className="mt-3 text-muted-foreground">This project doesn't exist or has been removed.</p>
        <Link to="/projects" className={`${btn.secondary} mt-8`}>
          Back to projects
        </Link>
      </div>
    </SiteLayout>
  );
}

function ProjectError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <h1 className="text-3xl font-bold text-foreground">This project didn't load</h1>
        <Link to="/projects" className={`${btn.secondary} mt-8`}>
          Back to projects
        </Link>
      </div>
    </SiteLayout>
  );
}

function ProjectPage() {
  const project = Route.useLoaderData();
  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-24">
        <Link to="/projects" className={`${btn.ghost} -ml-3`}>
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          All projects
        </Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Reveal>
            <span className={infoTag}>{project.category}</span>
            <h1 className="mt-5 text-4xl font-bold text-foreground sm:text-5xl">{project.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {project.summary}
            </p>
            <h2 className="mt-12 text-xl font-semibold text-foreground">Project tasks</h2>
            <ol className="mt-5 divide-y divide-border rounded-xl border border-border bg-card">
              {project.tasks.map((t, i) => (
                <li key={t.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 px-5 py-4">
                  <span className="font-mono text-xs leading-6 text-muted-foreground">0{i + 1}</span>
                  <span className="text-sm leading-6 text-foreground">{t.title}</span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.1}>
            <aside className="rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24">
              <dl className="space-y-5 text-sm">
                <div>
                  <dt className="text-muted-foreground">Tech stack</dt>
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
                  <dt className="text-muted-foreground">Estimated duration</dt>
                  <dd className="flex items-center gap-1.5 font-mono text-xs text-foreground">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {project.duration}
                  </dd>
                </div>
              </dl>
              <Link to="/signup" className={`${btn.primary} mt-6 w-full`}>
                Start this project
              </Link>
              <ul className="mt-6 space-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
                <li className="flex gap-2.5">
                  <MessageSquareText className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  Mentor feedback on every task
                </li>
                <li className="flex gap-2.5">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  Verified portfolio entry on approval
                </li>
              </ul>
            </aside>
          </Reveal>
        </div>
      </section>
    </SiteLayout>
  );
}
