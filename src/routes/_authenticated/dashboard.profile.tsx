import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Github, Linkedin } from "lucide-react";

import { PageHeader } from "@/components/dashboard/parts";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { btn, card, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { initials, kpis, type User } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard/profile")({
  head: () => ({
    meta: dashMeta(
      "Profile",
      "Edit your ShadowDev student profile, skills and public portfolio details.",
    ),
  }),
  component: ProfilePage,
});

const blank: User = { fullName: "", email: "", university: "", fieldOfStudy: "", level: "" };

function ProfilePage() {
  const { state } = useApp();
  const user = state.user ?? blank;
  const k = kpis(state);
  const details = [
    { label: "University", value: user.university },
    { label: "Major", value: user.major },
    { label: "Graduation Year", value: user.graduationYear },
    { label: "IT Field", value: user.fieldOfStudy },
    { label: "Current Level", value: user.level },
  ];

  return (
    <>
      <PageHeader
        title="Profile"
        text="These details appear across your dashboard and on your public portfolio preview."
      />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className={`${card} p-6 lg:sticky lg:top-20`} aria-label="Profile summary">
          <span className="flex size-14 items-center justify-center rounded-full border border-border bg-background font-mono text-lg text-foreground">
            {initials(user.fullName)}
          </span>
          <h2 className="mt-4 text-xl font-semibold text-foreground">{user.fullName}</h2>
          {user.email && (
            <p className="mt-1 truncate text-sm text-muted-foreground">{user.email}</p>
          )}
          {user.bio && (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{user.bio}</p>
          )}
          <dl className="mt-5 space-y-4 border-t border-border pt-5 text-sm">
            {details.map((row) => (
              <div key={row.label}>
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="mt-0.5 text-foreground">{row.value || "Not added yet"}</dd>
              </div>
            ))}
          </dl>
          {(user.skills ?? []).length > 0 && (
            <ul
              className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-5"
              aria-label="Profile skills"
            >
              {(user.skills ?? []).map((skill) => (
                <li key={skill} className={tag}>
                  {skill}
                </li>
              ))}
            </ul>
          )}
          {(user.githubUrl || user.linkedinUrl) && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
              {user.githubUrl && (
                <a
                  href={user.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`${btn.ghost} px-0`}
                >
                  <Github className="size-4" aria-hidden="true" />
                  GitHub
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              )}
              {user.linkedinUrl && (
                <a href={user.linkedinUrl} target="_blank" rel="noreferrer" className={btn.ghost}>
                  <Linkedin className="size-4" aria-hidden="true" />
                  LinkedIn
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-5">
            <span className={tag}>{k.completedTasks} tasks completed</span>
            <span className={tag}>{k.portfolioProjects} verified</span>
          </div>
        </aside>
        <ProfileEditor />
      </div>
    </>
  );
}
