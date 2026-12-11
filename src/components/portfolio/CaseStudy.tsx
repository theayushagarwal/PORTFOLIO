import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { Chatbox } from "./Chatbox";
import { iso } from "./field/model";
import { PROJECT_DETAILS } from "@/lib/project-details";
import { PROJECTS, getProjectSlug, type Project } from "@/lib/site-data";
import { imageSize } from "@/lib/images";

const r = (v: number) => Math.round(v * 100) / 100;
const pt = (x: number, y: number, h: number) => {
  const [a, b] = iso(x, y, h);
  return `${r(a)} ${r(b)}`;
};

/**
 * The system's architecture as an exploded isometric stack. Static SVG, so it costs no script and
 * is in the HTML. The list beside it carries the words; the stack shows which layer is in focus.
 */
function ArchitectureStack({ count, active, onPick }: { count: number; active: number; onPick: (i: number) => void }) {
  const SLAB = 0.32;
  const GAP = 0.42;
  const W = 3;
  const total = count * SLAB + (count - 1) * GAP;
  const [minX] = iso(0, W, 0);
  const [maxX] = iso(W, 0, 0);
  const top = iso(0, 0, total)[1];
  const bottom = iso(W, W, 0)[1];
  const pad = 0.6;
  return (
    <svg
      className="arch-svg"
      viewBox={`${r(minX - pad)} ${r(top - pad)} ${r(maxX - minX + 2 * pad + 1.2)} ${r(bottom - top + 2 * pad)}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, k) => {
        // First item in the list is the top of the stack.
        const i = count - 1 - k;
        const zb = k * (SLAB + GAP);
        const zt = zb + SLAB;
        const on = i === active;
        const [nx, ny] = iso(W, W / 2, zb + SLAB / 2);
        return (
          <g key={i} className={on ? "arch-slab is-on" : "arch-slab"} onClick={() => onPick(i)}>
            <path className="s1" d={`M${pt(0, W, zt)}L${pt(W, W, zt)}L${pt(W, W, zb)}L${pt(0, W, zb)}Z`} />
            <path className="s2" d={`M${pt(W, 0, zt)}L${pt(W, W, zt)}L${pt(W, W, zb)}L${pt(W, 0, zb)}Z`} />
            <path className="top" d={`M${pt(0, 0, zt)}L${pt(W, 0, zt)}L${pt(W, W, zt)}L${pt(0, W, zt)}Z`} />
            <text x={r(nx + 0.35)} y={r(ny + 0.12)}>
              {String(i + 1).padStart(2, "0")}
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
  const idx = PROJECTS.findIndex((p) => p.name === project.name);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const [w, h] = imageSize(project.image ?? "");

  const spec: [string, React.ReactNode][] = [
    ["Role", project.role],
    ["Year", project.year],
    ["Type", project.deployment],
    ["Core", project.coreStack],
    ["Stack", project.stack.join(", ")],
    [
      "Source",
      project.repoUrl ? (
        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
          {project.repoUrl.replace("https://", "")}
        </a>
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
    <div className="min-h-screen bg-background text-foreground">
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
              <img src={project.image} alt={`${project.name}: ${project.visualLabel}`} width={w} height={h} fetchPriority="high" />
            ) : null}
            <figcaption className="meta">{project.visualLabel}</figcaption>
          </figure>
        </header>

        <section className="cs-section" aria-labelledby="overview-h">
          <h2 id="overview-h">Overview</h2>
          <div className="prose">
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

        <section className="cs-section" aria-labelledby="arch-h">
          <h2 id="arch-h">Architecture, layer by layer</h2>
          <div className="arch">
            <div className="arch-stage">
              <ArchitectureStack count={d.architecture.length} active={active} onPick={setActive} />
            </div>
            <ol className="arch-list">
              {d.architecture.map((a, i) => (
                <li key={a.id} className={i === active ? "is-on" : undefined}>
                  <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)}>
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
                  <h3>
                    {x.title}
                    <span className="meta">{x.tech}</span>
                  </h3>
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
      <Chatbox />
    </div>
  );
}
