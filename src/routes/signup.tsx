import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AuthShell, Field, inputClass } from "@/components/site/Field";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SocialAuthButtons } from "@/components/site/SocialAuthButtons";
import { btn } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { fieldsOfStudy, levels } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { validateSignup, type SignupErrors, type SignupValues } from "@/lib/signup";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: pageMeta("Sign Up — ShadowDev", "Create a real ShadowDev student or company account for verified micro-gig work."),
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
  accountType: "student",
  companyName: "",
};

function SignupPage() {
  const { signUp } = useApp();
  const [values, setValues] = useState<SignupValues>(empty);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [confirmedEmail, setConfirmedEmail] = useState("");

  const set = (key: keyof SignupValues) => (event: { target: { value: string } }) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validateSignup(values);
    setErrors(next);
    setServerError("");
    if (Object.keys(next).length > 0) return;
    setPending(true);
    try {
      const result = await signUp({
        user: {
          fullName: values.fullName,
          email: values.email,
          university: values.university,
          fieldOfStudy: values.fieldOfStudy,
          level: values.level,
        },
        password: values.password,
        accountType: values.accountType,
        companyName: values.companyName,
      });
      if (result.confirmationRequired) setConfirmedEmail(values.email);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Your account could not be created.");
    } finally {
      setPending(false);
    }
  };

  return (
    <SiteLayout>
      <AuthShell
        title="Create your account"
        text="Join ShadowDev as a student or a company. Your account and work are saved in Lovable Cloud."
        footer={<>Already have an account? <Link to="/login" className="font-medium text-primary hover:underline">Login</Link></>}
      >
        {confirmedEmail ? (
          <div className="rounded-lg border border-primary/30 bg-primary/10 p-5 text-center" role="status">
            <CheckCircle2 className="mx-auto size-7 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-semibold text-foreground">Confirm your email</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">We sent a confirmation link to {confirmedEmail}. Open it, then log in to access your dashboard.</p>
            <Link to="/login" className={`${btn.primary} mt-5 w-full`}>Go to Login</Link>
          </div>
        ) : (
          <>
            <SocialAuthButtons />
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Social sign-up creates a student profile. Choose Company below with email sign-up to post and review gigs.</p>
            <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-border" /><span className="font-mono text-xs text-muted-foreground">OR EMAIL</span><span className="h-px flex-1 bg-border" /></div>
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <Field id="accountType" label="Account Type">
                <select id="accountType" className={inputClass} value={values.accountType} onChange={set("accountType")}>
                  <option value="student">Student — claim and submit work</option>
                  <option value="company">Company — post and review work</option>
                </select>
              </Field>
              {values.accountType === "company" && (
                <Field id="companyName" label="Company Name" error={errors.companyName}>
                  <input id="companyName" autoComplete="organization" className={inputClass} value={values.companyName} onChange={set("companyName")} />
                </Field>
              )}
              <Field id="fullName" label={values.accountType === "company" ? "Contact Full Name" : "Full Name"} error={errors.fullName}>
                <input id="fullName" autoComplete="name" className={inputClass} value={values.fullName} onChange={set("fullName")} />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input id="email" type="email" autoComplete="email" className={inputClass} placeholder="you@example.com" value={values.email} onChange={set("email")} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="password" label="Password" error={errors.password}><input id="password" type="password" autoComplete="new-password" className={inputClass} value={values.password} onChange={set("password")} /></Field>
                <Field id="confirmPassword" label="Confirm Password" error={errors.confirmPassword}><input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass} value={values.confirmPassword} onChange={set("confirmPassword")} /></Field>
              </div>
              <Field id="university" label="University" hint="optional"><input id="university" autoComplete="organization" className={inputClass} value={values.university} onChange={set("university")} /></Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="fieldOfStudy" label="Field of Study" error={errors.fieldOfStudy}>
                  <select id="fieldOfStudy" className={inputClass} value={values.fieldOfStudy} onChange={set("fieldOfStudy")}><option value="">Select…</option>{fieldsOfStudy.map((field) => <option key={field} value={field}>{field}</option>)}</select>
                </Field>
                <Field id="level" label="Current Level" error={errors.level}>
                  <select id="level" className={inputClass} value={values.level} onChange={set("level")}><option value="">Select…</option>{levels.map((level) => <option key={level} value={level}>{level}</option>)}</select>
                </Field>
              </div>
              {serverError && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{serverError}</p>}
              <button type="submit" className={`${btn.primary} w-full`} disabled={pending}>
                {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                {pending ? "Creating account…" : "Create Account"}
              </button>
            </form>
          </>
        )}
      </AuthShell>
    </SiteLayout>
  );
}
