import { createFileRoute } from "@tanstack/react-router";
import { PROJECTS } from "@/lib/site-data";
import { CaseStudy } from "@/components/portfolio/CaseStudy";

export const Route = createFileRoute("/projects/vurlo")({
  head: () => ({
    title: "Vurlo Case Study | Ayush Agarwal",
    meta: [
      { title: "Vurlo Case Study | Ayush Agarwal" },
      {
        name: "description",
        content:
          "Vurlo case study: full-stack e-commerce SaaS engineered in 10 days with Firebase Auth, atomic stock locking, Razorpay & 100/100 Lighthouse SEO.",
      },
      { property: "og:title", content: "Vurlo Case Study | Ayush Agarwal" },
      {
        property: "og:description",
        content:
          "Vurlo case study: full-stack e-commerce SaaS engineered in 10 days with Firebase Auth, atomic stock locking, Razorpay & 100/100 Lighthouse SEO.",
      },
      { property: "og:type", content: "article" },
      { property: "article:published_time", content: "2026-07-19" },
      { property: "article:modified_time", content: "2026-12-11" },
      { property: "article:author", content: "https://theayush.pages.dev/" },
      { property: "og:url", content: "https://theayush.pages.dev/projects/vurlo" },
      { property: "og:image", content: "https://theayush.pages.dev/vurlo-preview.webp" },
      { property: "og:image:width", content: "1024" },
      { property: "og:image:height", content: "553" },
      { property: "og:image:type", content: "image/webp" },
      { property: "og:image:alt", content: "Vurlo screenshot" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Vurlo Case Study | Ayush Agarwal" },
      {
        name: "twitter:description",
        content:
          "Vurlo case study: full-stack e-commerce SaaS engineered in 10 days with Firebase Auth, atomic stock locking, Razorpay & 100/100 Lighthouse SEO.",
      },
      { name: "twitter:image", content: "https://theayush.pages.dev/vurlo-preview.webp" },
      {
        name: "twitter:image:alt",
        content: "Detailed case study preview of Vurlo e-commerce platform by Ayush Agarwal.",
      },
      {
        name: "keywords",
        content:
          "Vurlo, E-Commerce SaaS, React 19, TanStack Start, Firebase, Razorpay, Stock Locking, Ayush Agarwal",
      },
    ],
    links: [{ rel: "canonical", href: "https://theayush.pages.dev/projects/vurlo" }],
  }),
  component: VurloCaseStudy,
});

const VURLO_PROJECT_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Vurlo",
  url: "https://theayush.pages.dev/projects/vurlo",
  description:
    "A production-grade e-commerce SaaS platform solo-built in 10 days. Features real-time stock-locking transactions, custom admin analytics panel, and sub-400ms load times.",
  programmingLanguage: ["TypeScript", "React", "CSS"],
  codeRepository: "https://github.com/theayushagarwal/vurlo-ecommerce",
  author: {
    "@type": "Person",
    "@id": "https://theayush.pages.dev/#person",
  },
});

const VURLO_BREADCRUMB_JSON_LD = JSON.stringify({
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
      name: "Vurlo",
      item: "https://theayush.pages.dev/projects/vurlo",
    },
  ],
});

function VurloCaseStudy() {
  const project = PROJECTS.find((p) => p.name.toLowerCase() === "vurlo");
  if (!project) return null;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: VURLO_PROJECT_JSON_LD }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: VURLO_BREADCRUMB_JSON_LD }}
      />
      <CaseStudy project={project} />
    </>
  );
}
