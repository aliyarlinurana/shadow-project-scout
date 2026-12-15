import { BadgeCheck, FolderGit2, LayoutDashboard, MessageSquare } from "lucide-react";
import { useState } from "react";

import { ProgressBar, TaskList, useDemoTasks } from "@/components/dashboard/demo";
import { demoFeedback, demoPortfolio, demoStudent } from "@/lib/content";
import { useApp } from "@/lib/app-state";
import { firstName } from "@/lib/journey";
import { cn } from "@/lib/utils";

import { okTag, tag } from "./ui";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "feedback", label: "Feedback", icon: MessageSquare },
  { id: "portfolio", label: "Portfolio", icon: FolderGit2 },
] as const;
type TabId = (typeof tabs)[number]["id"];

/** Interactive mock of the student dashboard shown in the hero. */
export function DashboardPreview() {
  const [tab, setTab] = useState<TabId>("overview");
  const { tasks, toggle, done, total, progress } = useDemoTasks();
  const { state } = useApp();
  const name = state.signedIn && state.user ? firstName(state.user.fullName) : null;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card text-left">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
        </div>
        <span className="font-mono text-xs text-muted-foreground">shadowdev / dashboard</span>
        <span className={cn(okTag, "ml-auto")}>
          <span className="size-1.5 rounded-full bg-primary" />
          active
        </span>
      </div>

      <div className="grid md:grid-cols-[190px_minmax(0,1fr)]">
        <div
          role="tablist"
          aria-label="Dashboard preview"
          className="flex gap-1 border-b border-border p-2 md:flex-col md:border-r md:border-b-0 md:p-3"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                tab === t.id
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <t.icon className="size-4" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="min-h-[380px] p-5 sm:p-6">
          {tab === "overview" && (
            <>
              <p className="text-sm text-muted-foreground">Welcome back{name ? `, ${name}` : ""}!</p>
              <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
                <h3 className="text-lg font-semibold text-foreground">{demoStudent.project}</h3>
                <p className="font-mono text-xs text-muted-foreground">
                  {done}/{total} tasks · <span className="text-primary">{progress}%</span>
                </p>
              </div>
              <div className="mt-3">
                <ProgressBar value={progress} label="Project progress" />
              </div>
              <div className="mt-4">
                <TaskList tasks={tasks} onToggle={toggle} />
              </div>
            </>
          )}
          {tab === "feedback" && (
            <ul className="space-y-3">
              {demoFeedback.map((f) => (
                <li key={f.id} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{f.task}</p>
                    <span className="font-mono text-xs text-muted-foreground">{f.when}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                  <p className="mt-3 font-mono text-xs text-muted-foreground">— {f.mentor}</p>
                </li>
              ))}
            </ul>
          )}
          {tab === "portfolio" && (
            <ul className="space-y-3">
              {demoPortfolio.map((p) => (
                <li key={p.id} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{p.title}</p>
                    <span className={okTag}>
                      <BadgeCheck className="size-3" aria-hidden="true" />
                      {p.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <span key={s} className={tag}>
                        {s}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
              <li className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                {demoStudent.project} will appear here once your mentor approves it.
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
