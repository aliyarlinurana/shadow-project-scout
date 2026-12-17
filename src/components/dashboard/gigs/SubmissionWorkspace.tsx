import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, CircleX, Clock3, LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Field, inputClass } from "@/components/site/Field";
import { btn, card, okTag, tag } from "@/components/site/ui";
import { runAiPrecheck } from "@/lib/micro-gigs.functions";
import {
  formatCountdown,
  type Gig,
  type Submission,
} from "@/lib/micro-gigs";
import { cn } from "@/lib/utils";

function ClaimCountdown({ deadline }: { deadline: string }) {
  const [remaining, setRemaining] = useState(() => new Date(deadline).getTime() - Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setRemaining(new Date(deadline).getTime() - Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [deadline]);
  return (
    <span className={cn(tag, "gap-2 text-foreground")} data-testid="claim-countdown">
      <Clock3 className="size-3.5 text-primary" aria-hidden="true" />
      {remaining > 0 ? `${formatCountdown(remaining)} remaining` : "Claim expired"}
    </span>
  );
}

export function SubmissionWorkspace({ gig, previous }: { gig: Gig; previous?: Submission | undefined }) {
  const runCheck = useServerFn(runAiPrecheck);
  const queryClient = useQueryClient();
  const [repoUrl, setRepoUrl] = useState(previous?.repoUrl ?? "");
  const [snippet, setSnippet] = useState(previous?.snippet ?? "");
  const [confirmed, setConfirmed] = useState<boolean[]>(previous?.criteriaConfirmed ?? [false, false, false]);
  const [result, setResult] = useState<Submission | undefined>(previous);
  const [formError, setFormError] = useState("");
  const mutation = useMutation({
    mutationFn: runCheck,
    onSuccess: async (submission) => {
      setResult(submission);
      setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["gig-board"] });
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!confirmed.every(Boolean)) {
      setFormError("Confirm all three acceptance criteria before running the pre-check.");
      return;
    }
    try {
      new URL(repoUrl);
    } catch {
      setFormError("Enter a full GitHub or live URL, including https://.");
      return;
    }
    if (snippet.trim().length < 20) {
      setFormError("Add at least 20 characters of code or output so the AI has evidence to review.");
      return;
    }
    mutation.mutate({ data: { gigId: gig.id, repoUrl, snippet, criteriaConfirmed: confirmed } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background p-4">
        <div>
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">Active claim</p>
          <p className="mt-1 text-sm text-foreground">{gig.companyName} · {gig.estimatedMinutes / 60} hrs estimated</p>
        </div>
        {gig.claimDeadline && <ClaimCountdown deadline={gig.claimDeadline} />}
      </div>

      {result && (
        <section className={cn(card, "p-5")} aria-live="polite" data-testid="ai-result">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold text-foreground">Latest AI pre-check</h3>
            <span className={result.aiStatus === "passed" ? okTag : cn(tag, "border-destructive/30 bg-destructive/10 text-destructive")}>
              {result.aiStatus === "passed" ? "PASSED AI PRE-CHECK" : "NEEDS REVISION"}
            </span>
          </div>
          <ul className="mt-5 space-y-3">
            {result.aiCriteria.map((criterion, index) => (
              <li key={`${criterion.index}-${index}`} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                {criterion.passed ? (
                  <Check className="mt-0.5 size-4 text-primary" aria-label="Passed" />
                ) : (
                  <CircleX className="mt-0.5 size-4 text-destructive" aria-label="Needs revision" />
                )}
                <div>
                  <p className="text-sm font-medium text-foreground">{gig.acceptanceCriteria[index]}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{criterion.feedback}</p>
                </div>
              </li>
            ))}
          </ul>
          <blockquote className="mt-5 border-l-2 border-border-strong pl-4 text-sm leading-relaxed text-muted-foreground">
            {result.aiFeedback}
          </blockquote>
          {result.status === "pending_company_approval" && (
            <p className="mt-5 rounded-md border border-info/30 bg-info/10 p-3 text-sm text-info">
              Your submission is now Pending Company Approval. It is not verified yet.
            </p>
          )}
        </section>
      )}

      {result?.status !== "pending_company_approval" && result?.status !== "verified" && (
        <form onSubmit={submit} className="space-y-5">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">Acceptance criteria</legend>
            <p className="mt-1 text-sm text-muted-foreground">Confirm each item honestly, then provide evidence below.</p>
            <div className="mt-4 space-y-3">
              {gig.acceptanceCriteria.map((criterion, index) => (
                <label key={criterion} className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-lg border border-border bg-background p-3.5 text-sm text-foreground">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 accent-primary"
                    checked={confirmed[index] ?? false}
                    onChange={(event) => setConfirmed((current) => current.map((value, i) => i === index ? event.target.checked : value))}
                  />
                  <span>{criterion}<span className="ml-2 font-mono text-xs text-muted-foreground">Yes / No</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <Field id="workspace-url" label="GitHub or Live URL">
            <input id="workspace-url" type="url" inputMode="url" className={inputClass} placeholder="https://github.com/you/work" value={repoUrl} onChange={(event) => setRepoUrl(event.target.value)} />
          </Field>
          <Field id="workspace-snippet" label="Code or Output Snippet" hint={`${snippet.length}/12000`}>
            <textarea
              id="workspace-snippet"
              className={cn(inputClass, "h-auto min-h-44 py-3 font-mono text-xs leading-relaxed")}
              placeholder="Paste the relevant code, test output or CSV sample. The AI evaluates this evidence; it does not open your link."
              maxLength={12000}
              value={snippet}
              onChange={(event) => setSnippet(event.target.value)}
            />
          </Field>
          {(formError || mutation.error) && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {formError || mutation.error?.message}
            </p>
          )}
          <button type="submit" className={`${btn.primary} w-full`} disabled={mutation.isPending}>
            {mutation.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
            {mutation.isPending ? "Running real AI pre-check…" : "Run AI Pre-Check & Submit"}
          </button>
        </form>
      )}
    </div>
  );
}
