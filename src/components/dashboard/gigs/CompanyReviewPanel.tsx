import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BadgeCheck, Check, EyeOff, ExternalLink, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/dashboard/parts";
import { SubmissionStatusBadge } from "@/components/dashboard/gigs/GigStatusBadge";
import { btn, card, infoTag } from "@/components/site/ui";
import { approveMicroGigSubmission } from "@/lib/micro-gigs.functions";
import type { ReviewQueueItem } from "@/lib/micro-gigs";

export function CompanyReviewPanel({ items }: { items: ReviewQueueItem[] }) {
  const approve = useServerFn(approveMicroGigSubmission);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: approve,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["company-review"] }),
        queryClient.invalidateQueries({ queryKey: ["gig-board"] }),
      ]);
      toast.success("Work approved and verified", { description: "The full link and student identity are now visible." });
    },
  });

  if (items.length === 0) {
    return <EmptyState title="No submissions to review" text="Work that passes its real AI pre-check will appear here as an anonymous Blind Preview." />;
  }

  return (
    <div className="space-y-5">
      {items.map((item) => (
        <article key={item.submissionId} className={`${card} overflow-hidden`} data-testid={`review-${item.submissionId}`}>
          <div className="flex flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <p className="font-mono text-xs tracking-wider text-primary uppercase">{item.companyName}</p>
              <h2 className="mt-2 text-lg font-semibold text-foreground">{item.gigTitle}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.studentName} · {new Date(item.submittedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
            </div>
            <SubmissionStatusBadge status={item.status} />
          </div>

          <div className="border-y border-border bg-background p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-foreground">Blind Preview</h3>
              {!item.repoUrl && <span className={infoTag}><EyeOff className="size-3.5" aria-hidden="true" />Full link hidden</span>}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Student identity and the full work link stay hidden until company approval.</p>
            <pre className="mt-4 max-h-64 overflow-auto rounded-lg border border-border bg-card p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground">{item.snippet}</pre>
            {item.repoUrl ? (
              <a href={item.repoUrl} target="_blank" rel="noreferrer" className={`${btn.secondary} mt-4`}>
                Open Verified Work <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            ) : (
              <p className="mt-4 font-mono text-xs text-muted-foreground" data-testid="hidden-work-link">URL and student identity concealed</p>
            )}
          </div>

          <div className="p-6">
            <h3 className="text-sm font-semibold text-foreground">AI pre-check evidence</h3>
            <ul className="mt-4 space-y-3">
              {item.aiCriteria.map((criterion) => (
                <li key={criterion.index} className="flex gap-3 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-muted-foreground"><strong className="font-medium text-foreground">Criterion {criterion.index}:</strong> {criterion.feedback}</span>
                </li>
              ))}
            </ul>
            <blockquote className="mt-4 border-l-2 border-border-strong pl-4 text-sm leading-relaxed text-muted-foreground">{item.aiFeedback}</blockquote>
            {item.status === "pending_company_approval" && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                <p className="max-w-xl text-sm text-muted-foreground">Approve only after reviewing the evidence. This reveals the work link and adds verified work to the student's public portfolio.</p>
                <button type="button" className={btn.primary} disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { submissionId: item.submissionId } })}>
                  {mutation.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <BadgeCheck className="size-4" aria-hidden="true" />}
                  Approve & Verify Work
                </button>
              </div>
            )}
            {mutation.error && <p role="alert" className="mt-4 text-sm text-destructive">{mutation.error.message}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
