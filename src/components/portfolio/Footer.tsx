import { Link } from "@tanstack/react-router";
import { PORTFOLIO_ORIGIN, PROFILE, PROJECTS, getProjectSlug } from "@/lib/site-data";

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <p className="foot-name">{PROFILE.name}</p>
            <p className="meta">
              {PROFILE.role}, Vellore, India. {PORTFOLIO_ORIGIN.replace("https://", "")}
            </p>
            <Link to="/freelance" className="text-link">
              Freelance websites
            </Link>
          </div>
          <nav aria-label="Case studies">
            <ul className="foot-projects">
              {PROJECTS.map((p) => {
                const slug = getProjectSlug(p.name);
                return (
                  <li key={p.name}>
                    <Link to={`/projects/${slug}` as never}>{p.name}</Link>
                    <span className="meta">{p.coreStack || p.stack.slice(0, 3).join(", ")}</span>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
        <div className="foot-base meta">
          <span>{PROFILE.name}, 2026</span>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0 });
              document.getElementById("top")?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
            }}
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
