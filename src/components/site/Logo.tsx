export function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect
        x="11.5"
        y="11.5"
        width="14"
        height="14"
        rx="3.5"
        fill="none"
        strokeWidth="1.5"
        className="stroke-border-strong"
      />
      <rect x="6.5" y="6.5" width="14" height="14" rx="3.5" className="fill-primary" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground">
      <LogoMark />
      ShadowDev
    </span>
  );
}
