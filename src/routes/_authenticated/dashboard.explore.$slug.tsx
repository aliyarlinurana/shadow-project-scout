import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/dashboard/explore/$slug")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard/gigs", search: { tab: "board" }, replace: true });
  },
});
