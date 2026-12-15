import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Reveal } from "@/components/site/Reveal";
import { FinalCta } from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";
import { card, tag } from "@/components/site/ui";
import { mentors } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/mentors")({
  head: () => ({
    meta: pageMeta(
      "Mentors — ShadowDev",
      "Meet the working engineers who review your projects on ShadowDev and give you feedback you can act on.",
    ),
  }),
  component: MentorsPage,
});

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p.charAt(0))
    .join("");
}

function MentorsPage() {
  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 pt-20 pb-24">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">Mentors</p>
          <h1 className="mt-3 text-4xl font-bold text-foreground sm:text-5xl">
            Feedback from people who do the job.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Every submission is reviewed by a working professional who tells you what to improve
            and why it matters on a real team.
          </p>
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {mentors.map((m, i) => (
            <li key={m.name}>
              <Reveal delay={i * 0.06} className="h-full">
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className={`${card} h-full p-6`}
                >
                  <div className="flex items-center gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-sm text-foreground">
                      {initials(m.name)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-foreground">{m.name}</h2>
                      <p className="text-sm text-muted-foreground">{m.role}</p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{m.bio}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {m.focus.map((f) => (
                      <span key={f} className={tag}>
                        {f}
                      </span>
                    ))}
                  </div>
                </motion.article>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
      <FinalCta />
    </SiteLayout>
  );
}
