import { createFileRoute, Link } from "@tanstack/react-router";
import { ClientCard } from "@/components/portfolio/ClientWork";
import { Footer } from "@/components/portfolio/Footer";
import { Floor } from "@/components/portfolio/iso/Floor";
import { SectionRules } from "@/components/portfolio/iso/SectionRules";
import { Nav } from "@/components/portfolio/Nav";
import { CLIENT_WORK } from "@/lib/client-work";
import { imageSize } from "@/lib/images";
import { PORTFOLIO_ORIGIN, PROFILE } from "@/lib/site-data";

/* Written for shop owners and local clients, not engineers: keep the words plain. */
const TITLE = "Freelance websites and online stores | Ayush Agarwal";
const DESCRIPTION =
  "Ayush Agarwal builds fast websites and online stores for small businesses, in English and Hindi. See client work and get a free sample homepage.";
const URL = `${PORTFOLIO_ORIGIN}/freelance`;
const MAIL = `mailto:${PROFILE.email}?subject=${encodeURIComponent("I need a website")}`;

const SERVICES = [
  {
    name: "Business websites",
    text: "A clear site that shows what you do, where you are and how to reach you. Quick to open on any phone.",
  },
  {
    name: "Online stores",
    text: "Customers pick a product and pay by UPI or card. You manage products and orders from your own admin panel.",
  },
  {
    name: "Hindi and English sites",
    text: "Every page in both languages, so all your customers can read it and find it on Google.",
  },
];

const STEPS = [
  { name: "Tell me what you need", text: "Send an email with your business name and what the site should do." },
  { name: "See a free sample homepage", text: "I make a sample for your business. If you don't like it, there is no charge." },
  { name: "I build the full site", text: "You check it as it grows and tell me what to change." },
  { name: "It goes live", text: "I set up the domain, hosting and Google Search, then show you how to use it." },
];

const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${URL}#webpage`,
      url: URL,
      name: TITLE,
      description: DESCRIPTION,
      about: SERVICES.map((_, i) => ({ "@id": `${URL}#service-${i + 1}` })),
    },
    ...SERVICES.map((s, i) => ({
      "@type": "Service",
      "@id": `${URL}#service-${i + 1}`,
      name: s.name,
      description: s.text,
      serviceType: "Web development",
      areaServed: { "@type": "Country", name: "India" },
      provider: { "@id": `${PORTFOLIO_ORIGIN}/#person` },
    })),
    ...CLIENT_WORK.map((c) => ({
      "@type": "WebSite",
      name: `${c.name}: official website`,
      url: c.href,
      description: c.summary,
      creator: { "@id": `${PORTFOLIO_ORIGIN}/#person` },
    })),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${PORTFOLIO_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Freelance", item: URL },
      ],
    },
  ],
});

export const Route = createFileRoute("/freelance")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { property: "og:image", content: `${PORTFOLIO_ORIGIN}/og-home.png` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: `${PORTFOLIO_ORIGIN}/og-home.png` },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: Freelance,
});

function Freelance() {
  const [w, h] = imageSize("/vurlo-preview.webp");
  return (
    <div className="floor-page min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Floor />
      <SectionRules />
      <Nav />
      <main id="main">
        <header className="wrap free-hero">
          <h1>Websites for small businesses</h1>
          <p className="cs-tagline">
            I'm {PROFILE.name}, a computer science student at VIT Vellore. I build fast websites and online stores, and
            you see a free sample homepage before you decide.
          </p>
          <a href={MAIL} className="btn-primary">
            Email me about your website
          </a>
          <p className="free-mail">{PROFILE.email}</p>
        </header>

        <section aria-labelledby="make-h" className="section-block">
          <div className="wrap">
            <div className="block-head">
              <h2 id="make-h">What I make</h2>
              <div className="stack-rows">
                {SERVICES.map((s) => (
                  <div key={s.name} className="free-row">
                    <h3>{s.name}</h3>
                    <p>{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="clients-h" className="section-block">
          <div className="wrap">
            <div className="block-head">
              <h2 id="clients-h">Client work</h2>
            </div>
            {CLIENT_WORK.map((c) => (
              <ClientCard key={c.slug} c={c} />
            ))}
          </div>
        </section>

        <section aria-labelledby="own-h" className="section-block">
          <div className="wrap">
            <div className="block-head">
              <h2 id="own-h">My own store</h2>
            </div>
            <article className="client">
              <div className="client-shots is-single">
                <img src="/vurlo-preview.webp" alt="The Vurlo online store home page" width={w} height={h} loading="lazy" decoding="async" />
              </div>
              <div className="client-body">
                <p className="meta">Built for myself, 2026</p>
                <h3>Vurlo</h3>
                <p className="work-tagline">
                  A working online store I designed and built alone in 10 days, with online payments, stock tracking and an
                  admin panel.
                </p>
                <div className="work-links">
                  <a className="text-link" href="https://vurlo.store" target="_blank" rel="noopener noreferrer">
                    Visit vurlo.store
                  </a>
                  <Link to={"/projects/vurlo" as never} className="text-link">
                    How I built it
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section aria-labelledby="how-h" className="section-block">
          <div className="wrap">
            <div className="block-head">
              <h2 id="how-h">How it works</h2>
              <ol className="steps free-steps">
                {STEPS.map((s) => (
                  <li key={s.name}>
                    <div>
                      <h3>{s.name}</h3>
                      <p>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section aria-labelledby="ask-h" className="section-block">
          <div className="wrap contact">
            <div>
              <h2 id="ask-h">Want to see your free sample?</h2>
              <a className="contact-mail" href={MAIL}>
                {PROFILE.email}
              </a>
            </div>
            <div>
              <p className="contact-note">Tell me your business name and what you sell or do. I reply within a day.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
