import { createFileRoute } from "@tanstack/react-router";

import { Reveal } from "@/components/site/Reveal";
import { BenefitsGrid, FinalCta, stepIcons } from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";
import { steps } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta(
      "About Us — ShadowDev",
      "ShadowDev closes the gap between an IT degree and a first job with practical projects, mentorship and a verified portfolio.",
    ),
  }),
  component: AboutPage,
});

const principles = [
  {
    title: "Practice over theory",
    text: "You learn the most by building something real, to a brief, with a deadline.",
  },
  {
    title: "Honest feedback",
    text: "Clear, specific reviews are worth more than a grade. Every task gets one.",
  },
  {
    title: "Proof, not promises",
    text: "A portfolio should show reviewed work, so employers can trust what they see.",
  },
];

function AboutPage() {
  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 pt-20 pb-24">
        <Reveal className="max-w-3xl">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">About us</p>
          <h1 className="mt-3 text-4xl font-bold text-foreground sm:text-5xl">
            Closing the gap between a degree and a first job.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Most junior roles ask for experience that students haven't had the chance to get.
            ShadowDev gives final-year IT students and graduates that chance: real-world projects,
            mentors who review the work, and a portfolio that proves it.
          </p>
        </Reveal>
        <ul className="mt-14 grid gap-4 md:grid-cols-3">
          {principles.map((p, i) => (
            <li key={p.title}>
              <Reveal
                delay={i * 0.07}
                className="h-full rounded-xl border border-border bg-card p-6 transition-colors hover:border-border-strong"
              >
                <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                <h2 className="mt-5 text-lg font-semibold text-foreground">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <section className="mt-24 border-t border-border pt-16" aria-labelledby="our-mission">
          <Reveal className="max-w-3xl">
            <p className="font-mono text-xs tracking-widest text-primary uppercase">Our mission</p>
            <h2 id="our-mission" className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
              Learn → Build → Improve → Show → Connect.
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              A degree shows what you studied. ShadowDev helps you show what you can do. Our mission
              is to make the step into a first IT role less mysterious: work to a practical brief,
              learn from honest review and leave with evidence an employer can understand.
            </p>
          </Reveal>
          <ol className="mt-10 space-y-3">
            {steps.map((step, index) => {
              const Icon = stepIcons[step.key];
              return (
                <li key={step.key}>
                  <Reveal
                    delay={index * 0.05}
                    className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-[auto_130px_minmax(0,1fr)] sm:items-start"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-background">
                      <Icon className="size-4 text-primary" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">0{index + 1}</p>
                      <h3 className="mt-1 font-semibold text-foreground">{step.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </section>
        <Reveal className="mt-24 max-w-2xl">
          <h2 className="text-3xl font-bold text-foreground">What you get</h2>
        </Reveal>
        <BenefitsGrid />
      </section>
      <FinalCta />
    </SiteLayout>
  );
}
