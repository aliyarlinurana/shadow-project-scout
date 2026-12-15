import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader } from "@/components/dashboard/parts";
import { btn, card } from "@/components/site/ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/lib/app-state";
import { dashMeta } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({ meta: dashMeta("Settings", "Manage your ShadowDev account and saved progress.") }),
  component: SettingsPage,
});

function Confirm({
  trigger,
  title,
  text,
  action,
  onConfirm,
}: {
  trigger: string;
  title: string;
  text: string;
  action: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger className={btn.secondary}>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="border-border bg-card">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SettingsPage() {
  const { state, resetProgress, deleteEverything, signOut } = useApp();
  const rows = [
    {
      title: "Profile details",
      text: "Change your name, university, field of study or level.",
      control: (
        <Link to="/dashboard/profile" className={btn.secondary}>
          Edit profile
        </Link>
      ),
    },
    {
      title: "Reset my progress",
      text: "Leaves every project and clears your tasks, feedback and portfolio. Your profile stays.",
      control: (
        <Confirm
          trigger="Reset progress"
          title="Reset your progress?"
          text="Your joined projects, submissions, mentor feedback and portfolio will be removed. This can't be undone."
          action="Reset progress"
          onConfirm={resetProgress}
        />
      ),
    },
    {
      title: "Delete my account data",
      text: "Removes your profile and all progress from this browser and logs you out.",
      control: (
        <Confirm
          trigger="Delete data"
          title="Delete your account data?"
          text="Your profile and everything you did on ShadowDev will be removed from this browser. This can't be undone."
          action="Delete everything"
          onConfirm={deleteEverything}
        />
      ),
    },
    {
      title: "Log out",
      text: state.user?.email
        ? `Log back in with ${state.user.email} to pick up where you left off.`
        : "Use quick demo access on the login page to pick up where you left off.",
      control: (
        <button type="button" className={btn.secondary} onClick={signOut}>
          Logout
        </button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Settings"
        text="Your account and progress are saved in this browser, on this device."
      />
      <ul className={`${card} mt-8 divide-y divide-border`}>
        {rows.map((r) => (
          <li key={r.title} className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div className="min-w-0 max-w-xl">
              <h2 className="text-base font-semibold text-foreground">{r.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
            </div>
            {r.control}
          </li>
        ))}
      </ul>
    </>
  );
}
