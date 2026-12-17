import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { z } from "zod";

import { EmptyState, PageHeader } from "@/components/dashboard/parts";
import { inputClass } from "@/components/site/Field";
import { btn, card, infoTag, okTag, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { categories, difficulties, durations, projects } from "@/lib/content";
import { dashMeta } from "@/lib/seo";

const searchSchema = z.object({
  category: z.string().optional(),
  difficulty: z.string().optional(),
  tech: z.string().optional(),
  duration: z.string().optional(),
});
type FilterKey = keyof z.infer<typeof searchSchema>;

export const Route = createFileRoute("/_authenticated/dashboard/explore/")({
  validateSearch: searchSchema,
  head: () => ({ meta: dashMeta("Explore Projects", "Filter ShadowDev projects by category, difficulty, technology and duration.") }),
  component: ExplorePage,
});

const technologies = [...new Set(projects.flatMap((p) => p.stack))].sort();

function ExplorePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state } = useApp();
  const joined = new Set(state.enrollments.map((e) => e.slug));

  const set = (key: FilterKey, value: string) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, [key]: value || undefined }), replace: true });

  const duration = durations.find((d) => d.id === search.duration);
  const results = projects.filter(
    (p) =>
      (!search.category || p.category === search.category) &&
      (!search.difficulty || p.difficulty === search.difficulty) &&
      (!search.tech || p.stack.includes(search.tech)) &&
      (!duration || duration.match(p.weeks)),
  );
  const filtered = Boolean(search.category || search.difficulty || search.tech || search.duration);

  const filters: { key: FilterKey; label: string; options: { value: string; label: string }[] }[] = [
    { key: "category", label: "Category", options: categories.map((c) => ({ value: c, label: c })) },
    { key: "difficulty", label: "Difficulty", options: difficulties.map((d) => ({ value: d, label: d })) },
    { key: "tech", label: "Technology", options: technologies.map((t) => ({ value: t, label: t })) },
    { key: "duration", label: "Duration", options: durations.map((d) => ({ value: d.id, label: d.label })) },
  ];

  return (
    <>
      <PageHeader
        title="Explore Projects"
        text="Choose a project that fits what you know and stretches you a little further."
      />
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {filters.map((f) => (
          <div key={f.key}>
            <label htmlFor={`filter-${f.key}`} className="mb-1.5 block font-mono text-xs text-muted-foreground">
              {f.label}
            </label>
            <select
              id={`filter-${f.key}`}
              className={inputClass}
              value={search[f.key] ?? ""}
              onChange={(e) => set(f.key, e.target.value)}
            >
              <option value="">All</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="font-mono text-xs text-muted-foreground" role="status">
          {results.length} {results.length === 1 ? "project" : "projects"}
        </p>
        {filtered && (
          <Link to="/dashboard/explore" className={btn.ghost}>
            Clear filters
          </Link>
        )}
      </div>

      {results.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No projects match these filters" text="Try removing a filter to see more projects." />
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((p) => (
            <li key={p.slug}>
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className={`${card} flex h-full flex-col p-6`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={infoTag}>{p.category}</span>
                  {joined.has(p.slug) ? (
                    <span className={okTag}>joined</span>
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">{p.difficulty}</span>
                  )}
                </div>
                <h2 className="mt-5 text-lg font-semibold text-foreground">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <li key={s} className={tag}>
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
                    <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {p.duration}
                    </span>
                    <Link
                      to="/dashboard/explore/$slug"
                      params={{ slug: p.slug }}
                      className={`${btn.secondary} h-9 px-3`}
                      aria-label={`View details: ${p.title}`}
                    >
                      View details
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
