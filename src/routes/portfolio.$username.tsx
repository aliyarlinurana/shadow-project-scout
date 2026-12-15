import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, ExternalLink, Github, Linkedin } from "lucide-react";

import { ProjectPortfolioCard } from "@/components/portfolio/ProjectPortfolioCard";
import { Logo } from "@/components/site/Logo";
import { EmptyState } from "@/components/dashboard/parts";
import { btn, okTag, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { findProject, initials, portfolioUsername } from "@/lib/journey";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/portfolio/$username")({
  head: () => ({
    meta: [
      ...pageMeta(
        "Public Portfolio Preview — ShadowDev",
        "An employer-ready preview of a student's verified ShadowDev work.",
      ),
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PublicPortfolioPage,
});

function PublicPortfolioPage() {
  const { username } = Route.useParams();
  const { state, ready } = useApp();

  if (!ready) return <div className="min-h-screen bg-background" />;
  const user = state.user;
  const matches = user && portfolioUsername(user) === username;
  const published = matches
    ? state.enrollments.filter((enrollment) => enrollment.publishedAt !== null)
    : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-info/30 bg-info/10 px-5 py-2.5 text-center text-sm text-info">
        Public portfolio preview · This browser-only preview is visible to you, not hosted publicly
        yet.
      </div>
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to="/" aria-label="ShadowDev home">
            <Logo />
          </Link>
          {state.signedIn && (
            <Link to="/dashboard/portfolio" className={btn.ghost}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to portfolio
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        {!matches || !user ? (
          <EmptyState
            title="Portfolio preview not found"
            text="This link does not match the student profile saved in this browser."
          >
            <Link to={state.signedIn ? "/dashboard/portfolio" : "/signup"} className={btn.primary}>
              {state.signedIn ? "Open my portfolio" : "Join ShadowDev"}
            </Link>
          </EmptyState>
        ) : (
          <>
            <section className="grid items-start gap-8 border-b border-border pb-12 md:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <span className="flex size-16 items-center justify-center rounded-full border border-border bg-card font-mono text-xl text-foreground">
                  {initials(user.fullName)}
                </span>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <h1 className="text-4xl font-bold text-foreground sm:text-5xl">
                    {user.fullName}
                  </h1>
                  <span className={okTag}>
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    ShadowDev student
                  </span>
                </div>
                <p className="mt-3 text-lg text-muted-foreground">
                  {[
                    user.major || user.fieldOfStudy,
                    user.university,
                    user.graduationYear && `Class of ${user.graduationYear}`,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "IT student and builder"}
                </p>
                <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">
                  {user.bio ||
                    "Building practical IT experience through structured projects, mentor reviews and verified work."}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {user.githubUrl && (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={btn.secondary}
                    >
                      <Github className="size-4" aria-hidden="true" />
                      GitHub
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {user.linkedinUrl && (
                    <a
                      href={user.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={btn.secondary}
                    >
                      <Linkedin className="size-4" aria-hidden="true" />
                      LinkedIn
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:w-64">
                <div className="bg-card p-5">
                  <dt className="text-sm text-muted-foreground">Verified projects</dt>
                  <dd className="mt-2 font-mono text-3xl text-foreground">{published.length}</dd>
                </div>
                <div className="bg-card p-5">
                  <dt className="text-sm text-muted-foreground">Skills listed</dt>
                  <dd className="mt-2 font-mono text-3xl text-foreground">
                    {user.skills?.length ?? 0}
                  </dd>
                </div>
              </dl>
            </section>

            {(user.skills ?? []).length > 0 && (
              <section className="border-b border-border py-10" aria-labelledby="portfolio-skills">
                <h2 id="portfolio-skills" className="text-lg font-semibold text-foreground">
                  Skills
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {(user.skills ?? []).map((skill) => (
                    <li key={skill} className={tag}>
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="pt-12" aria-labelledby="verified-work">
              <p className="font-mono text-xs tracking-widest text-primary uppercase">
                Verified work
              </p>
              <h2 id="verified-work" className="mt-2 text-3xl font-bold text-foreground">
                Projects reviewed by professional mentors.
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Each project below was completed task by task and approved before it entered this
                portfolio.
              </p>
              {published.length === 0 ? (
                <div className="mt-8">
                  <EmptyState
                    title="Verified projects are on the way"
                    text="This portfolio is ready for the student's first fully approved project."
                  />
                </div>
              ) : (
                <ul className="mt-8 grid items-stretch gap-5 lg:grid-cols-2">
                  {published.map((enrollment) => {
                    const project = findProject(enrollment.slug);
                    return project ? (
                      <li key={enrollment.slug}>
                        <ProjectPortfolioCard project={project} enrollment={enrollment} />
                      </li>
                    ) : null;
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
      <footer className="border-t border-border px-5 py-8 text-center font-mono text-xs text-muted-foreground">
        Built and reviewed on ShadowDev · Learn → Build → Improve → Show → Connect
      </footer>
    </div>
  );
}
