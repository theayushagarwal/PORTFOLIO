import { Link } from "@tanstack/react-router";
import { useLayoutEffect } from "react";
import { PROJECTS, getProjectSlug } from "@/lib/site-data";
import { imageSize } from "@/lib/images";
import { markOrigin, takeBackSlug } from "@/lib/view-transition";
import { MODULES } from "./field/model";
import { SystemBuild } from "./iso/IsoParts";
import { WorkStatus } from "./WorkStatus";

const rowShot = (slug: string) => document.querySelector(`.work-row[data-slug="${slug}"] .work-shot img`);

export function Projects() {
  // Back from a case study: that row's screenshot is where the page transition settles.
  useLayoutEffect(() => {
    const slug = takeBackSlug();
    if (slug) markOrigin(rowShot(slug));
  }, []);

  return (
    <section id="work" aria-labelledby="work-h" className="section-block">
      <div className="wrap">
        <div className="block-head">
          <h2 id="work-h">Work</h2>
          <p>Six systems, each built alone and each with a written plan for what happens when part of it fails.</p>
        </div>
        <ol className="work-list">
          {PROJECTS.map((p) => {
            const slug = getProjectSlug(p.name);
            const [w, h] = imageSize(p.image ?? "");
            const mod = MODULES.find((m) => m.slug === slug);
            return (
              <li key={p.name} className="work-row" data-slug={slug}>
                <div className="work-body">
                  <Link onClick={() => markOrigin(rowShot(slug))} to={`/projects/${slug}` as never} className="work-shot" tabIndex={-1} aria-hidden="true">
                    {p.image ? (
                      <img src={p.image} alt={`${p.name} screenshot: ${p.visualLabel}`} width={w} height={h} loading="lazy" decoding="async" />
                    ) : null}
                  </Link>
                  <p className="meta">
                    {p.role}, {p.year}
                  </p>
                  <h3>
                    <Link onClick={() => markOrigin(rowShot(slug))} to={`/projects/${slug}` as never}>{p.name}</Link>
                  </h3>
                  <p className="work-tagline">{p.tagline}</p>
                  <p className="work-summary">{p.summary}</p>
                  <dl className="work-facts">
                    {p.metrics.map((m) => (
                      <div key={m.k}>
                        <dt>{m.k}</dt>
                        <dd>{m.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="meta">Built with {p.stack.join(", ")}</p>
                  <WorkStatus slug={slug} />
                  <div className="work-links">
                    <Link onClick={() => markOrigin(rowShot(slug))} to={`/projects/${slug}` as never} className="text-link">
                      Read the {p.name} case study
                    </Link>
                    {p.href ? (
                      <a className="text-link" href={p.href} target="_blank" rel="noopener noreferrer">
                        Visit {p.href.replace(/^https?:\/\//, "")}
                      </a>
                    ) : null}
                    {p.repoUrl ? (
                      <a className="text-link" href={p.repoUrl} target="_blank" rel="noopener noreferrer">
                        Source on GitHub
                      </a>
                    ) : null}
                  </div>
                </div>
                {mod ? <SystemBuild slug={mod.slug} name={mod.name} layers={mod.layers} notes={mod.notes} /> : null}
              </li>
            );
          })}
        </ol>
        <p className="work-more">
          <Link to="/projects" className="btn-ghost">
            See every project on one map
          </Link>
        </p>
      </div>
    </section>
  );
}
