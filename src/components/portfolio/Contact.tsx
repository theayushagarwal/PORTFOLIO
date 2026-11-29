import { ArrowUpRight, FileText, Github, Linkedin, Mail, Twitter } from "lucide-react";
import { Reveal } from "./Reveal";
import { PROFILE } from "@/lib/site-data";

const SOCIAL_LINKS = [
  { icon: Mail, label: "Email", href: `mailto:${PROFILE.email}` },
  { icon: Github, label: "GitHub", href: PROFILE.socials.github },
  { icon: Linkedin, label: "LinkedIn", href: PROFILE.socials.linkedin },
  { icon: Twitter, label: "Twitter", href: PROFILE.socials.twitter },
  { icon: FileText, label: "Résumé", href: PROFILE.socials.resume },
];

const WRITING_LINKS = [
  { label: "DEV.to", href: "https://dev.to/theayush" },
  { label: "Hashnode", href: "https://theayush.hashnode.dev" },
  { label: "Peerlist", href: "https://peerlist.io/theayush" },
  { label: "Fueler", href: "https://fueler.io/theayush" },
  { label: "Substack", href: "https://theayushcodes.substack.com" },
  { label: "HackerNoon", href: "https://hackernoon.com/u/theayushcodes" },
];

export function Contact() {
  return (
    <section id="contact" className="relative py-24 sm:py-32 md:py-48 overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-12 md:gap-16 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7 min-w-0">
            <Reveal>
              <p className="eyebrow">Contact</p>
              <h2 className="mt-4 sm:mt-6 font-display text-3xl sm:text-5xl font-semibold tracking-tight md:text-7xl leading-[1.1]">
                Have something <br className="hidden sm:inline" />
                <span className="font-serif-accent font-normal italic text-muted-foreground">
                  worth building?
                </span>
              </h2>
            </Reveal>

            <Reveal delay={1}>
              <a
                href={`mailto:${PROFILE.email}`}
                className="link-underline mt-6 sm:mt-10 inline-flex max-w-full items-center gap-2 font-display text-base sm:text-2xl md:text-3xl text-foreground break-all"
              >
                <span>{PROFILE.email}</span>
                <ArrowUpRight className="h-4 w-4 sm:h-6 sm:w-6 shrink-0" />
              </a>
            </Reveal>
          </div>

          <div className="md:col-span-5">
            <Reveal delay={2}>
              <p className="text-sm text-muted-foreground">
                Open to remote part-time software engineering roles, internships, and high-velocity
                freelance/contract builds alongside my B.Tech CSE at VIT Vellore. Replies within 24h.
              </p>

              <ul className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border">
                {SOCIAL_LINKS.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      aria-label={s.label}
                      {...(s.label !== "Email"
                        ? { target: "_blank", rel: "me noopener noreferrer" }
                        : {})}
                      className="flex items-center justify-between bg-background px-5 py-4 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-secondary"
                    >
                      <span className="flex items-center gap-3">
                        <s.icon className="h-4 w-4" aria-hidden="true" />
                        {s.label}
                      </span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">
                  Writing &amp; Profiles:
                </span>
                {WRITING_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="rounded-md border border-border bg-background px-2.5 py-1 transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
