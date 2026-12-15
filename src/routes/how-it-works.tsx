import { createFileRoute } from "@tanstack/react-router";

import { Reveal } from "@/components/site/Reveal";
import { FinalCta, stepIcons } from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";
import { steps } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: pageMeta(
      "How It Works — ShadowDev",
      "Learn, Build, Improve, Show, Connect: the five steps ShadowDev uses to turn your skills into verified experience.",
    ),
  }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <SiteLayout>
      <section className="mx-auto max-w-3xl px-5 pt-20 pb-24">
        <Reveal>
          <p className="font-mono text-xs tracking-widest text-primary uppercase">How it works</p>
          <h1 className="mt-3 text-4xl font-bold text-foreground sm:text-5xl">
            Five steps from classroom to career.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            ShadowDev gives you the structure of a real team: a brief, tasks, reviews and a result
            you can show.
          </p>
        </Reveal>
        <ol className="mt-14 space-y-4">
          {steps.map((s, i) => {
            const Icon = stepIcons[s.key];
            return (
              <li key={s.key}>
                <Reveal
                  delay={i * 0.05}
                  className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 rounded-xl border border-border bg-card p-6 transition-colors hover:border-border-strong"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-background">
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">Step 0{i + 1}</p>
                    <h2 className="mt-1 text-xl font-semibold text-foreground">{s.title}</h2>
                    <p className="mt-1 text-sm font-medium text-foreground">{s.short}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.detail}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </section>
      <FinalCta />
    </SiteLayout>
  );
}
