import { createFileRoute } from "@tanstack/react-router";

import { ProjectCard } from "@/components/site/ProjectCard";
import { Reveal } from "@/components/site/Reveal";
import { FinalCta } from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";
import { projects } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: pageMeta(
      "Projects — ShadowDev",
      "Explore real-world web, mobile, design and data projects with clear tech stacks, difficulty levels and estimated durations.",
    ),
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 pt-20 pb-24">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">Projects</p>
          <h1 className="mt-3 text-4xl font-bold text-foreground sm:text-5xl">
            Real projects, structured like real work.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Choose a project that matches your stack. Every one comes with tasks, mentor reviews
            and a verified result for your portfolio.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08} className="h-full">
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </section>
      <FinalCta />
    </SiteLayout>
  );
}
