import fs from "fs";
import path from "path";

const sitemapPath = path.resolve("public/sitemap.xml");
const rssPath = path.resolve("public/rss.xml");
const now = new Date();
const rfcDate = now.toUTCString();

// Case-study pages, their dates and their RSS entries come from src/lib/case-pages.json, the
// same file the pages read, so a new project lands in the sitemap and feed without editing this.
// lastmod is the date a page's content last really changed, not the build date: Google ignores
// a lastmod that moves on every deploy. Update the home and /projects dates below by hand.
const CASE_PAGES = JSON.parse(fs.readFileSync(path.resolve("src/lib/case-pages.json"), "utf8"));
const ORIGIN = "https://theayush.pages.dev";

const routes = [
  { loc: `${ORIGIN}/`, changefreq: "weekly", priority: "1.0", lastmod: "2026-12-25" },
  { loc: `${ORIGIN}/projects`, changefreq: "weekly", priority: "0.9", lastmod: "2026-12-12" },
  { loc: `${ORIGIN}/freelance`, changefreq: "monthly", priority: "0.9", lastmod: "2026-12-25" },
  ...Object.entries(CASE_PAGES).map(([slug, p]) => ({
    loc: `${ORIGIN}/projects/${slug}`,
    changefreq: "monthly",
    priority: "0.8",
    lastmod: p.updated,
  })),
];

const urlEntries = routes
  .map(
    (r) => `  <url>
    <loc>${r.loc}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join("\n");

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getPublicFileBytes(fileName) {
  try {
    return fs.statSync(path.resolve("public", fileName)).size;
  } catch {
    return 0;
  }
}

// Newest first. pubDate is the publish date at 09:00 UTC.
const rssItems = Object.entries(CASE_PAGES)
  .sort((a, b) => b[1].published.localeCompare(a[1].published))
  .map(([slug, p]) => ({
    title: p.rss.title,
    link: `${ORIGIN}/projects/${slug}`,
    pubDate: new Date(`${p.published}T09:00:00Z`).toUTCString(),
    imageFile: p.image.replace(/^\//, ""),
    categories: p.rss.categories,
    description: p.rss.description,
    highlights: p.rss.highlights,
  }));

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Ayush Agarwal — Systems &amp; Agent Engineering Case Studies</title>
    <link>https://theayush.pages.dev/</link>
    <description>Deep-dive technical case studies on distributed systems, CRDT workspaces, Bayesian schedulers, visual regression tooling, and multi-model AI pipelines by Ayush Agarwal (VIT Vellore Class of 2030).</description>
    <language>en-us</language>
    <lastBuildDate>${rfcDate}</lastBuildDate>
    <atom:link href="https://theayush.pages.dev/rss.xml" rel="self" type="application/rss+xml" />
${rssItems
  .map((item) => {
    const imageUrl = item.imageFile ? `https://theayush.pages.dev/${item.imageFile}` : "";
    const byteLength = item.imageFile ? getPublicFileBytes(item.imageFile) : 0;
    const imgPrefix = imageUrl ? `<p><img src="${imageUrl}" alt="${escapeXml(item.title)}" /></p>` : "";
    const htmlContent = `${imgPrefix}<p>${escapeXml(item.description)}</p><ul>${item.highlights.map((h) => `<li>${escapeXml(h)}</li>`).join("")}</ul><p><a href="${item.link}">Read the full interactive case study on theayush.pages.dev</a></p>`;

    return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.link}</link>
      <guid isPermaLink="true">${item.link}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <author>theayush.codes@gmail.com (Ayush Agarwal)</author>
      <description>${escapeXml(item.description)}</description>
      <content:encoded><![CDATA[${htmlContent}]]></content:encoded>
${imageUrl ? `      <media:content url="${imageUrl}" medium="image" type="image/webp" />\n` : ""}${byteLength > 0 ? `      <enclosure url="${imageUrl}" length="${byteLength}" type="image/webp" />\n` : ""}${item.categories.map((c) => `      <category>${escapeXml(c)}</category>`).join("\n")}
    </item>`;
  })
  .join("\n")}
  </channel>
</rss>
`;

fs.writeFileSync(sitemapPath, sitemapContent, "utf8");
fs.writeFileSync(rssPath, rssXml, "utf8");
console.log("Updated sitemap.xml and rss.xml");
