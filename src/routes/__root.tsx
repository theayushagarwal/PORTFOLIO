import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import geistLatin from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { initAudioOnFirstInteraction } from "../lib/sound";
import { PLATFORM_PROFILES, PORTFOLIO_ORIGIN } from "../lib/site-data";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="meta mb-4">Error 404</p>
        <h1 className="text-4xl font-medium tracking-tight text-foreground">
          This page slipped through the cracks
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The URL you followed doesn't match anything here.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="btn-primary"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="meta mb-4">Something broke</p>
        <h1 className="text-2xl font-semibold text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Try refreshing, or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn-primary"
          >
            Try again
          </button>
          <a
            href="/"
            className="btn-ghost"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    title: "Ayush Agarwal | Systems & Agent Engineer",
    meta: [
      { title: "Ayush Agarwal | Systems & Agent Engineer" },
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        name: "description",
        content:
          "Ayush Agarwal — 17yo Systems & Agent Engineer, B.Tech CSE @ VIT Vellore '30. Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix & Vcentre.",
      },
      { name: "author", content: "Ayush Agarwal" },
      { name: "theme-color", content: "#EEECE6", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#22201C", media: "(prefers-color-scheme: dark)" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Ayush Portfolio" },
      {
        property: "og:title",
        content: "Ayush Agarwal | Systems & Agent Engineer",
      },
      {
        property: "og:description",
        content:
          "Ayush Agarwal — 17yo Systems & Agent Engineer, B.Tech CSE @ VIT Vellore '30. Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix & Vcentre.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Ayush Agarwal | Systems & Agent Engineer" },
      {
        name: "twitter:description",
        content:
          "Ayush Agarwal — 17yo Systems & Agent Engineer, B.Tech CSE @ VIT Vellore '30. Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix & Vcentre.",
      },
      { name: "color-scheme", content: "light dark" },
      { property: "og:url", content: "https://theayush.pages.dev/" },
      { property: "og:image", content: "https://theayush.pages.dev/og-home.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:type", content: "image/png" },
      {
        property: "og:image:alt",
        content:
          "Ayush Agarwal: I build systems that keep working when things break. An isometric field of six shipped systems.",
      },
      { name: "twitter:image", content: "https://theayush.pages.dev/og-home.png" },
      {
        name: "keywords",
        content:
          "Ayush Agarwal, 17 years old, 17yo developer, Ayush Agarwal VIT, VIT Vellore 2026, VIT Vellore 2030, Class of 2030, Batch 2026-2030, graduating 2030, B.Tech CSE VIT, AI Engineer, Systems Engineer, Vurlo, Carrel, AegisFlow, Chronosync, Veltrix, Vcentre, React 19, TanStack Start, Python, Fastify, Yjs, Bayesian HMM, Playwright, India",
      },
      {
        name: "twitter:image:alt",
        content:
          "Ayush Agarwal: I build systems that keep working when things break. An isometric field of six shipped systems.",
      },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:locale", content: "en_US" },
      { property: "og:site_name", content: "Ayush Agarwal" },
      { name: "application-name", content: "Ayush Agarwal" },
      { name: "apple-mobile-web-app-title", content: "Ayush Agarwal" },
      { name: "geo.region", content: "IN-TN" },
      { name: "geo.placename", content: "Vellore" },
      { name: "geo.position", content: "12.9692;79.1559" },
      { name: "ICBM", content: "12.9692, 79.1559" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Ayush Agarwal Case Studies RSS",
        href: "https://theayush.pages.dev/rss.xml",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "192x192" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.json" },
      // The headline font starts downloading with the page instead of after the stylesheet.
      { rel: "preload", href: geistLatin, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
  });

const PERSON_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://theayush.pages.dev/#person",
  name: "Ayush Agarwal",
  alternateName: ["theayush", "theayushcodes", "theayushagarwal", "ayushagarwal17"],
  image: {
    "@type": "ImageObject",
    "@id": "https://theayush.pages.dev/#person-image",
    url: "https://theayush.pages.dev/ayush-agarwal.jpg",
    contentUrl: "https://theayush.pages.dev/ayush-agarwal.jpg",
    width: 400,
    height: 400,
    caption: "Ayush Agarwal, B.Tech CSE student at VIT Vellore",
  },
  disambiguatingDescription:
    "17-year-old Systems & Agent Engineer and undergraduate student pursuing B.Tech in Computer Science & Engineering at VIT Vellore (Batch 2026–2030, Class of 2030, expected graduation year 2030). Creator of Vurlo, Carrel, AegisFlow, Chronosync, Veltrix, and Vcentre. Distinct from older VIT graduates or other individuals named Ayush Agarwal.",
  jobTitle: "Systems & Agent Engineer",
  contactPoint: {
    "@type": "ContactPoint",
    email: "theayush.codes@gmail.com",
    contactType: "professional",
  },
  knowsAbout: [
    "AI Agents",
    "Systems Engineering",
    "Large Language Models",
    "Distributed Systems",
    "Yjs CRDT",
    "Bayesian Hidden Markov Models",
    "Visual Regression Testing",
    "Python",
    "TypeScript",
    "React",
    "TanStack Start",
    "Fastify",
    "FastAPI",
    "Playwright",
    "Database Security",
    "Web Scraping",
    "Cloudflare Pages",
  ],
  hasOccupation: {
    "@type": "Occupation",
    name: "Systems & Agent Engineer",
    description:
      "Designing and deploying production-grade AI systems, e-commerce engines, and web architectures globally.",
    skills: "Python, TypeScript, React, Fastify, FastAPI, Playwright, SQL",
    occupationLocation: {
      "@type": "AdministrativeArea",
      name: "Remote / Global",
    },
  },
  memberOf: {
    "@type": "OrganizationRole",
    roleName: "B.Tech student, Computer Science & Engineering (Class of 2030)",
    startDate: "2026",
    endDate: "2030",
    memberOf: {
      "@type": "CollegeOrUniversity",
      name: "Vellore Institute of Technology",
      alternateName: ["VIT", "VIT Vellore"],
      sameAs: "https://en.wikipedia.org/wiki/Vellore_Institute_of_Technology",
    },
  },
  homeLocation: {
    "@type": "Place",
    name: "Vellore, Tamil Nadu, India",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Vellore",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
  },
  url: PORTFOLIO_ORIGIN,
  sameAs: PLATFORM_PROFILES.map((item) => item.href),
});

const WEBSITE_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://theayush.pages.dev/#website",
  name: "Ayush Agarwal",
  alternateName: ["Ayush Agarwal Portfolio", "theayush"],
  url: "https://theayush.pages.dev/",
  description: "Portfolio of Ayush Agarwal, Systems & Agent Engineer.",
  inLanguage: "en-US",
});

// Runs before first paint so a returning visitor who chose dark mode never sees a light flash.
const THEME_INIT = `try{var t=localStorage.getItem("theme");if(t==="dark")document.documentElement.classList.add("dark");if(t)document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",t==="dark"?"#22201C":"#EEECE6")})})}catch(e){}`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <HeadContent />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: PERSON_JSON_LD }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: WEBSITE_JSON_LD }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

import { Chatbox } from "@/components/portfolio/Chatbox";
import { CommandPalette } from "../components/portfolio/CommandPalette";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    initAudioOnFirstInteraction();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <CommandPalette />
      <Chatbox />
    </QueryClientProvider>
  );
}
