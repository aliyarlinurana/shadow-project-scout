const base =
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap transition duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50";

export const btn = {
  primary: `${base} h-10 bg-primary px-4 text-primary-foreground hover:bg-primary/90`,
  secondary: `${base} h-10 border border-border bg-card px-4 text-foreground hover:border-border-strong`,
  ghost: `${base} h-9 px-3 font-medium text-muted-foreground hover:text-foreground`,
  primaryLg: `${base} h-12 bg-primary px-6 text-base text-primary-foreground hover:bg-primary/90`,
  secondaryLg: `${base} h-12 border border-border bg-card px-6 text-base text-foreground hover:border-border-strong`,
};

export const tag =
  "inline-flex items-center rounded border border-border bg-background px-2 py-0.5 font-mono text-xs text-muted-foreground";
export const infoTag =
  "inline-flex items-center rounded border border-info/30 bg-info/10 px-2 py-0.5 font-mono text-xs text-info";
export const okTag =
  "inline-flex items-center gap-1.5 rounded border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary";
export const card = "rounded-xl border border-border bg-card transition-colors hover:border-border-strong";

export const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];
