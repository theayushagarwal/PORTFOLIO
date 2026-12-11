import { useEffect, useState } from "react";
import type { ProjectStatus, StatusMap } from "@/lib/project-status";

// One request for the whole list, made once the page is idle.
let load: Promise<StatusMap | null> | null = null;
function statuses() {
  load ??= fetch("/api/status")
    .then((r) => (r.ok ? (r.json() as Promise<StatusMap>) : null))
    .catch(() => null);
  return load;
}

function ago(iso: string) {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  if (!Number.isFinite(days)) return null;
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "a month ago" : `${months} months ago`;
  return "over a year ago";
}

/** Small proof line under a project: site up, last commit, stars. Shows nothing until it knows. */
export function WorkStatus({ slug }: { slug: string }) {
  const [s, setS] = useState<ProjectStatus | null>(null);
  useEffect(() => {
    let live = true;
    const go = () => statuses().then((all) => live && setS(all?.[slug] ?? null));
    const id = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(go, { timeout: 3000 }) : window.setTimeout(go, 1500);
    return () => {
      live = false;
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(id as number);
      else window.clearTimeout(id as number);
    };
  }, [slug]);
  if (!s) return <p className="work-status" aria-hidden="true" />;
  const items: { k: string; text: string }[] = [];
  if (s.siteUp !== undefined) items.push({ k: s.siteUp ? "up" : "down", text: s.siteUp ? "Site is up" : "Site not answering right now" });
  const when = s.pushedAt ? ago(s.pushedAt) : null;
  if (when) items.push({ k: "push", text: `Last commit ${when}` });
  if (s.stars) items.push({ k: "stars", text: `${s.stars} ${s.stars === 1 ? "star" : "stars"} on GitHub` });
  return (
    <ul className="work-status">
      {items.map((it) => (
        <li key={it.k} className={`is-${it.k}`}>
          {it.text}
        </li>
      ))}
    </ul>
  );
}
