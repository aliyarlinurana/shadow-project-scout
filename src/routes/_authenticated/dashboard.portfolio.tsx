import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Copy, Eye } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, PageHeader, ReadyToPublish } from "@/components/dashboard/parts";
import { ProjectPortfolioCard } from "@/components/portfolio/ProjectPortfolioCard";
import { btn } from "@/components/site/ui";
import { useApp } from "@/lib/app-state";
import { findProject, isComplete, portfolioUsername } from "@/lib/journey";
import { dashMeta } from "@/lib/seo";
import { copyText, publicPortfolioUrl } from "@/lib/share";

export const Route = createFileRoute("/_authenticated/dashboard/portfolio")({
  head: () => ({
    meta: dashMeta(
      "Portfolio",
      "Your verified ShadowDev projects and employer-ready public portfolio preview.",
    ),
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const { state } = useApp();
  const published = state.enrollments.filter((enrollment) => enrollment.publishedAt !== null);
  const waiting = state.enrollments.some(
    (enrollment) => enrollment.publishedAt === null && isComplete(enrollment),
  );
  const username = portfolioUsername(
    state.user ?? {
      fullName: "Student Developer",
      email: "",
      university: "",
      fieldOfStudy: "",
      level: "",
    },
  );
  const shareUrl = publicPortfolioUrl(username);

  const copyShareLink = async () => {
    try {
      await copyText(shareUrl);
      toast.success("Share link copied", { description: shareUrl });
    } catch {
      toast.error("Could not copy the link", {
        description: "Select the public link below and copy it manually.",
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Portfolio"
        text="Projects your mentor approved, presented as verified work employers can review."
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/portfolio/$username" params={{ username }} className={btn.secondary}>
              <Eye className="size-4" aria-hidden="true" />
              Preview Public Portfolio
            </Link>
            <button type="button" className={btn.primary} onClick={copyShareLink}>
              <Copy className="size-4" aria-hidden="true" />
              Copy Share Link
            </button>
          </div>
        }
      />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <div className="min-w-0">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            Your public portfolio link
          </p>
          <p className="mt-1 truncate font-mono text-sm text-foreground" data-testid="share-url">
            {shareUrl}
          </p>
        </div>
        <span className="text-xs text-muted-foreground">
          Preview mode · not hosted publicly yet
        </span>
      </div>
      <div className="mt-6 space-y-5">
        <ReadyToPublish />
        {published.length === 0 && !waiting && (
          <EmptyState
            title="Your portfolio is empty"
            text="Finish all five tasks of a project. Once your mentor approves them, you can publish it here."
          >
            <Link to="/dashboard/projects" className={btn.primary}>
              Go to My Projects
            </Link>
          </EmptyState>
        )}
        <ul className="grid items-stretch gap-5 lg:grid-cols-2">
          {published.map((enrollment) => {
            const project = findProject(enrollment.slug);
            if (!project) return null;
            return (
              <li key={enrollment.slug}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <ProjectPortfolioCard project={project} enrollment={enrollment} />
                </motion.div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
