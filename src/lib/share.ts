export function publicPortfolioUrl(username: string): string {
  return `https://shadowdev.com/portfolio/${encodeURIComponent(username)}`;
}

/** Uses the modern clipboard when available and a local fallback on older browsers. */
export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Copy was not available");
}
