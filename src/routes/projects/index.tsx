import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/portfolio/Nav";
import { Footer } from "@/components/portfolio/Footer";
import { Floor } from "@/components/portfolio/iso/Floor";
import { SectionRules } from "@/components/portfolio/iso/SectionRules";
import { ProjectCity } from "@/components/portfolio/city/ProjectCity";
import { PROJECTS, PORTFOLIO_ORIGIN, getProjectSlug } from "@/lib/site-data";

const TITLE = "All projects | Ayush Agarwal";
const NAMES = PROJECTS.map((p) => p.name);
const DESCRIPTION = `Every system Ayush Agarwal has built, on one isometric map in the order they shipped: ${NAMES.slice(0, -1).join(", ")} and ${NAMES[NAMES.length - 1]}. Break each one and see how it recovers.`;
const URL = `${PORTFOLIO_ORIGIN}/projects`;

const COLLECTION_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "All projects by Ayush Agarwal",
  url: URL,
  description: DESCRIPTION,
  author: { "@type": "Person", "@id": `${PORTFOLIO_ORIGIN}/#person` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: PROJECTS.length,
    itemListElement: PROJECTS.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${PORTFOLIO_ORIGIN}/projects/${getProjectSlug(p.name)}`,
      name: p.name,
    })),
  },
});

const BREADCRUMB_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: PORTFOLIO_ORIGIN },
    { "@type": "ListItem", position: 2, name: "All projects", item: URL },
  ],
});

export const Route = createFileRoute("/projects/")({
  head: () => ({
    title: TITLE,
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { property: "og:image", content: `${PORTFOLIO_ORIGIN}/og-home.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:alt", content: "Ayush Agarwal: an isometric field of six shipped systems." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: `${PORTFOLIO_ORIGIN}/og-home.png` },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: AllProjects,
});

function AllProjects() {
  return (
    <div className="floor-page min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: COLLECTION_JSON_LD }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: BREADCRUMB_JSON_LD }} />
      <Floor />
      <SectionRules />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main" className="wrap city-page">
        <nav aria-label="Breadcrumb" className="crumb meta">
          <Link to="/">Home</Link> / <span aria-current="page">All projects</span>
        </nav>
        <header className="city-head">
          <h1>Everything I've built, in the order I built it</h1>
          <p>
            Drag the timeline or press Play, and the city builds itself one shipped project at a time. Pick a technology to light
            up every project that uses it. Click a building, then break it.
          </p>
        </header>
        <ProjectCity />
      </main>
      <Footer />
    </div>
  );
}
