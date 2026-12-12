import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { iso } from "./field/model";
import { PROJECT_DETAILS } from "@/lib/project-details";
import { PROJECTS, getProjectSlug, type Project } from "@/lib/site-data";
import { imageSize } from "@/lib/images";
import { PROJECT_DATES, formatDate } from "@/lib/project-dates";
import { SHOT, rememberCase } from "@/lib/view-transition";
import { Floor } from "./iso/Floor";
import { SectionRules } from "./iso/SectionRules";
import { useBuildOnView } from "./iso/IsoParts";
import { BreakIt } from "./iso/BreakIt";
import { FAILURES } from "@/lib/project-failures";

const r = (v: number) => Math.round(v * 100) / 100;
const pt = (x: number, y: number, h: number) => {
  const [a, b] = iso(x, y, h);
  return `${r(a)} ${r(b)}`;
};

const short = (t: string, n = 30) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

/**
 * The system's architecture as an exploded isometric stack: each slab carries its number and name
 * on a leader line to the right. Static SVG, so it costs no script and is in the HTML.
 */
function ArchitectureStack({ labels, active, onPick }: { labels: string[]; active: number; onPick: (i: number) => void }) {
  const count = labels.length;
  const SLAB = 0.3;
  const GAP = 0.85;
  const W = 3;
  const FONT = 0.26;
  const total = count * SLAB + (count - 1) * GAP;
  const [minX] = iso(0, W, 0);
  const [maxX] = iso(W, 0, 0);
  const top = iso(0, 0, total)[1];
  const bottom = iso(W, W, 0)[1];
  const pad = 0.5;
  const longest = Math.max(...labels.map((l) => short(l).length + 4));
  const textW = 0.9 + longest * FONT * 0.6;
  const slabs = Array.from({ length: count }, (_, k) => {
    // First item in the list is the top of the stack.
    const i = count - 1 - k;
    const zb = k * (SLAB + GAP);
    return { i, zb, zt: zb + SLAB };
  });
  return (
    <svg
      className="arch-svg"
      viewBox={`${r(minX - pad)} ${r(top - pad)} ${r(maxX - minX + 2 * pad + textW)} ${r(bottom - top + 2 * pad)}`}
      style={{ fontSize: FONT }}
      aria-hidden="true"
    >
      {slabs.map(({ i, zb, zt }, k) => (
        <g key={i} className="arch-rise" style={{ "--k": k } as React.CSSProperties}>
        <g className={i === active ? "arch-slab is-on" : "arch-slab"} onClick={() => onPick(i)}>
          <path className="s1" d={`M${pt(0, W, zt)}L${pt(W, W, zt)}L${pt(W, W, zb)}L${pt(0, W, zb)}Z`} />
          <path className="s2" d={`M${pt(W, 0, zt)}L${pt(W, W, zt)}L${pt(W, W, zb)}L${pt(W, 0, zb)}Z`} />
          <path className="top" d={`M${pt(0, 0, zt)}L${pt(W, 0, zt)}L${pt(W, W, zt)}L${pt(0, W, zt)}Z`} />
        </g>
        </g>
      ))}
      {slabs.map(({ i, zb }, k) => {
        // Leader from the slab's right-hand corner out to its label.
        const [ax, ay] = iso(W, 0, zb + 0.16);
        const lx = maxX + 0.35;
        return (
          <g
            key={`l${i}`}
            className={i === active ? "arch-tag is-on" : "arch-tag"}
            style={{ "--k": k } as React.CSSProperties}
            onClick={() => onPick(i)}
          >
            <path d={`M${r(ax)} ${r(ay)}H${r(lx)}`} />
            <text x={r(lx + 0.15)} y={r(ay + FONT * 0.35)}>
              {String(i + 1).padStart(2, "0")} {short(labels[i])}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function CaseStudy({ project }: { project: Project }) {
  const d = PROJECT_DETAILS[project.name];
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const stageRef = useBuildOnView<HTMLDivElement>(0.2);
  const slug = getProjectSlug(project.name);
  useEffect(() => rememberCase(slug), [slug]);

  // The stack follows the reading position: the last layer whose text has reached the reading
  // line (40% down the screen) lights up. Hover and click still pick a layer directly.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const items = [...list.children] as HTMLElement[];
      const box = list.getBoundingClientRect();
      const line = window.innerHeight * 0.4;
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      let on = 0;
      items.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= line) on = i;
      });
      setActive(on);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [project.name]);
  const idx = PROJECTS.findIndex((p) => p.name === project.name);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const [w, h] = imageSize(project.image ?? "");
  const dates = PROJECT_DATES[slug];
  // Veltrix and Vcentre live in one repository: say so, so the shared link doesn't look like a mistake.
  const sharesRepo = PROJECTS.filter((p) => p.repoUrl && p.repoUrl === project.repoUrl && p.name !== project.name).map((p) => p.name);
  const url = `https://theayush.pages.dev/projects/${slug}`;
  const articleLd = dates
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@type": "TechArticle",
        headline: `${project.name} case study: ${project.tagline}`,
        description: project.summary,
        url,
        mainEntityOfPage: url,
        image: project.image ? `https://theayush.pages.dev${project.image}` : undefined,
        datePublished: dates.published,
        dateModified: dates.updated,
        inLanguage: "en",
        author: { "@type": "Person", "@id": "https://theayush.pages.dev/#person", name: "Ayush Agarwal" },
        about: { "@type": "SoftwareSourceCode", name: project.name },
      })
    : null;

  const spec: [string, React.ReactNode][] = [
    ["Role", project.role],
    ["Year", project.year],
    [
      "Published",
      dates ? (
        <>
          <time dateTime={dates.published}>{formatDate(dates.published)}</time>, updated{" "}
          <time dateTime={dates.updated}>{formatDate(dates.updated)}</time>
        </>
      ) : null,
    ],
    ["Type", project.deployment],
    ["Core", project.coreStack],
    ["Stack", project.stack.join(", ")],
    [
      "Source",
      project.repoUrl ? (
        <>
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
            {project.repoUrl.replace("https://", "")}
          </a>
          {sharesRepo.length ? ` (shared with ${sharesRepo.join(", ")})` : null}
        </>
      ) : null,
    ],
    [
      "Live",
      project.href ? (
        <a href={project.href} target="_blank" rel="noopener noreferrer">
          {project.href.replace("https://", "")}
        </a>
      ) : null,
    ],
  ];

  return (
    <div className="floor-page min-h-screen bg-background text-foreground">
      {articleLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleLd }} /> : null}
      <Floor />
      <SectionRules />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav home={false} />
      <main id="main" className="wrap">
        <nav aria-label="Breadcrumb" className="crumb meta">
          <Link to="/">Home</Link> / <Link to="/" hash="work">
            Work
          </Link> / <span aria-current="page">{project.name}</span>
        </nav>

        <header id="top" className="cs-hero">
          <div>
            <p className="meta">{project.subtitle}</p>
            <h1>{project.name}</h1>
            <p className="cs-tagline">{project.tagline}</p>
            <dl className="spec">
              {spec.map(([k, v]) =>
                v ? (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          </div>
          <figure className="cs-shot">
            {project.image ? (
              <img src={project.image} alt={`${project.name}: ${project.visualLabel}`} width={w} height={h} fetchPriority="high" style={{ viewTransitionName: SHOT }} />
            ) : null}
            <figcaption className="meta">{project.visualLabel}</figcaption>
          </figure>
        </header>

        <section className="cs-section" aria-labelledby="overview-h">
          <h2 id="overview-h">Overview</h2>
          <div className="prose">
            <p className="cs-byline">
              {project.name} was designed and built by Ayush Agarwal, a B.Tech CSE student at VIT Vellore (Class of 2030). Role: {project.role}, {project.year}.
            </p>
            <p>{project.summary}</p>
            <dl className="work-facts">
              {project.metrics.map((m) => (
                <div key={m.k}>
                  <dt>{m.k}</dt>
                  <dd>{m.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="cs-section" aria-labelledby="problem-h">
          <h2 id="problem-h">The problem</h2>
          <div className="prose">
            <p>{d.whyBuilt.problem}</p>
            {d.whyBuilt.scenario?.length ? (
              <>
                <h3>How it goes wrong</h3>
                <ol className="scenario">
                  {d.whyBuilt.scenario.map((s) => (
                    <li key={s.t + s.event} className={s.danger ? "bad" : undefined}>
                      <span className="when">{s.t}</span>
                      <span>{s.event}</span>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
          </div>
        </section>

        <section className="cs-section" aria-labelledby="built-h">
          <h2 id="built-h">What I built</h2>
          <div className="prose">
            <p>{d.whyBuilt.solution}</p>
            {d.whyBuilt.solutionSteps?.length ? (
              <ol className="steps">
                {d.whyBuilt.solutionSteps.map((s) => (
                  <li key={s.step}>
                    <div>
                      <h3>{s.step}</h3>
                      {s.detail ? <p>{s.detail}</p> : null}
                      {s.file ? <code>{s.file}</code> : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        </section>

        <section className="cs-section is-wide" aria-labelledby="arch-h">
          <h2 id="arch-h">Architecture, layer by layer</h2>
          <div className="arch">
            <div ref={stageRef} className="arch-stage">
              <ArchitectureStack labels={d.architecture.map((a) => a.label)} active={active} onPick={setActive} />
            </div>
            <ol ref={listRef} className="arch-list">
              {d.architecture.map((a, i) => (
                <li key={a.id} className={i === active ? "is-on" : undefined}>
                  <button type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                    <span className="meta">{String(i + 1).padStart(2, "0")}</span>
                    <span className="arch-label">{a.label}</span>
                  </button>
                  <p>{a.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="cs-section" aria-labelledby="results-h">
          <h2 id="results-h">Results</h2>
          <div className="prose">
            <p>{d.whyBuilt.result}</p>
            {d.whyBuilt.resultStats?.length || d.reliability?.length ? (
              <table className="results">
                <thead>
                  <tr>
                    <th scope="col">Measure</th>
                    <th scope="col">Value</th>
                    <th scope="col">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {d.whyBuilt.resultStats?.map((s) => (
                    <tr key={s.label}>
                      <th scope="row">{s.label}</th>
                      <td className="num">{s.value}</td>
                      <td />
                    </tr>
                  ))}
                  {d.reliability?.map((s) => (
                    <tr key={s.label}>
                      <th scope="row">{s.label}</th>
                      <td className="num">{s.value}</td>
                      <td className="detail">{s.detail}</td>
                    </tr>
                  ))}
                  {d.lighthouse ? (
                    <tr>
                      <th scope="row">Lighthouse</th>
                      <td className="num">{d.lighthouse.performance}</td>
                      <td className="detail">
                        Performance {d.lighthouse.performance}, accessibility {d.lighthouse.accessibility}, best practices{" "}
                        {d.lighthouse.bestPractices}, SEO {d.lighthouse.seo}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            ) : null}
          </div>
        </section>

        {d.features.length ? (
          <section className="cs-section" aria-labelledby="features-h">
            <h2 id="features-h">Features</h2>
            <ul className="feature-list">
              {d.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {FAILURES[slug]?.length ? (
          <section className="cs-section" aria-labelledby="break-h">
            <h2 id="break-h">Break it</h2>
            <div className="prose">
              <p>Knock out the part of {project.name} that one real failure hits, and see how it recovers.</p>
              <BreakIt slug={slug} />
            </div>
          </section>
        ) : null}

        <section className="cs-section" aria-labelledby="hard-h">
          <h2 id="hard-h">What was hard</h2>
          <div className="two">
            {d.challenges.map((c) => (
              <article key={c.title} className="challenge">
                <h3>{c.title}</h3>
                <dl>
                  <dt>Problem</dt>
                  <dd>{c.problem}</dd>
                  <dt>Why it was hard</dt>
                  <dd>{c.difficulty}</dd>
                  <dt>Fix</dt>
                  <dd>{c.solution}</dd>
                  {c.fixSteps?.length ? (
                    <dd>
                      <ol className="fix-steps">
                        {c.fixSteps.map((s) => (
                          <li key={s.step}>
                            <strong>{s.step}</strong>
                            {s.detail ? `: ${s.detail}` : null}
                            {s.file ? <code> {s.file}</code> : null}
                          </li>
                        ))}
                      </ol>
                    </dd>
                  ) : null}
                  <dt>What I learned</dt>
                  <dd>{c.learned}</dd>
                </dl>
              </article>
            ))}
          </div>
        </section>

        {d.decisions.length ? (
          <section className="cs-section" aria-labelledby="decisions-h">
            <h2 id="decisions-h">Decisions</h2>
            <div className="decisions">
              {d.decisions.map((x) => (
                <div key={x.title} className="stack-row">
                  <div>
                    <h3>{x.title}</h3>
                    <p className="meta decision-tech">{x.tech}</p>
                  </div>
                  <p>{x.explanation}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {d.journey.length ? (
          <section className="cs-section" aria-labelledby="journey-h">
            <h2 id="journey-h">How it came together</h2>
            <ol className="timeline">
              {d.journey.map((j) => (
                <li key={j.day + j.milestone}>
                  <span className="meta">{j.day}</span>
                  <div>
                    <h3>{j.milestone}</h3>
                    <p>{j.details}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {d.lessons.length ? (
          <section className="cs-section" aria-labelledby="lessons-h">
            <h2 id="lessons-h">Lessons</h2>
            <ul className="feature-list">
              {d.lessons.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {d.gallery.length ? (
          <section className="cs-section" aria-labelledby="screens-h">
            <h2 id="screens-h">Screens</h2>
            <div className="gallery">
              {d.gallery.map((g) => {
                const [gw, gh] = imageSize(g.img);
                return (
                  <figure key={g.img}>
                    <img src={g.img} alt={`${project.name}: ${g.label}`} width={gw} height={gh} loading="lazy" decoding="async" />
                    <figcaption>{g.label}</figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ) : null}

        <nav className="next" aria-label="Next case study">
          <span className="meta">Next system</span>
          <Link to={`/projects/${getProjectSlug(next.name)}` as never}>{next.name}</Link>
        </nav>
      </main>
      <Footer />
    </div>
  );
}
