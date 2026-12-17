import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AuthShell, Field, inputClass } from "@/components/site/Field";
import { SiteLayout } from "@/components/site/SiteLayout";
import { btn } from "@/components/site/ui";
import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: pageMeta("Reset Password — ShadowDev", "Choose a new password for your ShadowDev account.") }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirmation) return setError("Passwords do not match.");
    setPending(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setPending(false);
      return;
    }
    await supabase.auth.signOut();
    await navigate({ to: "/login" });
  };

  return (
    <SiteLayout>
      <AuthShell title="Choose a new password" text="Use at least eight characters. You will log in again after saving." footer={<Link to="/login" className="text-primary hover:underline">Back to Login</Link>}>
        <form onSubmit={submit} className="space-y-5">
          <Field id="new-password" label="New Password"><input id="new-password" type="password" autoComplete="new-password" className={inputClass} value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
          <Field id="confirm-new-password" label="Confirm New Password"><input id="confirm-new-password" type="password" autoComplete="new-password" className={inputClass} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></Field>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="submit" className={`${btn.primary} w-full`} disabled={pending}>{pending ? "Saving…" : "Save New Password"}</button>
        </form>
      </AuthShell>
    </SiteLayout>
  );
}
