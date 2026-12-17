import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Building2, Cloud, ListPlus, ScanSearch } from "lucide-react";
import { z } from "zod";

import { CompanyReviewPanel } from "@/components/dashboard/gigs/CompanyReviewPanel";
import { MicroGigsBoard } from "@/components/dashboard/gigs/MicroGigsBoard";
import { PostGigPanel } from "@/components/dashboard/gigs/PostGigPanel";
import { PageHeader } from "@/components/dashboard/parts";
import { btn, infoTag } from "@/components/site/ui";
import { getCompanyReviewQueue, getGigBoard } from "@/lib/micro-gigs.functions";
import { dashMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

const boardQuery = { queryKey: ["gig-board"], queryFn: () => getGigBoard() };
const reviewQuery = { queryKey: ["company-review"], queryFn: () => getCompanyReviewQueue() };

export const Route = createFileRoute("/_authenticated/dashboard/gigs")({
  validateSearch: z.object({
    tab: z.string().default("board").catch("board"),
    gig: z.string().optional(),
  }),
  loader: async ({ context }) => {
    const board = await context.queryClient.ensureQueryData(boardQuery);
    if (board.role === "company") await context.queryClient.ensureQueryData(reviewQuery);
  },
  head: () => ({
    meta: dashMeta("Micro-Gigs", "Claim real one-to-two-hour company work, pass a Lovable AI pre-check and earn company verification."),
  }),
  errorComponent: GigsError,
  notFoundComponent: GigsNotFound,
  component: MicroGigsPage,
});

function MicroGigsPage() {
  const { data } = useSuspenseQuery(boardQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const requestedTab = ["board", "post", "review"].includes(search.tab) ? search.tab : "board";
  const tab = data.role === "student" ? "board" : requestedTab;
  const setTab = (next: string) => void navigate({ to: ".", search: { tab: next }, replace: true });

  return (
    <>
      <PageHeader
        title={data.role === "company" ? "Company Micro-Gigs" : "Micro-Gigs Board"}
        text={data.role === "company" ? "Post focused real work, review anonymous AI-checked submissions and verify the best results." : "Claim a focused one-to-two-hour company task, submit real evidence and earn verification."}
        action={<span className={infoTag}><Cloud className="size-3.5" aria-hidden="true" />Live Cloud data</span>}
      />
      {data.role === "company" && (
        <div className="mt-7 flex flex-wrap gap-2 border-b border-border pb-4" role="tablist" aria-label="Company micro-gig tools">
          {[
            { id: "board", label: "Micro-Gigs Board", icon: ScanSearch },
            { id: "post", label: "Post a Micro-Gig", icon: ListPlus },
            { id: "review", label: "Company Review Panel", icon: Building2 },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={cn(tab === item.id ? btn.primary : btn.secondary, "h-9 px-3")}
              onClick={() => setTab(item.id)}
            >
              <item.icon className="size-4" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
      )}
      <div className="mt-7">
        {tab === "board" && <MicroGigsBoard data={data} initialGigId={search.gig} />}
        {tab === "post" && data.role === "company" && <PostGigPanel onPosted={() => setTab("board")} />}
        {tab === "review" && data.role === "company" && <CompanyReviewContent />}
      </div>
    </>
  );
}

function CompanyReviewContent() {
  const { data } = useSuspenseQuery(reviewQuery);
  return <CompanyReviewPanel items={data} />;
}

function GigsError() {
  const router = useRouter();
  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6">
      <h1 className="text-lg font-semibold text-foreground">Micro-gigs could not load</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your account is safe. Check your connection and try again.</p>
      <button type="button" className={`${btn.secondary} mt-4`} onClick={() => void router.invalidate()}>Try again</button>
    </div>
  );
}

function GigsNotFound() {
  return <p className="text-muted-foreground">That micro-gig could not be found.</p>;
}
