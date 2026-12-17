import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";

import { aiCriterionSchema, type AiVerdict, type Gig } from "./micro-gigs";

const evaluationSchema = z.object({
  verdict: z.enum(["passed", "needs_revision"]),
  feedback: z.string().min(1),
  criteria: z.array(aiCriterionSchema).length(3),
});

const generatedCriteriaSchema = z.object({
  criteria: z.array(z.string().trim().min(5).max(220)).length(3),
});

function unavailable(error: unknown, action: string): never {
  if (error instanceof GatewayError) {
    console.error(`Lovable AI ${action} failed`, {
      code: error.code,
      httpStatus: error.httpStatus,
      outcome: error.outcome,
      recovery: error.recovery,
      ids: error.ids,
    });
  } else {
    console.error(`Lovable AI ${action} failed`, error);
  }
  throw new Error(`Lovable AI could not complete the ${action}. Your input is safe; please try again.`);
}

export async function evaluateSubmission(
  gig: Gig,
  repoUrl: string,
  snippet: string,
  criteriaConfirmed: boolean[],
): Promise<{ verdict: AiVerdict; feedback: string; criteria: z.infer<typeof aiCriterionSchema>[] }> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions:
        "You are ShadowDev's strict technical pre-check reviewer. Evaluate only the evidence supplied. You cannot open external links, so never assume what a repository or demo contains. Judge each acceptance criterion independently against the code/output snippet. A student's Yes checkbox is a claim, not evidence. If the snippet does not demonstrate a criterion, mark it false. Return needs_revision unless all three criteria are demonstrated. Keep each criterion comment and the overall feedback concise, specific and constructive.",
      input: [
        {
          role: "user",
          content: `Gig: ${gig.title}\nCompany: ${gig.companyName}\nDescription: ${gig.description}\nTech stack: ${gig.techStack.join(", ")}\n\nAcceptance criteria:\n${gig.acceptanceCriteria.map((criterion, index) => `${index + 1}. ${criterion}`).join("\n")}\n\nStudent-confirmed answers: ${criteriaConfirmed.map((confirmed, index) => `${index + 1}: ${confirmed ? "Yes" : "No"}`).join(", ")}\nSubmitted GitHub or live URL (not retrieved): ${repoUrl}\n\nCode/output snippet:\n\n${snippet}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "micro_gig_pre_check",
          strict: true,
          schema: {
            type: "object",
            properties: {
              verdict: { type: "string", enum: ["passed", "needs_revision"] },
              feedback: { type: "string" },
              criteria: {
                type: "array",
                minItems: 3,
                maxItems: 3,
                items: {
                  type: "object",
                  properties: {
                    index: { type: "integer", minimum: 1, maximum: 3 },
                    passed: { type: "boolean" },
                    feedback: { type: "string" },
                  },
                  required: ["index", "passed", "feedback"],
                  additionalProperties: false,
                },
              },
            },
            required: ["verdict", "feedback", "criteria"],
            additionalProperties: false,
          },
        },
      },
    });
    let output = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") output += event.delta;
      if (event.type === "response.failed") throw new Error("The AI review failed");
    }
    const parsed = evaluationSchema.parse(JSON.parse(output));
    const criteria = [...parsed.criteria].sort((a, b) => a.index - b.index);
    const allPassed = criteria.every((criterion) => criterion.passed);
    return {
      verdict: parsed.verdict === "passed" && allPassed ? "passed" : "needs_revision",
      feedback: parsed.feedback,
      criteria,
    };
  } catch (error) {
    unavailable(error, "submission pre-check");
  }
}

export async function generateAcceptanceCriteria(request: string): Promise<string[]> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions:
        "You write acceptance criteria for ShadowDev micro-gigs that take one to two hours. From one request, produce exactly three concise, objective criteria that can each be answered Yes or No. Each must be observable or testable from submitted code/output, cover a different requirement, and avoid subjective wording such as good, clean or nice without a measurable condition.",
      input: [{ role: "user", content: `Create three Yes/No acceptance criteria for this micro-gig request: ${request}` }],
      text: {
        format: {
          type: "json_schema",
          name: "micro_gig_acceptance_criteria",
          strict: true,
          schema: {
            type: "object",
            properties: {
              criteria: {
                type: "array",
                minItems: 3,
                maxItems: 3,
                items: { type: "string" },
              },
            },
            required: ["criteria"],
            additionalProperties: false,
          },
        },
      },
    });
    let output = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") output += event.delta;
      if (event.type === "response.failed") throw new Error("Criteria generation failed");
    }
    return generatedCriteriaSchema.parse(JSON.parse(output)).criteria;
  } catch (error) {
    unavailable(error, "criteria generation");
  }
}
