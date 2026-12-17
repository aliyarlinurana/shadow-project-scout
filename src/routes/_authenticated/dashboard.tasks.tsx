import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/dashboard/tasks")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard/gigs", search: { tab: "board" }, replace: true });
  },
});
