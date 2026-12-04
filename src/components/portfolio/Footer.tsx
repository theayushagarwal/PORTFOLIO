import { ArrowUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  getProjectSlug,
  PLATFORM_PROFILES,
  PORTFOLIO_ORIGIN,
  PROFILE,
  PROJECTS,
} from "@/lib/site-data";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background/30 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6 py-10 font-mono text-xs text-subtle">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1.5">
            <p className="text-foreground font-semibold">{PROFILE.name}</p>
            <p>© 2026 · Crafted in Vellore, India · {PORTFOLIO_ORIGIN}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-primary transition-colors break-all"
            >
              {PROFILE.email}
            </a>
            <p className="hidden md:block text-[10px] text-subtle/80">
              Built with TanStack Start · Motion
            </p>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground border border-border/80 rounded-full px-3 py-1 bg-surface/30 hover:bg-surface/50"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid gap-8 border-t border-border/60 pt-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <p className="text-[10px] uppercase tracking-widest text-foreground/80">
              Shipped Apps &amp; Systems
            </p>
            <ul className="space-y-2.5">
              {PROJECTS.map((project) => {
                const slug = getProjectSlug(project.name);
                const caseStudyUrl = `${PORTFOLIO_ORIGIN}/projects/${slug}`;
                const externalUrl = project.href || project.repoUrl;
                return (
                  <li key={project.name} className="flex flex-col gap-0.5 leading-relaxed">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <Link
                        to={`/projects/${slug}` as never}
                        className="text-foreground/90 font-medium hover:text-primary transition-colors"
                      >
                        {project.name}
                      </Link>
                      <span className="text-[10px] text-subtle/80">
                        · {project.coreStack || project.stack.slice(0, 3).join(" / ")}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] break-all">
                      <Link
                        to={`/projects/${slug}` as never}
                        className="hover:text-primary transition-colors"
                      >
                        {caseStudyUrl}
                      </Link>
                      {externalUrl ? (
                        <a
                          href={externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors"
                        >
                          {externalUrl}
                        </a>
                      ) : null}
                      {project.href && project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors"
                        >
                          {project.repoUrl}
                        </a>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="md:col-span-7 space-y-3">
            <p className="text-[10px] uppercase tracking-widest text-foreground/80">
              Verified Profiles &amp; Platforms
            </p>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {PLATFORM_PROFILES.map((item) => (
                <li key={item.label} className="min-w-0">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="group flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-2 text-[11px] hover:text-primary transition-colors"
                  >
                    <span className="uppercase tracking-wider text-foreground/85 group-hover:text-primary shrink-0">
                      {item.label}
                    </span>
                    <span className="truncate text-[10px] text-subtle group-hover:text-primary/90">
                      {item.href}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
