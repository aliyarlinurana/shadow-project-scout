import { z } from "zod";

export type AccountRole = "student" | "company";
export type GigStatus = "open" | "claimed" | "pending_approval" | "verified";
export type SubmissionStatus = "needs_revision" | "pending_company_approval" | "verified";
export type AiVerdict = "passed" | "needs_revision";

export type Gig = {
  id: string;
  slug: string;
  companyId: string | null;
  companyName: string;
  title: string;
  description: string;
  techStack: string[];
  estimatedMinutes: number;
  acceptanceCriteria: string[];
  status: GigStatus;
  claimedBy: string | null;
  claimDeadline: string | null;
  createdAt: string;
};

export const aiCriterionSchema = z.object({
  index: z.number().int().min(1).max(3),
  passed: z.boolean(),
  feedback: z.string(),
});
export type AiCriterionResult = z.infer<typeof aiCriterionSchema>;

export const aiCriteriaResultSchema = z.array(aiCriterionSchema).length(3);

export type Submission = {
  id: string;
  gigId: string;
  studentId: string;
  repoUrl: string;
  snippet: string;
  criteriaConfirmed: boolean[];
  aiStatus: AiVerdict;
  aiFeedback: string;
  aiCriteria: AiCriterionResult[];
  status: SubmissionStatus;
  reviewedAt: string | null;
  createdAt: string;
};

export type ReviewQueueItem = {
  submissionId: string;
  gigId: string;
  gigTitle: string;
  companyName: string;
  snippet: string;
  criteriaConfirmed: boolean[];
  aiStatus: AiVerdict;
  aiFeedback: string;
  aiCriteria: AiCriterionResult[];
  status: SubmissionStatus;
  submittedAt: string;
  reviewedAt: string | null;
  repoUrl: string | null;
  studentName: string;
};

export type GigBoardData = {
  gigs: Gig[];
  submissions: Submission[];
  role: AccountRole;
  userId: string;
  serverNow: string;
};

export const postGigInputSchema = z.object({
  title: z.string().trim().min(5).max(140),
  description: z.string().trim().min(10).max(1200),
  techStack: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
  estimatedMinutes: z.number().int().min(30).max(240),
  acceptanceCriteria: z.array(z.string().trim().min(5).max(220)).length(3),
});

export const precheckInputSchema = z.object({
  gigId: z.string().uuid(),
  repoUrl: z.string().trim().url().max(500),
  snippet: z.string().trim().min(20).max(12000),
  criteriaConfirmed: z
    .array(z.boolean())
    .length(3)
    .refine((items) => items.every(Boolean), "Confirm all three criteria before submitting."),
});

export const criteriaRequestSchema = z.object({
  request: z.string().trim().min(10).max(500),
});

export function formatEstimatedTime(minutes: number): string {
  return minutes % 60 === 0 ? `${minutes / 60} hr${minutes === 60 ? "" : "s"}` : `${minutes / 60} hrs`;
}

export function formatCountdown(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export function latestSubmissionFor(submissions: Submission[], gigId: string): Submission | undefined {
  return submissions.find((submission) => submission.gigId === gigId);
}
