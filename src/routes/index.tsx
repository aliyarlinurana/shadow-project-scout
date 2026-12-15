import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { DashboardPreview } from "@/components/site/DashboardPreview";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Reveal } from "@/components/site/Reveal";
import { BenefitsGrid, FinalCta, HowItWorksGrid, SectionHeading } from "@/components/site/sections";
import { SiteLayout } from "@/components/site/SiteLayout";
import { btn, EASE, okTag } from "@/components/site/ui";
import { projects } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "ShadowDev — Turn Your Skills Into Real Experience",
      "Work on real-world IT projects, receive professional mentor feedback and build a verified portfolio that employers can trust.",
    ),
  }),
  component: Index,
});

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

function Index() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative mx-auto max-w-6xl px-5 pt-20 pb-20 text-center sm:pt-28"
        >
          <motion.p variants={item} className={okTag}>
            <span className="size-1.5 rounded-full bg-primary" />
            For final-year IT students and graduates
          </motion.p>
          <motion.h1
            variants={item}
            className="mx-auto mt-6 max-w-4xl text-4xl leading-[1.05] font-bold text-balance text-foreground sm:text-6xl lg:text-7xl"
          >
            Turn Your Skills Into Real Experience.
          </motion.h1>
          <motion.p
            variants={item}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Work on real-world projects, receive professional feedback, build your portfolio and
            take the next step toward your IT career.
          </motion.p>
          <motion.div variants={item} className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/dashboard" className={btn.primaryLg}>
              Get Started
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/projects" className={btn.secondaryLg}>
              Explore Projects
            </Link>
          </motion.div>
          <motion.div variants={item} className="mx-auto mt-16 max-w-4xl">
            <DashboardPreview />
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              Live preview — tick a task or switch tabs.
            </p>
          </motion.div>
        </motion.div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <SectionHeading
            eyebrow="How it works"
            title="Five steps from classroom to career."
            text="A clear path that takes you from choosing a project to sharing verified work with employers."
          />
          <HowItWorksGrid />
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Featured projects"
              title="Pick a project. Start building."
              text="Structured briefs with real-world scope, matched to your stack and level."
            />
            <Reveal>
              <Link to="/projects" className={btn.ghost}>
                All projects
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {projects.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.08} className="h-full">
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <SectionHeading
            eyebrow="Benefits"
            title="Everything a first job asks for."
            text="Experience, guidance and proof of your skills, in one place."
          />
          <BenefitsGrid />
        </div>
      </section>

      <FinalCta />
    </SiteLayout>
  );
}
