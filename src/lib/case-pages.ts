import data from "./case-pages.json";

/**
 * Per-project case-study page details: dates, search description, keywords, share image,
 * structured data and the RSS entry. The data lives in case-pages.json so the sitemap and
 * RSS script (scripts/update-sitemap.js) can read the same file.
 */
export type CasePage = {
  published: string;
  updated: string;
  description: string;
  keywords: string;
  image: string;
  imageAlt: string;
  schema: { description: string; programmingLanguage: string[]; codeRepository: string };
  rss: { title: string; categories: string[]; description: string; highlights: string[] };
};

export const CASE_PAGES: Record<string, CasePage> = data;
