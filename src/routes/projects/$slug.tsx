import { createFileRoute, notFound } from "@tanstack/react-router";
import { PROJECTS, PORTFOLIO_ORIGIN, getProjectSlug } from "@/lib/site-data";
import { CASE_PAGES } from "@/lib/case-pages";
import { imageSize } from "@/lib/images";
import { CaseStudy } from "@/components/portfolio/CaseStudy";

/**
 * Every case study (/projects/vurlo, /projects/carrel, ...) is this one page. Its words and
 * search details come from data: the project in src/lib/site-data.ts and its page details in
 * src/lib/case-pages.json. To add a project, see ADDING-A-PROJECT.md; no page file is needed.
 */
const find = (slug: string) => {
  const project = PROJECTS.find((p) => getProjectSlug(p.name) === slug);
  const page = CASE_PAGES[slug];
  return project && page ? { project, page } : null;
};

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    if (!find(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const found = find(params.slug);
    if (!found) return {};
    const { project, page } = found;
    const url = `${PORTFOLIO_ORIGIN}/projects/${params.slug}`;
    const title = `${project.name} Case Study | Ayush Agarwal`;
    const image = `${PORTFOLIO_ORIGIN}${page.image}`;
    const [w, h] = imageSize(page.image);
    return {
      title,
      meta: [
        { title },
        { name: "description", content: page.description },
        { property: "og:title", content: title },
        { property: "og:description", content: page.description },
        { property: "og:type", content: "article" },
        { property: "article:published_time", content: page.published },
        { property: "article:modified_time", content: page.updated },
        { property: "article:author", content: `${PORTFOLIO_ORIGIN}/` },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { property: "og:image:width", content: String(w) },
        { property: "og:image:height", content: String(h) },
        { property: "og:image:type", content: "image/webp" },
        { property: "og:image:alt", content: `${project.name} screenshot` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: page.description },
        { name: "twitter:image", content: image },
        { name: "twitter:image:alt", content: page.imageAlt },
        { name: "keywords", content: page.keywords },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: CaseStudyPage,
});

function CaseStudyPage() {
  const { slug } = Route.useParams();
  const found = find(slug);
  if (!found) return null;
  const { project, page } = found;
  const url = `${PORTFOLIO_ORIGIN}/projects/${slug}`;
  const sourceLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    url,
    description: page.schema.description,
    programmingLanguage: page.schema.programmingLanguage,
    codeRepository: page.schema.codeRepository,
    author: { "@type": "Person", "@id": `${PORTFOLIO_ORIGIN}/#person` },
  });
  const breadcrumbLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: PORTFOLIO_ORIGIN },
      { "@type": "ListItem", position: 2, name: project.name, item: url },
    ],
  });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: sourceLd }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbLd }} />
      <CaseStudy key={slug} project={project} />
    </>
  );
}
