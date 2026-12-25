import { Link } from "@tanstack/react-router";
import { CLIENT_WORK, type ClientProject } from "@/lib/client-work";
import { imageSize } from "@/lib/images";

/** One client website: desktop and phone screenshots beside what was done. */
export function ClientCard({ c }: { c: ClientProject }) {
  const [w, h] = imageSize(c.image);
  const [pw, ph] = imageSize(c.phoneImage);
  return (
    <article className="client">
      <div>
        <div className="client-shots">
          <img src={c.image} alt={c.imageAlt} width={w} height={h} loading="lazy" decoding="async" />
          <img src={c.phoneImage} alt={c.phoneAlt} width={pw} height={ph} loading="lazy" decoding="async" />
        </div>
        {c.review ? (
          <figure className="client-review">
            <blockquote>“{c.review.text}”</blockquote>
            <figcaption className="meta">{c.review.by}, client</figcaption>
          </figure>
        ) : null}
      </div>
      <div className="client-body">
        <p className="meta">
          {c.client}, {c.year}
        </p>
        <h3>{c.name}</h3>
        <p className="work-tagline">{c.summary}</p>
        <ul className="feature-list">
          {c.did.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <dl className="work-facts client-facts">
          {c.facts.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
        <p className="meta">{c.factsNote}</p>
        <p className="meta">Built with {c.stack.join(", ")}</p>
        <div className="work-links">
          <a className="text-link" href={c.href} target="_blank" rel="noopener noreferrer">
            Visit {c.href.replace(/^https?:\/\//, "")}
          </a>
        </div>
      </div>
    </article>
  );
}

export function ClientWork() {
  return (
    <section id="clients" aria-labelledby="clients-h" className="section-block">
      <div className="wrap">
        <div className="block-head">
          <h2 id="clients-h">Client work</h2>
          <p>Websites I build for other people, from the first message to the live site.</p>
        </div>
        {CLIENT_WORK.map((c) => (
          <ClientCard key={c.slug} c={c} />
        ))}
        <p className="work-more">
          <Link to="/freelance" className="btn-ghost">
            Need a website? See how I work
          </Link>
        </p>
      </div>
    </section>
  );
}
