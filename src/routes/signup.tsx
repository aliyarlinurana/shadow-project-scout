import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AuthShell, Field, inputClass } from "@/components/site/Field";
import { SiteLayout } from "@/components/site/SiteLayout";
import { btn } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { fieldsOfStudy, levels } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { validateSignup, type SignupErrors, type SignupValues } from "@/lib/signup";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: pageMeta(
      "Sign Up — ShadowDev",
      "Create your ShadowDev account and start building real-world IT experience.",
    ),
  }),
  component: SignupPage,
});

const empty: SignupValues = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  university: "",
  fieldOfStudy: "",
  level: "",
};

function SignupPage() {
  const navigate = useNavigate();
  const { signUp } = useApp();
  const [values, setValues] = useState<SignupValues>(empty);
  const [errors, setErrors] = useState<SignupErrors>({});

  const set = (key: keyof SignupValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = validateSignup(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    // The password is checked but never stored: accounts live in this browser only.
    signUp({
      fullName: values.fullName,
      email: values.email,
      university: values.university,
      fieldOfStudy: values.fieldOfStudy,
      level: values.level,
    });
    void navigate({ to: "/dashboard" });
  };

  return (
    <SiteLayout>
      <AuthShell
        title="Create your account"
        text="Start building experience you can show."
        footer={
          <>
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Login
            </Link>
          </>
        }
      >
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <Field id="fullName" label="Full Name" error={errors.fullName}>
            <input id="fullName" autoComplete="name" className={inputClass} value={values.fullName} onChange={set("fullName")} />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input id="email" type="email" autoComplete="email" className={inputClass} placeholder="you@example.com" value={values.email} onChange={set("email")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="password" label="Password" error={errors.password}>
              <input id="password" type="password" autoComplete="new-password" className={inputClass} value={values.password} onChange={set("password")} />
            </Field>
            <Field id="confirmPassword" label="Confirm Password" error={errors.confirmPassword}>
              <input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass} value={values.confirmPassword} onChange={set("confirmPassword")} />
            </Field>
          </div>
          <Field id="university" label="University" hint="optional">
            <input id="university" autoComplete="organization" className={inputClass} value={values.university} onChange={set("university")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="fieldOfStudy" label="Field of Study" error={errors.fieldOfStudy}>
              <select id="fieldOfStudy" className={inputClass} value={values.fieldOfStudy} onChange={set("fieldOfStudy")}>
                <option value="">Select…</option>
                {fieldsOfStudy.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="level" label="Current Level" error={errors.level}>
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
          <button type="submit" className={`${btn.primary} w-full`}>
            Create Account
          </button>
        </form>
      </AuthShell>
    </SiteLayout>
  );
}
