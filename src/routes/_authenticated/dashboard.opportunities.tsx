import { createFileRoute } from "@tanstack/react-router";
import { Check, MapPin } from "lucide-react";

import { PageHeader } from "@/components/dashboard/parts";
import { btn, card, infoTag, okTag, tag } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { opportunities } from "@/lib/content";
import { findProject } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard/opportunities")({
  head: () => ({ meta: dashMeta("Opportunities", "Junior roles and internships that match your verified ShadowDev portfolio.") }),
  component: OpportunitiesPage,
});

function OpportunitiesPage() {
  const { state, toggleInterest } = useApp();
  const verified = new Set(
    state.enrollments.filter((e) => e.publishedAt !== null).flatMap((e) => findProject(e.slug)?.stack ?? []),
  );

  return (
    <>
      <PageHeader
        title="Opportunities"
        text="Roles from employers looking for junior talent. Publishing projects shows which ones match your verified skills."
      />
      <ul className="mt-8 space-y-4">
        {opportunities.map((o) => {
          const match = o.skills.some((s) => verified.has(s));
          const saved = state.interested.includes(o.id);
          return (
            <li key={o.id} className={`${card} p-6`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={infoTag}>{o.type}</span>
                    {match && <span className={okTag}>matches your portfolio</span>}
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-foreground">{o.title}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                    {o.company}
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {o.location}
                    </span>
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {o.skills.map((s) => (
                      <li key={s} className={tag}>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  aria-pressed={saved}
                  className={saved ? btn.secondary : btn.primary}
                  onClick={() => toggleInterest(o.id)}
                >
                  {saved && <Check className="size-4 text-primary" aria-hidden="true" />}
                  {saved ? "Interested" : "I'm interested"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
