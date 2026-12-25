import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/portfolio/Nav";
import { Hero } from "@/components/portfolio/Hero";
import { Projects } from "@/components/portfolio/Projects";
import { ClientWork } from "@/components/portfolio/ClientWork";
import { About } from "@/components/portfolio/About";
import { Stack } from "@/components/portfolio/Stack";
import { Faq } from "@/components/portfolio/Faq";
import { Contact } from "@/components/portfolio/Contact";
import { Footer } from "@/components/portfolio/Footer";
import { FAQ_JSON_LD } from "@/lib/faq";
import { ITEM_LIST_JSON_LD, PROFILE_PAGE_JSON_LD } from "@/lib/home-schema";
import { Floor } from "@/components/portfolio/iso/Floor";
import { SectionRules } from "@/components/portfolio/iso/SectionRules";

export const Route = createFileRoute("/")({
  head: () => ({
    title: "Ayush Agarwal | Systems & Agent Engineer",
    meta: [
      {
        name: "description",
        content:
          "Ayush Agarwal — 17yo Systems & Agent Engineer, B.Tech CSE @ VIT Vellore '30. Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix & Vcentre.",
      },
      { property: "og:title", content: "Ayush Agarwal | Systems & Agent Engineer" },
      {
        property: "og:description",
        content:
          "Ayush Agarwal — 17yo Systems & Agent Engineer, B.Tech CSE @ VIT Vellore '30. Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix & Vcentre.",
      },
      { property: "og:url", content: "https://theayush.pages.dev/" },
      { property: "og:image", content: "https://theayush.pages.dev/og-home.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Ayush Agarwal | Systems & Agent Engineer" },
      {
        name: "twitter:description",
        content:
          "Ayush Agarwal — 17yo Systems & Agent Engineer, B.Tech CSE @ VIT Vellore '30. Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix & Vcentre.",
      },
      { name: "twitter:image", content: "https://theayush.pages.dev/og-home.png" },
    ],
    links: [{ rel: "canonical", href: "https://theayush.pages.dev/" }],
  }),
  component: Portfolio,
});

function Portfolio() {
  return (
    <div className="floor-page min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: PROFILE_PAGE_JSON_LD }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ITEM_LIST_JSON_LD }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: FAQ_JSON_LD }} />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Floor />
      <SectionRules />
      <Nav />
      <main id="main">
        <Hero />
        <Projects />
        <ClientWork />
        <About />
        <Stack />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
