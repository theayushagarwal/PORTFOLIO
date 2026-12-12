import { PROFILE } from "@/lib/site-data";
import { Staircase } from "./iso/IsoParts";

const MILESTONES = [
  {
    date: "2026 – 2030",
    title: "B.Tech CSE @ VIT Vellore",
    desc: "Undergraduate student pursuing Computer Science & Engineering (Class of 2030, Batch 2026–2030).",
  },
  {
    date: "November 2026",
    title: "Shipped Chronosync Studio",
    desc: "Engineered FastAPI + Playwright visual regression monitor with 4-layer noise suppression, URL deduplication, and interactive Diff Studio.",
  },
  {
    date: "November 2026",
    title: "Built AegisFlow Scheduler",
    desc: "Developed zero-dependency Python Bayesian HMM cluster scheduler achieving 99.58% node accuracy and 87% fewer deadline misses.",
  },
  {
    date: "November 2026",
    title: "Launched Carrel Workspace",
    desc: "Architected Yjs CRDT collaborative code workspace with 1-byte WebSocket multiplexing, single-use HMAC tickets, and SQLite WAL.",
  },
  {
    date: "July 2026",
    title: "Crafted Portfolio Redesign",
    desc: "Developed glassmorphic 3D developer showcase with fluid animations.",
  },
  {
    date: "July 2026",
    title: "Launched Vcentre Scraper",
    desc: "Created 10-provider LLM scraping pipeline and feedback scoring loop.",
  },
  {
    date: "June 2026",
    title: "Initiated Vurlo SaaS",
    desc: "Designed full-stack e-commerce architecture, Firestore rules, and Razorpay routing.",
  },
  {
    date: "June 2026",
    title: "Shipped Veltrix Bot",
    desc: "Engineered multi-model LLM consensus engine auto-publishing twice daily.",
  },
];

const STEPS: [string, string][] = [
  ["June 2026", "Veltrix and Vurlo"],
  ["July 2026", "Vcentre and this portfolio"],
  ["Nov 2026", "Carrel, AegisFlow, Chronosync"],
  ["2026 to 2030", "B.Tech CSE, VIT Vellore"],
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-h" className="section-block">
      <div className="wrap about">
        <div className="about-side">
          <h2 id="about-h">About</h2>
          <figure className="about-photo">
            <img
              src="/ayush-agarwal.webp"
              alt="Ayush Agarwal, standing with his arms crossed"
              width={400}
              height={400}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Ayush Agarwal, B.Tech CSE at VIT Vellore</figcaption>
          </figure>
        </div>
        <div className="about-body">
          {PROFILE.bio.map((para) => (
            <p key={para.slice(0, 16)} className="about-bio">
              {para}
            </p>
          ))}
          <dl className="about-now">
            <div>
              <dt>Currently</dt>
              <dd>{PROFILE.currently}</dd>
            </div>
            <div>
              <dt>Previously</dt>
              <dd>{PROFILE.previously}</dd>
            </div>
          </dl>
          <Staircase steps={STEPS} />
          <h3 className="about-sub">Milestones</h3>
          <ol className="timeline">
            {MILESTONES.map((m) => (
              <li key={m.title}>
                <span className="meta">{m.date}</span>
                <div>
                  <h4>{m.title}</h4>
                  <p>{m.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
