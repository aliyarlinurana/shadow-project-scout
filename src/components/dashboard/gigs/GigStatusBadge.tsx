import { infoTag, okTag, tag } from "@/components/site/ui";
import type { GigStatus, SubmissionStatus } from "@/lib/micro-gigs";
import { cn } from "@/lib/utils";

const warnTag = cn(tag, "border-destructive/30 bg-destructive/10 text-destructive");

export function GigStatusBadge({ status, expired = false }: { status: GigStatus; expired?: boolean }) {
  if (status === "verified") return <span className={okTag}>Verified Work</span>;
  if (status === "pending_approval") return <span className={infoTag}>Pending Company Approval</span>;
  if (status === "claimed" && !expired) return <span className={infoTag}>Claimed</span>;
  return <span className={okTag}>Open</span>;
}

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
  if (status === "verified") return <span className={okTag}>Verified by Company</span>;
  if (status === "pending_company_approval") return <span className={infoTag}>Pending Company Approval</span>;
  return <span className={warnTag}>Needs Revision</span>;
}
