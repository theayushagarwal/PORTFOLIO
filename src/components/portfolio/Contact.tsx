import { PLATFORM_PROFILES, PROFILE } from "@/lib/site-data";
import { ContactWire } from "./iso/IsoParts";

const handle = (href: string) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function Contact() {
  const core = PLATFORM_PROFILES.filter((p) => p.category === "core");
  const writing = PLATFORM_PROFILES.filter((p) => p.category === "writing");
  const hasResume = PROFILE.socials.resume && PROFILE.socials.resume !== "#";
  return (
    <section id="contact" aria-labelledby="contact-h" className="section-block">
      <div className="wrap contact">
        <div>
          <h2 id="contact-h">Have something that needs to keep working?</h2>
          <a className="contact-mail" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
          </a>
          <ContactWire trigger=".contact-mail" />
        </div>
        <div>
          <p className="contact-note">
            Open to remote part-time software engineering roles, internships and freelance or contract builds alongside my
            B.Tech CSE at VIT Vellore. I reply within a day.
          </p>
          <ul className="contact-links">
            {core.map((p) => (
              <li key={p.label}>
                <a href={p.href} target="_blank" rel="me noopener noreferrer">
                  <span>{p.label}</span>
                  <span className="meta">{handle(p.href)}</span>
                </a>
              </li>
            ))}
            {hasResume ? (
              <li>
                <a href={PROFILE.socials.resume} target="_blank" rel="noopener noreferrer">
                  <span>Résumé</span>
                  <span className="meta">PDF</span>
                </a>
              </li>
            ) : null}
          </ul>
          <p className="contact-writing">
            I also write and keep profiles on{" "}
            {writing.map((p, i) => (
              <span key={p.label}>
                <a href={p.href} target="_blank" rel="me noopener noreferrer">
                  {p.label}
                </a>
                {i < writing.length - 2 ? ", " : i === writing.length - 2 ? " and " : "."}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
