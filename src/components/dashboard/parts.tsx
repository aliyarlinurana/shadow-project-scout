import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BadgeCheck } from "lucide-react";
import type { ReactNode } from "react";

import { btn, card, EASE, infoTag, okTag, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { findProject, isComplete, statusLabel, type TaskStatus } from "@/lib/journey";
import { cn } from "@/lib/utils";

const warnTag =
  "inline-flex items-center rounded border border-destructive/30 bg-destructive/10 px-2 py-0.5 font-mono text-xs text-destructive";

const statusClass: Record<TaskStatus, string> = {
  not_started: tag,
  in_progress: cn(tag, "border-border-strong text-foreground"),
  submitted: infoTag,
  under_review: infoTag,
  completed: okTag,
  needs_improvement: warnTag,
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <span className={cn(statusClass[status], "shrink-0 whitespace-nowrap")}>{statusLabel[status]}</span>;
}

export function VerdictBadge({ verdict }: { verdict: "approved" | "changes" }) {
  return verdict === "approved" ? (
    <span className={okTag}>Approved</span>
  ) : (
    <span className={warnTag}>Changes requested</span>
  );
}

export function PageHeader({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{text}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-8 text-center">
      <p className="text-base font-semibold text-foreground">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{text}</p>
      {children && <div className="mt-5 flex justify-center">{children}</div>}
    </div>
  );
}

export function ExploreLink({ label = "Explore Projects" }: { label?: string }) {
  return (
    <Link to="/dashboard/explore" className={btn.primary}>
      {label}
    </Link>
  );
}

/** Fade-up used for cards that enter in sequence. */
export function FadeUp({ delay = 0, className, children }: { delay?: number; className?: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Projects whose every task is approved and that are not in the portfolio yet. */
export function ReadyToPublish() {
  const { state, publishProject } = useApp();
  const ready = state.enrollments.filter((e) => e.publishedAt === null && isComplete(e));
  if (ready.length === 0) return null;
  return (
    <ul className="space-y-3">
      {ready.map((e) => (
        <li
          key={e.slug}
          className={cn(card, "flex flex-wrap items-center justify-between gap-4 border-primary/30 p-5")}
        >
          <div className="min-w-0">
            <p className="font-semibold text-foreground">{findProject(e.slug)?.title} is ready to publish</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your mentor approved all {e.tasks.length} tasks. Add it to your portfolio as verified work.
            </p>
          </div>
          <button type="button" className={btn.primary} onClick={() => publishProject(e.slug)}>
            <BadgeCheck className="size-4" aria-hidden="true" />
            Publish to Portfolio
          </button>
        </li>
      ))}
    </ul>
  );
}
