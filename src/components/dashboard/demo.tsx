import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";

import { demoTasks, type DemoTask } from "@/lib/content";
import { cn } from "@/lib/utils";

export function useDemoTasks() {
  const [tasks, setTasks] = useState<DemoTask[]>(demoTasks);
  const toggle = (id: string) =>
    setTasks((prev) =>
      prev.map((t): DemoTask =>
        t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t,
      ),
    );
  const done = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);
  return { tasks, toggle, done, total, progress };
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      <motion.div
        className="h-full rounded-full bg-primary"
        initial={false}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.4 }}
      />
    </div>
  );
}

export function TaskList({
  tasks,
  onToggle,
}: {
  tasks: DemoTask[];
  onToggle: (id: string) => void;
}) {
  return (
    <ul className="divide-y divide-border">
      {tasks.map((t) => {
        const done = t.status === "done";
        return (
          <li key={t.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              aria-label={t.title}
              onClick={() => onToggle(t.id)}
              className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-muted/50"
            >
              <span
                className={cn(
                  "flex size-4.5 shrink-0 items-center justify-center rounded border transition-colors",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-border-strong",
                )}
              >
                {done && <Check className="size-3" strokeWidth={3} aria-hidden="true" />}
              </span>
              <span
                className={cn(
                  "truncate text-sm",
                  done ? "text-muted-foreground line-through" : "text-foreground",
                )}
              >
                {t.title}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                {t.status === "review" && (
                  <span className="rounded border border-info/30 bg-info/10 px-1.5 py-0.5 font-mono text-[11px] text-info">
                    in review
                  </span>
                )}
                <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                  {t.tag}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
