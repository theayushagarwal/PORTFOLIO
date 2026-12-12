import { CASE_PAGES } from "./case-pages";

/**
 * When each case study was first published and when its content last really changed. Shown on
 * the page, in its structured data, the sitemap and RSS. The dates live in case-pages.json:
 * update `updated` there when you edit a case study.
 */
export const PROJECT_DATES: Record<string, { published: string; updated: string }> = Object.fromEntries(
  Object.entries(CASE_PAGES).map(([slug, p]) => [slug, { published: p.published, updated: p.updated }]),
);

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
