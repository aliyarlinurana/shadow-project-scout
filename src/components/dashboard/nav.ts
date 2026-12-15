import {
  BadgeCheck,
  Briefcase,
  Compass,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  Settings,
  UserRound,
} from "lucide-react";

export const navItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboard/explore", label: "Explore Projects", icon: Compass },
  { to: "/dashboard/projects", label: "My Projects", icon: FolderKanban },
  { to: "/dashboard/tasks", label: "Tasks", icon: ListChecks },
  { to: "/dashboard/feedback", label: "Feedback", icon: MessageSquareText },
  { to: "/dashboard/portfolio", label: "Portfolio", icon: BadgeCheck },
  { to: "/dashboard/opportunities", label: "Opportunities", icon: Briefcase },
  { to: "/dashboard/profile", label: "Profile", icon: UserRound },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

export function isActivePath(pathname: string, to: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  return to === "/dashboard" ? path === to : path === to || path.startsWith(`${to}/`);
}
