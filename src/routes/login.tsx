import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AuthShell, Field, inputClass } from "@/components/site/Field";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SocialAuthButtons } from "@/components/site/SocialAuthButtons";
import { btn } from "@/components/site/ui";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-state";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: pageMeta("Login — ShadowDev", "Log in to your real ShadowDev student or company dashboard.") }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { logIn } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [resetStatus, setResetStatus] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      await logIn(email, password);
      await navigate({ to: "/dashboard" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Login failed.");
    } finally {
      setPending(false);
    }
  };

  const resetPassword = async () => {
    setError("");
    setResetStatus("");
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter your account email first, then choose Forgot Password.");
      return;
    }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (resetError) setError(resetError.message);
    else setResetStatus("Password reset email sent. Open the link in your inbox to choose a new password.");
  };

  return (
    <SiteLayout>
      <AuthShell
        title="Welcome back"
        text="Log in to claim real micro-gigs or review company submissions."
        footer={<>New to ShadowDev? <Link to="/signup" className="font-medium text-primary hover:underline">Sign Up</Link></>}
      >
        <SocialAuthButtons />
        <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-border" /><span className="font-mono text-xs text-muted-foreground">OR EMAIL</span><span className="h-px flex-1 bg-border" /></div>
        <form onSubmit={onSubmit} className="space-y-5">
          <Field id="email" label="Email"><input id="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
          <Field id="password" label="Password"><input id="password" type="password" required autoComplete="current-password" className={inputClass} value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
          <div className="flex justify-end"><button type="button" onClick={() => void resetPassword()} className="text-sm text-muted-foreground transition-colors hover:text-foreground">Forgot Password?</button></div>
          {resetStatus && <p role="status" className="rounded-md border border-info/30 bg-info/10 p-3 text-sm text-info">{resetStatus}</p>}
          {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <button type="submit" className={`${btn.primary} w-full`} disabled={pending}>
            {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {pending ? "Logging in…" : "Login"}
          </button>
        </form>
      </AuthShell>
    </SiteLayout>
  );
}
