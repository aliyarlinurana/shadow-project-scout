import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/dashboard/parts";
import { Field, inputClass } from "@/components/site/Field";
import { btn, card, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { fieldsOfStudy, levels } from "@/lib/content";
import { initials, kpis, type User } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/profile")({
  head: () => ({ meta: dashMeta("Profile", "Your ShadowDev student profile.") }),
  component: ProfilePage,
});

const blank: User = { fullName: "", email: "", university: "", fieldOfStudy: "", level: "" };

function ProfilePage() {
  const { state, updateProfile } = useApp();
  const user = state.user ?? blank;
  const [values, setValues] = useState<User>(user);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const k = kpis(state);

  const set = (key: keyof User) => (e: { target: { value: string } }) => {
    setSaved(false);
    setValues((v) => ({ ...v, [key]: e.target.value }));
  };
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!values.fullName.trim()) {
      setError("Enter your full name.");
      return;
    }
    setError("");
    updateProfile(values);
    setSaved(true);
  };

  return (
    <>
      <PageHeader title="Profile" text="These details appear across your dashboard and on your portfolio." />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <section className={`${card} p-6`} aria-label="Profile summary">
          <span className="flex size-14 items-center justify-center rounded-full border border-border bg-background font-mono text-lg text-foreground">
            {initials(user.fullName)}
          </span>
          <h2 className="mt-4 text-xl font-semibold text-foreground">{user.fullName}</h2>
          {user.email && <p className="mt-1 truncate text-sm text-muted-foreground">{user.email}</p>}
          <dl className="mt-5 space-y-4 border-t border-border pt-5 text-sm">
            {[
              { label: "University", value: user.university },
              { label: "Field of Study", value: user.fieldOfStudy },
              { label: "Current Level", value: user.level },
            ].map((row) => (
              <div key={row.label}>
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="mt-0.5 text-foreground">{row.value || "Not added yet"}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-5">
            <span className={tag}>{k.completedTasks} tasks completed</span>
            <span className={tag}>{k.portfolioProjects} verified</span>
          </div>
        </section>

        <form onSubmit={onSubmit} noValidate className={`${card} space-y-5 p-6`}>
          <h2 className="text-base font-semibold text-foreground">Edit profile</h2>
          <Field id="fullName" label="Full Name" error={error || undefined}>
            <input id="fullName" autoComplete="name" className={inputClass} value={values.fullName} onChange={set("fullName")} />
          </Field>
          <Field id="email" label="Email">
            <input id="email" type="email" autoComplete="email" className={inputClass} value={values.email} onChange={set("email")} />
          </Field>
          <Field id="university" label="University" hint="optional">
            <input id="university" autoComplete="organization" className={inputClass} value={values.university} onChange={set("university")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="fieldOfStudy" label="Field of Study">
              <select id="fieldOfStudy" className={inputClass} value={values.fieldOfStudy} onChange={set("fieldOfStudy")}>
                <option value="">Select…</option>
                {fieldsOfStudy.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="level" label="Current Level">
              <select id="level" className={inputClass} value={values.level} onChange={set("level")}>
                <option value="">Select…</option>
                {levels.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className={btn.primary}>
              Save changes
            </button>
            {saved && (
              <p role="status" className="text-sm text-primary">
                Profile saved.
              </p>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
