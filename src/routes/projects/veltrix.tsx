import { createFileRoute } from "@tanstack/react-router";
import { PROJECTS } from "@/lib/site-data";
import { CaseStudy } from "@/components/portfolio/CaseStudy";

export const Route = createFileRoute("/projects/veltrix")({
  head: () => ({
    title: "Veltrix Case Study | Ayush Agarwal",
    meta: [
      { title: "Veltrix Case Study | Ayush Agarwal" },
      {
        name: "description",
        content:
          "Veltrix case study: autonomous AI publishing engine orchestrating 18+ API keys with Gemini, Groq & Cerebras multi-model adversarial consensus.",
      },
      { property: "og:title", content: "Veltrix Case Study | Ayush Agarwal" },
      {
        property: "og:description",
        content:
          "Veltrix case study: autonomous AI publishing engine orchestrating 18+ API keys with Gemini, Groq & Cerebras multi-model adversarial consensus.",
      },
      { property: "og:type", content: "article" },
      { property: "article:published_time", content: "2026-07-16" },
      { property: "article:modified_time", content: "2026-12-11" },
      { property: "article:author", content: "https://theayush.pages.dev/" },
      { property: "og:url", content: "https://theayush.pages.dev/projects/veltrix" },
      { property: "og:image", content: "https://theayush.pages.dev/veltrix-preview.webp" },
      { property: "og:image:width", content: "1024" },
      { property: "og:image:height", content: "498" },
      { property: "og:image:type", content: "image/webp" },
      { property: "og:image:alt", content: "Veltrix screenshot" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Veltrix Case Study | Ayush Agarwal" },
      {
        name: "twitter:description",
        content:
          "Veltrix case study: autonomous AI publishing engine orchestrating 18+ API keys with Gemini, Groq & Cerebras multi-model adversarial consensus.",
      },
      { name: "twitter:image", content: "https://theayush.pages.dev/veltrix-preview.webp" },
      {
        name: "twitter:image:alt",
        content: "Detailed case study preview of Veltrix AI consensus publishing engine by Ayush Agarwal.",
      },
      {
        name: "keywords",
        content:
          "Veltrix, Autonomous AI Agents, Gemini API, Groq, Cerebras, Multi-Model Consensus, Instagram Automation, Ayush Agarwal",
      },
    ],
    links: [{ rel: "canonical", href: "https://theayush.pages.dev/projects/veltrix" }],
  }),
  component: VeltrixCaseStudy,
});

const VELTRIX_PROJECT_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Veltrix",
  url: "https://theayush.pages.dev/projects/veltrix",
  description:
    "An autonomous publishing engine orchestrating 18+ API keys. Employs a multi-model adversarial consensus group (Gemini, Groq, Cerebras) to audit captions, and schedules Playwright slide renders.",
  programmingLanguage: ["Python"],
  codeRepository: "https://github.com/theayushagarwal/vmatrix",
  author: {
    "@type": "Person",
    "@id": "https://theayush.pages.dev/#person",
  },
});

const VELTRIX_BREADCRUMB_JSON_LD = JSON.stringify({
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
      name: "Veltrix",
      item: "https://theayush.pages.dev/projects/veltrix",
    },
  ],
});

function VeltrixCaseStudy() {
  const project = PROJECTS.find((p) => p.name.toLowerCase() === "veltrix");
  if (!project) return null;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: VELTRIX_PROJECT_JSON_LD }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: VELTRIX_BREADCRUMB_JSON_LD }}
      />
      <CaseStudy project={project} />
    </>
  );
}
