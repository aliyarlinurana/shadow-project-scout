import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";

import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { isActivePath, navItemsForRole } from "@/components/dashboard/nav";
import { btn, EASE } from "@/components/site/ui";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useApp } from "@/lib/app-state";
import { findProject, initials } from "@/lib/journey";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardLayout,
});

function DashboardLayout() {
  const { state, ready, role } = useApp();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = state.signedIn ? state.user : null;

  // Nothing personal renders until the Cloud account and profile have loaded.
  if (!ready || !user) return <div className="min-h-screen bg-background" />;

  const items = navItemsForRole(role);
  const page = items.find((item) => isActivePath(pathname, item.to));
  const detail = pathname.startsWith("/dashboard/explore/")
    ? findProject(pathname.split("/").filter(Boolean).at(-1) ?? "")?.title
    : undefined;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md">
            <SidebarTrigger className="shrink-0 text-muted-foreground hover:text-foreground" />
            <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
              <ol className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <li className="hidden sm:block">
                  <Link to="/dashboard" className="transition-colors hover:text-foreground">
                    Dashboard
                  </Link>
                </li>
                <li className="hidden sm:block" aria-hidden="true">/</li>
                <li className={detail ? "hidden truncate md:block" : "truncate text-foreground"}>
                  {detail && page ? (
                    <Link to={page.to} className="transition-colors hover:text-foreground">
                      {page.label}
                    </Link>
                  ) : (
                    <span aria-current="page">{page?.label ?? "Dashboard"}</span>
                  )}
                </li>
                {detail && (
                  <>
                    <li className="hidden md:block" aria-hidden="true">/</li>
                    <li className="truncate text-foreground" aria-current="page">{detail}</li>
                  </>
                )}
              </ol>
            </nav>
            <Link
              to="/dashboard/profile"
              data-testid="user-badge"
              className="flex min-w-0 items-center gap-2 rounded-md border border-border bg-card py-1 pr-3 pl-1 text-sm transition-colors hover:border-border-strong"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[11px] text-foreground">
                {initials(user.fullName)}
              </span>
              <span className="hidden max-w-64 truncate text-foreground sm:block">
                {user.fullName}
                {user.fieldOfStudy && <span className="text-muted-foreground"> — {user.fieldOfStudy}</span>}
              </span>
            </Link>
            <Link to="/dashboard/gigs" search={{ tab: "board" }} className={`${btn.primary} h-9 shrink-0 px-3`} aria-label="Find a micro-gig">
              <Plus className="size-4" aria-hidden="true" />
              <span className="hidden md:inline">Find a micro-gig</span>
            </Link>
          </header>
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:py-10"
          >
            <Outlet />
          </motion.main>
        </div>
      </div>
    </SidebarProvider>
  );
}
