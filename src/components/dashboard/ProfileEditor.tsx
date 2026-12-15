import { Plus, X } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { toast } from "sonner";

import { Field, inputClass } from "@/components/site/Field";
import { btn, card, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { fieldsOfStudy, levels } from "@/lib/content";
import { portfolioUsername, validateProfile, type ProfileErrors, type User } from "@/lib/journey";
import { cn } from "@/lib/utils";

const blank: User = { fullName: "", email: "", university: "", fieldOfStudy: "", level: "" };
const areaClass = cn(inputClass, "h-auto min-h-28 py-2.5 leading-relaxed");

export function ProfileEditor() {
  const { state, updateProfile } = useApp();
  const user = state.user ?? blank;
  const [values, setValues] = useState<User>(user);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [skill, setSkill] = useState("");
  const [skillError, setSkillError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (key: keyof User) => (event: { target: { value: string } }) => {
    setSaved(false);
    setValues((current) => ({ ...current, [key]: event.target.value }));
  };

  const addSkill = () => {
    const next = skill.trim();
    if (!next) return;
    const skills = values.skills ?? [];
    if (skills.some((item) => item.toLowerCase() === next.toLowerCase())) {
      setSkillError("That skill is already in your list.");
      return;
    }
    if (skills.length >= 12) {
      setSkillError("Keep your strongest 12 skills.");
      return;
    }
    setValues((current) => ({ ...current, skills: [...skills, next] }));
    setSkill("");
    setSkillError("");
    setSaved(false);
  };

  const onSkillKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" && event.key !== ",") return;
    event.preventDefault();
    addSkill();
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateProfile(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const next = { ...values, username: portfolioUsername(values) };
    updateProfile(next);
    setValues(next);
    setSaved(true);
    toast.success("Profile saved", {
      description: "Your dashboard and portfolio preview are up to date.",
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className={`${card} space-y-8 p-6 sm:p-7`}>
      <section aria-labelledby="personal-details">
        <div className="mb-5">
          <h2 id="personal-details" className="text-base font-semibold text-foreground">
            Personal details
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The essentials employers and mentors see.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="fullName" label="Full Name" error={errors.fullName}>
            <input
              id="fullName"
              autoComplete="name"
              className={inputClass}
              value={values.fullName}
              onChange={set("fullName")}
            />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={inputClass}
              value={values.email}
              onChange={set("email")}
            />
          </Field>
          <Field id="university" label="University" hint="optional">
            <input
              id="university"
              autoComplete="organization"
              className={inputClass}
              value={values.university}
              onChange={set("university")}
            />
          </Field>
          <Field id="major" label="Major" hint="optional">
            <input
              id="major"
              className={inputClass}
              placeholder="e.g. Computer Engineering"
              value={values.major ?? ""}
              onChange={set("major")}
            />
          </Field>
          <Field
            id="graduationYear"
            label="Graduation Year"
            hint="optional"
            error={errors.graduationYear}
          >
            <input
              id="graduationYear"
              inputMode="numeric"
              maxLength={4}
              className={inputClass}
              placeholder="2027"
              value={values.graduationYear ?? ""}
              onChange={set("graduationYear")}
            />
          </Field>
          <Field id="fieldOfStudy" label="IT Field">
            <select
              id="fieldOfStudy"
              className={inputClass}
              value={values.fieldOfStudy}
              onChange={set("fieldOfStudy")}
            >
              <option value="">Select…</option>
              {fieldsOfStudy.map((field) => (
                <option key={field} value={field}>
                  {field}
                </option>
              ))}
            </select>
          </Field>
          <Field id="level" label="Current Level">
            <select id="level" className={inputClass} value={values.level} onChange={set("level")}>
              <option value="">Select…</option>
              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section aria-labelledby="professional-profile" className="border-t border-border pt-7">
        <div className="mb-5">
          <h2 id="professional-profile" className="text-base font-semibold text-foreground">
            Professional profile
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add the skills, links and story that make your work yours.
          </p>
        </div>
        <div className="space-y-5">
          <div>
            <Field id="skill" label="Skills" hint="up to 12" error={skillError || undefined}>
              <div className="flex gap-2">
                <input
                  id="skill"
                  className={inputClass}
                  placeholder="e.g. React"
                  value={skill}
                  onChange={(event) => {
                    setSkill(event.target.value);
                    setSkillError("");
                  }}
                  onKeyDown={onSkillKeyDown}
                />
                <button type="button" className={`${btn.secondary} shrink-0`} onClick={addSkill}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add
                </button>
              </div>
            </Field>
            {(values.skills ?? []).length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Your skills">
                {(values.skills ?? []).map((item) => (
                  <li key={item} className={cn(tag, "gap-1.5 py-1 text-foreground")}>
                    {item}
                    <button
                      type="button"
                      aria-label={`Remove ${item}`}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                      onClick={() =>
                        setValues((current) => ({
                          ...current,
                          skills: (current.skills ?? []).filter((value) => value !== item),
                        }))
                      }
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="githubUrl" label="GitHub URL" hint="optional" error={errors.githubUrl}>
              <input
                id="githubUrl"
                type="url"
                inputMode="url"
                className={inputClass}
                placeholder="https://github.com/username"
                value={values.githubUrl ?? ""}
                onChange={set("githubUrl")}
              />
            </Field>
            <Field id="linkedinUrl" label="LinkedIn URL" hint="optional" error={errors.linkedinUrl}>
              <input
                id="linkedinUrl"
                type="url"
                inputMode="url"
                className={inputClass}
                placeholder="https://linkedin.com/in/username"
                value={values.linkedinUrl ?? ""}
                onChange={set("linkedinUrl")}
              />
            </Field>
          </div>
          <Field id="bio" label="Bio" hint={`${(values.bio ?? "").length}/500`}>
            <textarea
              id="bio"
              maxLength={500}
              className={areaClass}
              placeholder="What you build, what you are learning and the kind of team you want to join."
              value={values.bio ?? ""}
              onChange={set("bio")}
            />
          </Field>
          <Field id="username" label="Public Portfolio Username" error={errors.username}>
            <div className="flex h-10 items-center rounded-md border border-input bg-background text-sm focus-within:border-primary">
              <span className="hidden border-r border-border px-3 font-mono text-xs text-muted-foreground sm:block">
                shadowdev.com/portfolio/
              </span>
              <input
                id="username"
                className="min-w-0 flex-1 bg-transparent px-3 font-mono text-sm text-foreground outline-hidden"
                value={values.username ?? portfolioUsername(values)}
                onChange={set("username")}
              />
            </div>
          </Field>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
        <button type="submit" className={btn.primary}>
          Save changes
        </button>
        {saved && (
          <p role="status" className="text-sm text-primary">
            All profile fields saved.
          </p>
        )}
      </div>
    </form>
  );
}
