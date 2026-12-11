/**
 * When each case study was first published (matches the RSS feed) and when its
 * content last really changed. Shown on the page, in its structured data and in
 * the sitemap (scripts/update-sitemap.js): update `updated` when you edit a case study.
 */
export const PROJECT_DATES: Record<string, { published: string; updated: string }> = {
  carrel: { published: "2026-11-25", updated: "2026-12-11" },
  aegisflow: { published: "2026-11-24", updated: "2026-12-11" },
  chronosync: { published: "2026-11-23", updated: "2026-12-11" },
  vurlo: { published: "2026-07-19", updated: "2026-12-11" },
  veltrix: { published: "2026-07-16", updated: "2026-12-11" },
  vcentre: { published: "2026-07-14", updated: "2026-12-11" },
};

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
