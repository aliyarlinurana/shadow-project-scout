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
            Every submission is reviewed by a working professional who tells you what to improve and
            why it matters on a real team.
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
        <section className="mt-24 border-t border-border pt-16" aria-labelledby="review-standard">
          <Reveal className="max-w-2xl">
            <p className="font-mono text-xs tracking-widest text-primary uppercase">
              The ShadowDev review standard
            </p>
            <h2 id="review-standard" className="mt-3 text-3xl font-bold text-foreground">
              Specific enough to act on. Honest enough to help.
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              A review is not a grade and a generic “good job”. Every reviewed task gives you the
              same clear structure, so you know where you stand and what to do next.
            </p>
          </Reveal>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "A score out of 10",
                text: "A quick signal of how close the submission is to professional, production-ready work.",
              },
              {
                title: "Strengths",
                text: "The decisions worth keeping, explained in the context of your actual submission.",
              },
              {
                title: "Areas to improve",
                text: "Concrete next steps, from edge cases and testing to structure and documentation.",
              },
              {
                title: "Detailed comments",
                text: "The reasoning behind the review, plus a direct resubmission path when changes are needed.",
              },
            ].map((item, index) => (
              <li key={item.title}>
                <Reveal delay={index * 0.06} className={`${card} h-full p-5`}>
                  <span className="font-mono text-xs text-primary">0{index + 1}</span>
                  <h3 className="mt-5 font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal className="mt-8 rounded-xl border border-border bg-card p-6 sm:p-8">
            <h3 className="text-xl font-semibold text-foreground">Review. Refine. Resubmit.</h3>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              When work needs another pass, your mentor's points stay attached to that task. You can
              revise the same submission and send it back, building the revision habits real teams
              expect instead of simply moving on.
            </p>
          </Reveal>
        </section>
      </section>
      <FinalCta />
    </SiteLayout>
  );
}
