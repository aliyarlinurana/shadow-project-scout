import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Hammer,
  MessageSquareText,
  Share2,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { benefits, steps } from "@/lib/content";

import { Reveal } from "./Reveal";
import { btn, card } from "./ui";

export function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
}) {
  return (
    <Reveal className="max-w-2xl">
      <p className="font-mono text-xs tracking-widest text-primary uppercase">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{text}</p>}
    </Reveal>
  );
}

export const stepIcons: Record<(typeof steps)[number]["key"], LucideIcon> = {
  learn: BookOpen,
  build: Hammer,
  improve: MessageSquareText,
  show: BadgeCheck,
  connect: Share2,
};

export function HowItWorksGrid() {
  return (
    <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {steps.map((s, i) => {
        const Icon = stepIcons[s.key];
        return (
          <li key={s.key}>
            <Reveal delay={i * 0.07} className={`${card} h-full p-5`}>
              <div className="flex items-center justify-between">
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-foreground">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.short}</p>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}

const benefitIcons: Record<(typeof benefits)[number]["key"], LucideIcon> = {
  experience: Briefcase,
  mentorship: Users,
  feedback: ClipboardCheck,
  portfolio: BadgeCheck,
  employers: Share2,
};

export function BenefitsGrid() {
  return (
    <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {benefits.map((b, i) => {
        const Icon = benefitIcons[b.key];
        return (
          <li key={b.key} className="bg-card">
            <Reveal delay={i * 0.05} className="h-full p-6">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <h3 className="mt-5 text-base font-semibold text-foreground">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
            </Reveal>
          </li>
        );
      })}
      <li className="hidden bg-card p-6 lg:flex lg:flex-col lg:justify-end">
        <p className="font-mono text-xs text-muted-foreground">learn → build → improve → show → connect</p>
      </li>
    </ul>
  );
}

export function FinalCta() {
  return (
    <section className="border-t border-border">
      <Reveal className="mx-auto max-w-6xl px-5 py-24 text-center">
        <h2 className="text-3xl font-bold text-foreground sm:text-5xl">Ready to Build Your Future?</h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
          Start your first real project today and turn what you know into experience you can show.
        </p>
        <Link to="/signup" className={`${btn.primaryLg} mt-8`}>
          Join ShadowDev
        </Link>
      </Reveal>
    </section>
  );
}
