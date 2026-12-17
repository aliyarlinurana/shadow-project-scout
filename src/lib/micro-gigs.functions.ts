import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Tables } from "@/integrations/supabase/types";

import {
  aiCriteriaResultSchema,
  criteriaRequestSchema,
  postGigInputSchema,
  precheckInputSchema,
  type AccountRole,
  type Gig,
  type GigBoardData,
  type ReviewQueueItem,
  type Submission,
} from "./micro-gigs";

function mapGig(row: Tables<"gigs">): Gig {
  return {
    id: row.id,
    slug: row.slug,
    companyId: row.company_id,
    companyName: row.company_name,
    title: row.title,
    description: row.description,
    techStack: row.tech_stack,
    estimatedMinutes: row.estimated_minutes,
    acceptanceCriteria: row.acceptance_criteria,
    status: row.status,
    claimedBy: row.claimed_by,
    claimDeadline: row.claim_deadline,
    createdAt: row.created_at,
  };
}

function mapSubmission(row: Tables<"submissions">): Submission {
  return {
    id: row.id,
    gigId: row.gig_id,
    studentId: row.student_id,
    repoUrl: row.repo_url,
    snippet: row.snippet,
    criteriaConfirmed: row.criteria_confirmed,
    aiStatus: row.ai_status,
    aiFeedback: row.ai_feedback,
    aiCriteria: aiCriteriaResultSchema.parse(row.ai_criteria),
    status: row.status,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
  };
}

export const getGigBoard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<GigBoardData> => {
    const [{ data: roleRow, error: roleError }, { data: gigs, error: gigsError }] = await Promise.all([
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId).single(),
      context.supabase.from("gigs").select("*").order("created_at", { ascending: true }),
    ]);
    if (roleError || !roleRow) throw new Error("Your account role could not be loaded.");
    if (gigsError) throw new Error("The micro-gig board could not be loaded.");
    const role = roleRow.role as AccountRole;
    let submissions: Submission[] = [];
    if (role === "student") {
      const { data, error } = await context.supabase
        .from("submissions")
        .select("*")
        .eq("student_id", context.userId)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw new Error("Your submissions could not be loaded.");
      submissions = data.map(mapSubmission);
    }
    return {
      gigs: (gigs ?? []).map(mapGig),
      submissions,
      role,
      userId: context.userId,
      serverNow: new Date().toISOString(),
    };
  });

export const claimMicroGig = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ gigId: z.string().uuid() }).parse(input))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: claimed, error } = await context.supabase.rpc("claim_gig", { p_gig_id: data.gigId });
    if (error || !claimed) throw new Error(error?.message ?? "This gig could not be claimed.");
    return mapGig(claimed);
  });

export const runAiPrecheck = createServerFn({ method: "POST" })
  .inputValidator(precheckInputSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: role, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "student",
    });
    if (roleError || !role) throw new Error("Only student accounts can submit micro-gig work.");
    const { data: row, error: gigError } = await context.supabase
      .from("gigs")
      .select("*")
      .eq("id", data.gigId)
      .single();
    if (gigError || !row) throw new Error("This micro-gig is no longer available.");
    const gig = mapGig(row);
    if (
      gig.status !== "claimed" ||
      gig.claimedBy !== context.userId ||
      !gig.claimDeadline ||
      new Date(gig.claimDeadline).getTime() <= Date.now()
    ) {
      throw new Error("Your six-hour claim is no longer active. Claim an open gig to continue.");
    }

    const { evaluateSubmission } = await import("./micro-gigs-ai.server");
    const evaluation = await evaluateSubmission(
      gig,
      data.repoUrl,
      data.snippet,
      data.criteriaConfirmed,
    );
    const { data: saved, error } = await context.supabase.rpc("finalize_submission", {
      p_gig_id: data.gigId,
      p_repo_url: data.repoUrl,
      p_snippet: data.snippet,
      p_criteria_confirmed: data.criteriaConfirmed,
      p_ai_status: evaluation.verdict,
      p_ai_feedback: evaluation.feedback,
      p_ai_criteria: evaluation.criteria,
    });
    if (error || !saved) throw new Error(error?.message ?? "Your reviewed submission could not be saved.");
    return mapSubmission(saved);
  });

export const generateGigCriteria = createServerFn({ method: "POST" })
  .inputValidator(criteriaRequestSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: allowed, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "company",
    });
    if (error || !allowed) throw new Error("Only company accounts can generate gig criteria.");
    const { generateAcceptanceCriteria } = await import("./micro-gigs-ai.server");
    return { criteria: await generateAcceptanceCriteria(data.request) };
  });

export const postMicroGig = createServerFn({ method: "POST" })
  .inputValidator(postGigInputSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: profile, error: profileError } = await context.supabase
      .from("profiles")
      .select("company_name, full_name")
      .eq("id", context.userId)
      .single();
    if (profileError || !profile) throw new Error("Your company profile could not be loaded.");
    const slugBase = data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 52);
    const { data: saved, error } = await context.supabase
      .from("gigs")
      .insert({
        slug: `${slugBase || "micro-gig"}-${crypto.randomUUID().slice(0, 8)}`,
        company_id: context.userId,
        company_name: profile.company_name || profile.full_name,
        title: data.title,
        description: data.description,
        tech_stack: data.techStack,
        estimated_minutes: data.estimatedMinutes,
        acceptance_criteria: data.acceptanceCriteria,
      })
      .select("*")
      .single();
    if (error || !saved) throw new Error(error?.message ?? "The micro-gig could not be posted.");
    return mapGig(saved);
  });

export const getCompanyReviewQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ReviewQueueItem[]> => {
    const { data, error } = await context.supabase.rpc("company_review_queue");
    if (error) throw new Error(error.message);
    return data.map((row) => ({
      submissionId: row.submission_id,
      gigId: row.gig_id,
      gigTitle: row.gig_title,
      companyName: row.company_name,
      snippet: row.snippet,
      criteriaConfirmed: row.criteria_confirmed,
      aiStatus: row.ai_status,
      aiFeedback: row.ai_feedback,
      aiCriteria: aiCriteriaResultSchema.parse(row.ai_criteria),
      status: row.status,
      submittedAt: row.submitted_at,
      reviewedAt: row.reviewed_at,
      repoUrl: row.repo_url,
      studentName: row.student_name,
    }));
  });

export const approveMicroGigSubmission = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ submissionId: z.string().uuid() }).parse(input))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: approved, error } = await context.supabase.rpc("approve_submission", {
      p_submission_id: data.submissionId,
    });
    if (error || !approved) throw new Error(error?.message ?? "The submission could not be approved.");
    return approved;
  });

export const getPublicMicroGigPortfolio = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ username: z.string().trim().min(3).max(32) }).parse(input))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) throw new Error("Public portfolios are temporarily unavailable.");
    const publicClient = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const { data: profile, error: profileError } = await publicClient
      .from("profiles")
      .select("*")
      .eq("username", data.username)
      .maybeSingle();
    if (profileError) throw new Error("This portfolio could not be loaded.");
    if (!profile) return null;
    const { data: submissions, error } = await publicClient
      .from("submissions")
      .select("*")
      .eq("student_id", profile.id)
      .eq("status", "verified")
      .order("reviewed_at", { ascending: false })
      .limit(50);
    if (error) throw new Error("Verified work could not be loaded.");
    const gigIds = [...new Set(submissions.map((submission) => submission.gig_id))];
    const { data: gigs, error: gigsError } = gigIds.length
      ? await publicClient.from("gigs").select("*").in("id", gigIds)
      : { data: [], error: null };
    if (gigsError) throw new Error("Verified gig details could not be loaded.");
    return {
      profile,
      submissions: submissions.map(mapSubmission),
      gigs: gigs.map(mapGig),
    };
  });
