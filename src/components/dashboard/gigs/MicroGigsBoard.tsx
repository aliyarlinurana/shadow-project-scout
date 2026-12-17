import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, BadgeCheck, Clock3, LockKeyhole } from "lucide-react";
import { useState } from "react";

import { GigStatusBadge, SubmissionStatusBadge } from "@/components/dashboard/gigs/GigStatusBadge";
import { SubmissionWorkspace } from "@/components/dashboard/gigs/SubmissionWorkspace";
import { EmptyState } from "@/components/dashboard/parts";
import { btn, card, tag } from "@/components/site/ui";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { claimMicroGig } from "@/lib/micro-gigs.functions";
import {
  formatEstimatedTime,
  latestSubmissionFor,
  type Gig,
  type GigBoardData,
} from "@/lib/micro-gigs";

export function MicroGigsBoard({ data, initialGigId }: { data: GigBoardData; initialGigId?: string | undefined }) {
  const claim = useServerFn(claimMicroGig);
  const queryClient = useQueryClient();
  const initialGig = data.gigs.find((gig) => gig.id === initialGigId && gig.claimedBy === data.userId);
  const [workspaceGig, setWorkspaceGig] = useState<Gig | null>(initialGig ?? null);
  const mutation = useMutation({
    mutationFn: claim,
    onSuccess: async (gig) => {
      setWorkspaceGig(gig);
      await queryClient.invalidateQueries({ queryKey: ["gig-board"] });
    },
  });
  const isStudent = data.role === "student";

  return (
    <>
      {data.gigs.length === 0 ? (
        <EmptyState title="No micro-gigs yet" text="Company-posted, one-to-two-hour work will appear here." />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {data.gigs.map((gig) => {
            const expired = gig.status === "claimed" && !!gig.claimDeadline && new Date(gig.claimDeadline).getTime() <= Date.now();
            const mine = gig.claimedBy === data.userId;
            const latest = latestSubmissionFor(data.submissions, gig.id);
            const canClaim = isStudent && (gig.status === "open" || expired);
            const canOpen = isStudent && mine && (gig.status === "claimed" || gig.status === "pending_approval");
            return (
              <article key={gig.id} className={`${card} p-5 sm:p-6`} data-testid={`gig-${gig.slug}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs tracking-wider text-primary uppercase">{gig.companyName}</p>
                    <h2 className="mt-2 text-lg leading-snug font-semibold text-foreground">{gig.title}</h2>
                  </div>
                  {latest ? <SubmissionStatusBadge status={latest.status} /> : <GigStatusBadge status={gig.status} expired={expired} />}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{gig.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {gig.techStack.map((tech) => <span key={tech} className={tag}>{tech}</span>)}
                  <span className={tag}><Clock3 className="mr-1 inline size-3" aria-hidden="true" />{formatEstimatedTime(gig.estimatedMinutes)}</span>
                </div>
                <ol className="mt-5 space-y-2.5 border-t border-border pt-4">
                  {gig.acceptanceCriteria.map((criterion, index) => (
                    <li key={criterion} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 text-sm text-muted-foreground">
                      <span className="font-mono text-xs leading-5 text-primary">0{index + 1}</span>
                      <span>{criterion}<span className="ml-2 font-mono text-[10px] text-muted-foreground/70">YES / NO</span></span>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <p className="text-xs text-muted-foreground">
                    {gig.status === "verified" ? "Approved and verified by a company" : "Six-hour lock starts when claimed"}
                  </p>
                  {canClaim && (
                    <button type="button" className={btn.primary} disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { gigId: gig.id } })}>
                      <LockKeyhole className="size-4" aria-hidden="true" />
                      {mutation.isPending ? "Claiming…" : "Claim Gig"}
                    </button>
                  )}
                  {canOpen && (
                    <button type="button" className={btn.primary} onClick={() => setWorkspaceGig(gig)}>
                      {gig.status === "claimed" ? "Open Submission Workspace" : "View Submission"}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  )}
                  {!isStudent && gig.status === "verified" && <BadgeCheck className="size-5 text-primary" aria-label="Verified" />}
                  {isStudent && !canClaim && !canOpen && gig.status !== "verified" && (
                    <span className="text-sm text-muted-foreground">Locked by another student</span>
                  )}
                </div>
                {mutation.error && <p role="alert" className="mt-3 text-sm text-destructive">{mutation.error.message}</p>}
              </article>
            );
          })}
        </div>
      )}

      <Sheet open={workspaceGig !== null} onOpenChange={(open) => !open && setWorkspaceGig(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto border-border bg-card sm:max-w-2xl">
          {workspaceGig && (
            <>
              <SheetHeader className="text-left">
                <SheetTitle>Submission Workspace</SheetTitle>
                <SheetDescription>{workspaceGig.companyName} · {workspaceGig.title}</SheetDescription>
              </SheetHeader>
              <div className="mt-6">
                <SubmissionWorkspace
                  key={`${workspaceGig.id}-${workspaceGig.claimDeadline}`}
                  gig={workspaceGig}
                  previous={latestSubmissionFor(data.submissions, workspaceGig.id)}
                />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
