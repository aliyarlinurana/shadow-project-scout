import { projects, type Project } from "./content";

export type User = {
  fullName: string;
  email: string;
  university: string;
  fieldOfStudy: string;
  level: string;
  major?: string;
  graduationYear?: string;
  skills?: string[];
  githubUrl?: string;
  linkedinUrl?: string;
  bio?: string;
  username?: string;
};

export type TaskStatus =
  "not_started" | "in_progress" | "submitted" | "under_review" | "completed" | "needs_improvement";

export const statusLabel: Record<TaskStatus, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  submitted: "Submitted",
  under_review: "Under Review",
  completed: "Completed",
  needs_improvement: "Needs Improvement",
};

export type SubmissionValues = {
  repoUrl: string;
  demoUrl: string;
  description: string;
  comments: string;
  files: string[];
};
export type Submission = SubmissionValues & { at: number };

export type TaskState = { status: TaskStatus; attempts: number; submission: Submission | null };
export type Enrollment = {
  slug: string;
  joinedAt: number;
  publishedAt: number | null;
  tasks: TaskState[];
};
export type Feedback = {
  id: string;
  slug: string;
  taskIndex: number;
  verdict: "approved" | "changes";
  text: string;
  at: number;
  /** Optional for reviews saved before structured scorecards were introduced. */
  score?: number;
  strengths?: string[];
  improvements?: string[];
};
export type Activity = { id: string; at: number; text: string };

export type AppState = {
  user: User | null;
  signedIn: boolean;
  enrollments: Enrollment[];
  feedback: Feedback[];
  activity: Activity[];
  /** Ids of opportunities the student marked as interesting. */
  interested: string[];
};

export const DEFAULT_NAME = "Student Developer";
/** How long a submission shows as Submitted, then as Under Review, before the review lands. */
export const SUBMITTED_MS = 1500;
export const REVIEW_MS = 6000;
const DAY = 24 * 60 * 60 * 1000;

export function emptyState(): AppState {
  return {
    user: null,
    signedIn: false,
    enrollments: [],
    feedback: [],
    activity: [],
    interested: [],
  };
}

export function findProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

function log(state: AppState, at: number, text: string): Activity[] {
  return [{ id: `${at}-${state.activity.length}`, at, text }, ...state.activity].slice(0, 40);
}

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** "leyla.hasanova92@mail.com" becomes "Leyla Hasanova"; nothing usable becomes the default name. */
export function nameFromEmail(email: string): string {
  const local = email.trim().split("@")[0] ?? "";
  const words = local
    .split(/[._\-+]+/)
    .map((w) => w.replace(/\d+/g, ""))
    .filter(Boolean);
  if (words.length === 0) return DEFAULT_NAME;
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || DEFAULT_NAME;
}

export function initials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

const usernameCharacters: Record<string, string> = {
  ə: "a",
  ı: "i",
  ğ: "g",
  ş: "s",
  ç: "c",
  ö: "o",
  ü: "u",
};

/** Turns a display name or requested username into a stable, URL-safe public slug. */
export function usernameFromName(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .split("")
    .map((character) => usernameCharacters[character] ?? character)
    .join("")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "");
  return slug || "student";
}

export function portfolioUsername(user: User): string {
  return user.username?.trim() || usernameFromName(user.fullName);
}

function cleanUser(u: User): User {
  const fullName = u.fullName.trim() || DEFAULT_NAME;
  return {
    fullName,
    email: u.email.trim(),
    university: u.university.trim(),
    fieldOfStudy: u.fieldOfStudy,
    level: u.level,
    major: u.major?.trim() ?? "",
    graduationYear: u.graduationYear?.trim() ?? "",
    skills: [...new Set((u.skills ?? []).map((skill) => skill.trim()).filter(Boolean))].slice(
      0,
      12,
    ),
    githubUrl: u.githubUrl?.trim() ?? "",
    linkedinUrl: u.linkedinUrl?.trim() ?? "",
    bio: u.bio?.trim() ?? "",
    username: usernameFromName(u.username || fullName),
  };
}

/** A new account starts a fresh journey, unless this browser already holds that email's journey. */
export function signUp(state: AppState, user: User, now: number): AppState {
  const next = cleanUser(user);
  if (state.user && sameEmail(state.user.email, next.email)) {
    return { ...state, user: next, signedIn: true };
  }
  const fresh = emptyState();
  return {
    ...fresh,
    user: next,
    signedIn: true,
    activity: log(fresh, now, "Created your ShadowDev account"),
  };
}

/** Logging in with the saved email restores that profile; any other email starts a profile named after it. */
export function logIn(state: AppState, email: string, now: number): AppState {
  if (state.user && sameEmail(state.user.email, email)) return { ...state, signedIn: true };
  const fresh = emptyState();
  return {
    ...fresh,
    user: {
      fullName: nameFromEmail(email),
      email: email.trim(),
      university: "",
      fieldOfStudy: "",
      level: "",
    },
    signedIn: true,
    activity: log(fresh, now, "Logged in to ShadowDev"),
  };
}

export function signOut(state: AppState): AppState {
  return { ...state, signedIn: false };
}

export function updateProfile(state: AppState, user: User, now: number): AppState {
  return { ...state, user: cleanUser(user), activity: log(state, now, "Updated your profile") };
}

export function resetProgress(state: AppState): AppState {
  return { ...emptyState(), user: state.user, signedIn: state.signedIn };
}

export function joinProject(state: AppState, slug: string, now: number): AppState {
  const project = findProject(slug);
  if (!project || state.enrollments.some((e) => e.slug === slug)) return state;
  const tasks: TaskState[] = project.tasks.map(() => ({
    status: "not_started",
    attempts: 0,
    submission: null,
  }));
  return {
    ...state,
    enrollments: [...state.enrollments, { slug, joinedAt: now, publishedAt: null, tasks }],
    activity: log(state, now, `Joined ${project.title}`),
  };
}

function withTask(
  state: AppState,
  slug: string,
  index: number,
  change: (task: TaskState) => TaskState | null,
): AppState | null {
  let changed = false;
  const enrollments = state.enrollments.map((e) => {
    if (e.slug !== slug) return e;
    const tasks = e.tasks.map((t, i) => {
      if (i !== index) return t;
      const next = change(t);
      if (!next) return t;
      changed = true;
      return next;
    });
    return { ...e, tasks };
  });
  return changed ? { ...state, enrollments } : null;
}

const taskTitle = (slug: string, index: number) => findProject(slug)?.tasks[index]?.title ?? "Task";

export function startTask(state: AppState, slug: string, index: number, now: number): AppState {
  const next = withTask(state, slug, index, (t) =>
    t.status === "not_started" ? { ...t, status: "in_progress" } : null,
  );
  return next
    ? { ...next, activity: log(state, now, `Started “${taskTitle(slug, index)}”`) }
    : state;
}

export const canSubmit = (status: TaskStatus) =>
  status === "not_started" || status === "in_progress" || status === "needs_improvement";

export type SubmissionErrors = Partial<Record<"repoUrl" | "demoUrl" | "description", string>>;

function isUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export type ProfileErrors = Partial<
  Record<"fullName" | "email" | "graduationYear" | "githubUrl" | "linkedinUrl" | "username", string>
>;

/** Profile links are optional, but anything entered must be safe to show on the public portfolio. */
export function validateProfile(user: User): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!user.fullName.trim()) errors.fullName = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(user.email.trim())) errors.email = "Enter a valid email address.";
  if (user.graduationYear && !/^(20\d{2}|2100)$/.test(user.graduationYear.trim())) {
    errors.graduationYear = "Use a four-digit year, such as 2027.";
  }
  if (user.githubUrl?.trim() && !isUrl(user.githubUrl)) {
    errors.githubUrl = "Enter a full link, starting with https://";
  }
  if (user.linkedinUrl?.trim() && !isUrl(user.linkedinUrl)) {
    errors.linkedinUrl = "Enter a full link, starting with https://";
  }
  const username = portfolioUsername(user);
  if (!/^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$/.test(username)) {
    errors.username = "Use 3–32 lowercase letters, numbers or hyphens.";
  }
  return errors;
}

/** A repository link and a description are required; the live demo is optional but must be a link. */
export function validateSubmission(v: SubmissionValues): SubmissionErrors {
  const errors: SubmissionErrors = {};
  if (!isUrl(v.repoUrl))
    errors.repoUrl = "Enter the full link to your repository, starting with https://";
  if (v.demoUrl.trim() && !isUrl(v.demoUrl))
    errors.demoUrl = "Enter a full link, starting with https://";
  if (!v.description.trim()) errors.description = "Describe what you built for this task.";
  return errors;
}

export function submitTask(
  state: AppState,
  slug: string,
  index: number,
  values: SubmissionValues,
  now: number,
): AppState {
  const next = withTask(state, slug, index, (t) =>
    canSubmit(t.status)
      ? { status: "submitted", attempts: t.attempts + 1, submission: { ...values, at: now } }
      : null,
  );
  return next
    ? { ...next, activity: log(state, now, `Submitted “${taskTitle(slug, index)}”`) }
    : state;
}

const approvals = [
  "Solid start on “{t}”. The structure is easy to follow and your notes explain how to run it. Keep your changes this small as the project grows.",
  "“{t}” meets the brief. Naming is consistent and the edge cases I tried were handled. Approved.",
  "Much better. The issues from the last round are fixed and “{t}” now behaves the way the brief describes. Approved.",
  "Good work on “{t}”. The logic is cleanly separated from the interface, which will make it easier to test. Approved.",
  "“{t}” is complete and the whole project holds together. It's ready to show: publish it to your portfolio.",
];
const changesRequest =
  "“{t}” is close, but not ready yet. Handle the empty and error states, remove leftover debug code and explain in your submission how you tested it. Resubmit when that's done.";

const taskStrengths = [
  "The foundation is clear, with reproducible setup and useful documentation.",
  "The main workflow is well structured and the important states are easy to follow.",
  "The implementation addresses the core brief and connects the data flow cleanly.",
  "The feature is integrated carefully with the rest of the project.",
  "The testing and handoff notes make the finished work straightforward to verify.",
];

const nextSteps = [
  "Add a short architecture note as the codebase grows.",
  "Keep refining keyboard and small-screen behaviour.",
  "Add an explicit error state and document the edge cases you tested.",
  "Include one integration test for the complete user flow.",
  "Keep the README and deployed demo in step with future changes.",
];

export type Scorecard = { score: number; strengths: string[]; improvements: string[] };

function makeScorecard(taskIndex: number, changes: boolean, attempts: number): Scorecard {
  if (changes) {
    return {
      score: 6,
      strengths: [
        "The main workflow is in place.",
        "Your submission explains the intended approach.",
      ],
      improvements: [
        "Handle empty and error states before resubmitting.",
        "Remove debug code and explain exactly how you tested the changes.",
      ],
    };
  }
  return {
    score: Math.min(10, 8 + (attempts > 1 ? 1 : 0) + (taskIndex === 4 ? 1 : 0)),
    strengths: [taskStrengths[taskIndex] ?? taskStrengths[1] ?? "The submission meets the brief."],
    improvements: [
      nextSteps[taskIndex] ?? nextSteps[1] ?? "Keep documenting your technical decisions.",
    ],
  };
}

/** Supplies the same complete scorecard to older locally saved reviews too. */
export function reviewScorecard(feedback: Feedback): Scorecard {
  const fallback = makeScorecard(feedback.taskIndex, feedback.verdict === "changes", 1);
  return {
    score: feedback.score ?? fallback.score,
    strengths: feedback.strengths ?? fallback.strengths,
    improvements: feedback.improvements ?? fallback.improvements,
  };
}

/**
 * Stands in for the mentor: moves Submitted to Under Review, then reviews it. The first submission
 * of a project's third task comes back as Needs Improvement so the resubmit path is part of the journey.
 */
export function advance(state: AppState, now: number): AppState {
  let next = state;
  for (const e of state.enrollments) {
    e.tasks.forEach((t, i) => {
      const sent = t.submission?.at;
      if (sent === undefined) return;
      const title = taskTitle(e.slug, i);
      if ((t.status === "submitted" || t.status === "under_review") && now - sent >= REVIEW_MS) {
        const changes = i === 2 && t.attempts === 1;
        const reviewed = withTask(next, e.slug, i, (x) => ({
          ...x,
          status: changes ? "needs_improvement" : "completed",
        }));
        if (!reviewed) return;
        const text = (changes ? changesRequest : (approvals[i] ?? approvals[1] ?? "")).replace(
          "{t}",
          title,
        );
        const feedback: Feedback = {
          id: `${e.slug}-${i}-${t.attempts}`,
          slug: e.slug,
          taskIndex: i,
          verdict: changes ? "changes" : "approved",
          text,
          at: now,
          ...makeScorecard(i, changes, t.attempts),
        };
        next = {
          ...reviewed,
          feedback: [feedback, ...next.feedback],
          activity: log(
            next,
            now,
            changes ? `Mentor asked for changes on “${title}”` : `Mentor approved “${title}”`,
          ),
        };
      } else if (t.status === "submitted" && now - sent >= SUBMITTED_MS) {
        next = withTask(next, e.slug, i, (x) => ({ ...x, status: "under_review" })) ?? next;
      }
    });
  }
  return next;
}

export function hasOpenReview(state: AppState): boolean {
  return state.enrollments.some((e) =>
    e.tasks.some((t) => t.status === "submitted" || t.status === "under_review"),
  );
}

export function progressOf(e: Enrollment) {
  const total = e.tasks.length;
  const done = e.tasks.filter((t) => t.status === "completed").length;
  return {
    done,
    total,
    remaining: total - done,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export const isComplete = (e: Enrollment) =>
  e.tasks.length > 0 && e.tasks.every((t) => t.status === "completed");

/** Only a project whose every task the mentor approved can go to the portfolio. */
export function publishProject(state: AppState, slug: string, now: number): AppState {
  const e = state.enrollments.find((x) => x.slug === slug);
  if (!e || e.publishedAt !== null || !isComplete(e)) return state;
  return {
    ...state,
    enrollments: state.enrollments.map((x) => (x.slug === slug ? { ...x, publishedAt: now } : x)),
    activity: log(
      state,
      now,
      `Published ${findProject(slug)?.title ?? "a project"} to your portfolio`,
    ),
  };
}

export function toggleInterest(state: AppState, id: string): AppState {
  const interested = state.interested.includes(id)
    ? state.interested.filter((x) => x !== id)
    : [...state.interested, id];
  return { ...state, interested };
}

/** The five Overview numbers. A project stays active until it is published. */
export function kpis(state: AppState) {
  const tasks = state.enrollments.flatMap((e) => e.tasks);
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  return {
    activeProjects: state.enrollments.filter((e) => e.publishedAt === null).length,
    completedTasks,
    pendingTasks: tasks.length - completedTasks,
    receivedFeedback: state.feedback.length,
    portfolioProjects: state.enrollments.filter((e) => e.publishedAt !== null).length,
  };
}

/** Tasks are due at even steps across the project's duration, counted from the day the student joined. */
export function dueDate(e: Enrollment, index: number): number {
  const weeks = findProject(e.slug)?.weeks ?? 1;
  const days = Math.round(((index + 1) * weeks * 7) / Math.max(e.tasks.length, 1));
  return e.joinedAt + days * DAY;
}

export function upcomingDeadlines(state: AppState) {
  return state.enrollments
    .flatMap((e) =>
      e.tasks.flatMap((t, index) =>
        t.status === "completed"
          ? []
          : [{ slug: e.slug, index, status: t.status, due: dueDate(e, index) }],
      ),
    )
    .sort((a, b) => a.due - b.due);
}

export function timeAgo(at: number, now: number): string {
  const minutes = Math.floor(Math.max(0, now - at) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export function shortDate(at: number): string {
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function fullDate(at: number): string {
  return new Date(at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
