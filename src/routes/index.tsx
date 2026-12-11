import { createFileRoute, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { Nav } from "@/components/portfolio/Nav";
import { Hero } from "@/components/portfolio/Hero";
import { Projects } from "@/components/portfolio/Projects";
import { About } from "@/components/portfolio/About";
import { Stack } from "@/components/portfolio/Stack";
import { Faq } from "@/components/portfolio/Faq";
import { Contact } from "@/components/portfolio/Contact";
import { Footer } from "@/components/portfolio/Footer";
import { Chatbox } from "@/components/portfolio/Chatbox";
import { FAQ_JSON_LD } from "@/lib/faq";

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
      { property: "og:image", content: "https://theayush.pages.dev/portfolio-preview.webp" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Ayush Agarwal | Systems & Agent Engineer" },
      {
        name: "twitter:description",
        content:
          "Ayush Agarwal — 17yo Systems & Agent Engineer, B.Tech CSE @ VIT Vellore '30. Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix & Vcentre.",
      },
      { name: "twitter:image", content: "https://theayush.pages.dev/portfolio-preview.webp" },
    ],
    links: [{ rel: "canonical", href: "https://theayush.pages.dev/" }],
  }),
  component: Portfolio,
});

function Portfolio() {
  // Arriving with #section (from a case-study header or a shared link): scroll there once the
  // router has finished restoring scroll, which otherwise leaves the page at the top.
  const hash = useLocation({ select: (l) => l.hash });
  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ block: "start" });
    }, 60);
    return () => window.clearTimeout(id);
  }, [hash]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: FAQ_JSON_LD }} />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Projects />
        <About />
        <Stack />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Chatbox />
    </div>
  );
}
