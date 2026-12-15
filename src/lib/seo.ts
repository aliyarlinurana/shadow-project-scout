export function pageMeta(title: string, description: string) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

/** Dashboard pages are private to the student, so they stay out of search results. */
export function dashMeta(page: string, description: string) {
  return [...pageMeta(`${page} — ShadowDev`, description), { name: "robots", content: "noindex" }];
}
