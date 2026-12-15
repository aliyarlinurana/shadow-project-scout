import { describe, expect, it } from "vitest";

import { projects } from "@/lib/content";
import {
  advance,
  emptyState,
  firstName,
  joinProject,
  kpis,
  logIn,
  nameFromEmail,
  progressOf,
  publishProject,
  REVIEW_MS,
  signUp,
  submitTask,
  validateSubmission,
  type AppState,
  type SubmissionValues,
} from "@/lib/journey";

const user = {
  fullName: "Nurana Aliyarli",
  email: "nurana@example.com",
  university: "Baku State University",
  fieldOfStudy: "Computer Science",
  level: "Final-year student",
};
const work: SubmissionValues = {
  repoUrl: "https://github.com/nurana/food-delivery",
  demoUrl: "",
  description: "Project structure with navigation.",
  comments: "",
  files: [],
};
const SLUG = "food-delivery-app";

/** Submits a task and lets the mentor review land. */
function submitAndReview(state: AppState, index: number, at: number) {
  return advance(submitTask(state, SLUG, index, work, at), at + REVIEW_MS);
}

describe("accounts", () => {
  it("keeps exactly what the student entered at sign-up", () => {
    const state = signUp(emptyState(), user, 0);
    expect(state.user).toEqual(user);
    expect(firstName(state.user?.fullName ?? "")).toBe("Nurana");
  });

  it("takes the name from the email on login", () => {
    expect(nameFromEmail("leyla.hasanova92@mail.com")).toBe("Leyla Hasanova");
    expect(logIn(emptyState(), "kamran_aliyev@mail.com", 0).user?.fullName).toBe("Kamran Aliyev");
  });

  it("defaults to Student Developer for quick demo access", () => {
    expect(logIn(emptyState(), "", 0).user?.fullName).toBe("Student Developer");
  });

  it("restores the saved profile and progress when the same email logs in again", () => {
    const joined = joinProject(signUp(emptyState(), user, 0), SLUG, 1);
    const back = logIn({ ...joined, signedIn: false }, "NURANA@example.com", 2);
    expect(back.user?.fullName).toBe("Nurana Aliyarli");
    expect(back.enrollments).toHaveLength(1);
  });
});

describe("catalog", () => {
  it("gives every project five tasks", () => {
    expect(projects.length).toBeGreaterThanOrEqual(6);
    for (const p of projects) expect(p.tasks).toHaveLength(5);
  });

  it("uses the Food Delivery App tasks from the brief", () => {
    expect(projects.find((p) => p.slug === SLUG)?.tasks.map((t) => t.title)).toEqual([
      "Create project structure",
      "Design homepage",
      "Create restaurant listing",
      "Develop ordering system",
      "Test and submit the project",
    ]);
  });
});

describe("project journey", () => {
  const joined = joinProject(signUp(emptyState(), user, 0), SLUG, 0);

  it("adds a joined project to My Projects once", () => {
    expect(joined.enrollments.map((e) => e.slug)).toEqual([SLUG]);
    expect(joinProject(joined, SLUG, 5).enrollments).toHaveLength(1);
    expect(kpis(joined)).toMatchObject({ activeProjects: 1, completedTasks: 0, pendingTasks: 5 });
  });

  it("moves a submitted task to Under Review, then Completed, and recalculates progress", () => {
    const submitted = submitTask(joined, SLUG, 0, work, 1000);
    expect(submitted.enrollments[0]?.tasks[0]?.status).toBe("submitted");
    const reviewing = advance(submitted, 1000 + 2000);
    expect(reviewing.enrollments[0]?.tasks[0]?.status).toBe("under_review");
    const done = advance(reviewing, 1000 + REVIEW_MS);
    const enrollment = done.enrollments[0];
    expect(enrollment?.tasks[0]?.status).toBe("completed");
    expect(enrollment && progressOf(enrollment)).toMatchObject({ done: 1, remaining: 4, percent: 20 });
    expect(kpis(done)).toMatchObject({ completedTasks: 1, pendingTasks: 4, receivedFeedback: 1 });
  });

  it("sends the third task back once, then approves the resubmission", () => {
    const first = submitAndReview(joined, 2, 0);
    expect(first.enrollments[0]?.tasks[2]?.status).toBe("needs_improvement");
    expect(first.feedback[0]?.verdict).toBe("changes");
    const second = submitAndReview(first, 2, 20_000);
    expect(second.enrollments[0]?.tasks[2]?.status).toBe("completed");
  });

  it("publishes to the portfolio only when every task is completed", () => {
    let state = joined;
    for (const i of [0, 1, 2, 2, 3]) state = submitAndReview(state, i, state.activity.length * 10_000);
    expect(publishProject(state, SLUG, 1).enrollments[0]?.publishedAt).toBeNull();

    state = submitAndReview(state, 4, 900_000);
    const published = publishProject(state, SLUG, 950_000);
    expect(published.enrollments[0]?.publishedAt).toBe(950_000);
    expect(kpis(published)).toMatchObject({ activeProjects: 0, completedTasks: 5, pendingTasks: 0, portfolioProjects: 1 });
  });
});

describe("validateSubmission", () => {
  it("accepts a repository link and a description without a live demo", () => {
    expect(validateSubmission(work)).toEqual({});
  });

  it("requires a repository link and a description", () => {
    const errors = validateSubmission({ ...work, repoUrl: "my repo", description: " " });
    expect(errors.repoUrl).toBeDefined();
    expect(errors.description).toBeDefined();
  });
});
