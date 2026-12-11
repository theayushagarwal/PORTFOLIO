import { PORTFOLIO_ORIGIN, PROJECTS, getProjectSlug } from "@/lib/site-data";

/** Structured data that describes the home page only: the profile page and the list of projects. */
export const PROFILE_PAGE_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": "https://theayush.pages.dev/#profilepage",
  name: "Ayush Agarwal | Systems & Agent Engineer",
  url: "https://theayush.pages.dev",
  mainEntity: {
    "@type": "Person",
    "@id": "https://theayush.pages.dev/#person",
  },
  dateCreated: "2026-07-01T00:00:00Z",
  dateModified: "2026-12-11T00:00:00Z",
});

export const ITEM_LIST_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ItemList",
  "@id": "https://theayush.pages.dev/#projects-itemlist",
  name: "Selected Work & Production Systems by Ayush Agarwal",
  itemListElement: PROJECTS.map((project, idx) => {
    const slug = getProjectSlug(project.name);
    const caseStudyUrl = `${PORTFOLIO_ORIGIN}/projects/${slug}`;
    return {
      "@type": "ListItem",
      position: idx + 1,
      name: project.name,
      url: caseStudyUrl,
      description: project.tagline,
      item: {
        "@type": "SoftwareApplication",
        name: project.name,
        applicationCategory:
          project.name === "Vurlo" ? "BusinessApplication" : "DeveloperApplication",
        operatingSystem: "Web, Cross-Platform",
        abstract: project.tagline,
        description: project.summary,
        url: project.href || caseStudyUrl,
        mainEntityOfPage: caseStudyUrl,
        ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
        ...(project.image ? { image: `${PORTFOLIO_ORIGIN}${project.image}` } : {}),
        datePublished: project.year,
        keywords: project.stack.join(", "),
        author: { "@id": `${PORTFOLIO_ORIGIN}/#person` },
        additionalProperty: project.metrics.map((metric) => ({
          "@type": "PropertyValue",
          name: metric.k,
          value: metric.v,
        })),
      },
    };
  }),
});
