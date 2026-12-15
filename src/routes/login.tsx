import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AuthShell, Field, inputClass } from "@/components/site/Field";
import { SiteLayout } from "@/components/site/SiteLayout";
import { btn } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: pageMeta("Login — ShadowDev", "Log in to your ShadowDev student dashboard."),
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { logIn } = useApp();
  const [email, setEmail] = useState("");
  const [showReset, setShowReset] = useState(false);

  const enter = (address: string) => {
    logIn(address);
    void navigate({ to: "/dashboard" });
  };
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // No passwords are stored yet: the email picks the profile saved in this browser.
    enter(email);
  };

  return (
    <SiteLayout>
      <AuthShell
        title="Welcome back"
        text="Log in to continue your projects."
        footer={
          <>
            New to ShadowDev?{" "}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              Sign Up
            </Link>
          </>
        }
      >
        <form onSubmit={onSubmit} className="space-y-5">
          <Field id="email" label="Email">
            <input id="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field id="password" label="Password">
            <input id="password" type="password" required autoComplete="current-password" className={inputClass} />
          </Field>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowReset(true)}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Forgot Password?
            </button>
          </div>
          {showReset && (
            <p role="status" className="rounded-md border border-info/30 bg-info/10 p-3 text-sm text-foreground">
              Password reset isn't available yet. For now, your email alone opens your dashboard.
            </p>
          )}
          <button type="submit" className={`${btn.primary} w-full`}>
            Login
          </button>
          <button type="button" className={`${btn.secondary} w-full`} onClick={() => enter("")}>
            Quick demo access
          </button>
        </form>
      </AuthShell>
    </SiteLayout>
  );
}
