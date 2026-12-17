import {
  BadgeCheck,
  Briefcase,
  LayoutDashboard,
  MessageSquareText,
  ScanSearch,
  Settings,
  UserRound,
} from "lucide-react";

import type { AccountRole } from "@/lib/micro-gigs";

export const navItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboard/gigs", label: "Micro-Gigs", icon: ScanSearch },
  { to: "/dashboard/feedback", label: "AI Feedback", icon: MessageSquareText },
  { to: "/dashboard/portfolio", label: "Portfolio", icon: BadgeCheck },
  { to: "/dashboard/opportunities", label: "Opportunities", icon: Briefcase },
  { to: "/dashboard/profile", label: "Profile", icon: UserRound },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

const companyNavItems = navItems.filter(
  (item) => !["/dashboard/feedback", "/dashboard/opportunities"].includes(item.to),
);

export function navItemsForRole(role: AccountRole | null) {
  return role === "company" ? companyNavItems : navItems;
}

export function isActivePath(pathname: string, to: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  return to === "/dashboard" ? path === to : path === to || path.startsWith(`${to}/`);
}
