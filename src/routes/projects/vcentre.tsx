import { createFileRoute } from "@tanstack/react-router";
import { PROJECTS } from "@/lib/site-data";
import { CaseStudy } from "@/components/portfolio/CaseStudy";

export const Route = createFileRoute("/projects/vcentre")({
  head: () => ({
    title: "Vcentre Case Study | Ayush Agarwal",
    meta: [
      { title: "Vcentre Case Study | Ayush Agarwal" },
      {
        name: "description",
        content:
          "Vcentre case study: competitor intelligence crawler flagging viral outliers via cohort baselines and a 10-provider LLM fallback chain into briefs.",
      },
      { property: "og:title", content: "Vcentre Case Study | Ayush Agarwal" },
      {
        property: "og:description",
        content:
          "Vcentre case study: competitor intelligence crawler flagging viral outliers via cohort baselines and a 10-provider LLM fallback chain into briefs.",
      },
      { property: "og:type", content: "article" },
      { property: "article:published_time", content: "2026-07-14" },
      { property: "article:modified_time", content: "2026-12-11" },
      { property: "article:author", content: "https://theayush.pages.dev/" },
      { property: "og:url", content: "https://theayush.pages.dev/projects/vcentre" },
      { property: "og:image", content: "https://theayush.pages.dev/vcentre-preview.webp" },
      { property: "og:image:width", content: "1024" },
      { property: "og:image:height", content: "466" },
      { property: "og:image:type", content: "image/webp" },
      { property: "og:image:alt", content: "Vcentre screenshot" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Vcentre Case Study | Ayush Agarwal" },
      {
        name: "twitter:description",
        content:
          "Vcentre case study: competitor intelligence crawler flagging viral outliers via cohort baselines and a 10-provider LLM fallback chain into briefs.",
      },
      { name: "twitter:image", content: "https://theayush.pages.dev/vcentre-preview.webp" },
      {
        name: "twitter:image:alt",
        content: "Detailed case study preview of Vcentre competitor intelligence engine by Ayush Agarwal.",
      },
      {
        name: "keywords",
        content:
          "Vcentre, Competitor Scraper, Apify, LLM Fallback Chain, Python, FastAPI, SQLite, Analytics, Ayush Agarwal",
      },
    ],
    links: [{ rel: "canonical", href: "https://theayush.pages.dev/projects/vcentre" }],
  }),
  component: VcentreCaseStudy,
});

const VCENTRE_PROJECT_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Vcentre",
  url: "https://theayush.pages.dev/projects/vcentre",
  description:
    "Competitor intelligence scraper that detects cohort-specific outliers (Reels vs. Photos medians) and uses a 10-provider LLM fallback chain to generate creative briefs.",
  programmingLanguage: ["Python", "FastAPI"],
  codeRepository: "https://github.com/theayushagarwal/vmatrix",
  author: {
    "@type": "Person",
    "@id": "https://theayush.pages.dev/#person",
  },
});

const VCENTRE_BREADCRUMB_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://theayush.pages.dev",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Vcentre",
      item: "https://theayush.pages.dev/projects/vcentre",
    },
  ],
});

function VcentreCaseStudy() {
  const project = PROJECTS.find((p) => p.name.toLowerCase() === "vcentre");
  if (!project) return null;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: VCENTRE_PROJECT_JSON_LD }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: VCENTRE_BREADCRUMB_JSON_LD }}
      />
      <CaseStudy project={project} />
    </>
  );
}
