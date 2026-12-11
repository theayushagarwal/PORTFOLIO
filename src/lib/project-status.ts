import { PROJECTS, getProjectSlug } from "@/lib/site-data";

/** What the Work list shows as proof a project is real and still running. */
export type ProjectStatus = {
  stars?: number;
  pushedAt?: string; // ISO date of the last push to the repo
  siteUp?: boolean; // only for projects with a live site
};
export type StatusMap = Record<string, ProjectStatus>;

const TTL = 60 * 60 * 1000;
let cache: { at: number; data: StatusMap } | null = null;
let pending: Promise<StatusMap> | null = null;

async function withTimeout<T>(p: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T | undefined> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await p(ctl.signal);
  } catch {
    return undefined;
  } finally {
    clearTimeout(t);
  }
}

async function repoInfo(repoUrl: string) {
  const m = repoUrl.match(/github\.com\/([^/]+)\/([^/#?]+)/);
  if (!m) return undefined;
  return withTimeout(async (signal) => {
    const r = await fetch(`https://api.github.com/repos/${m[1]}/${m[2]}`, {
      signal,
      headers: { accept: "application/vnd.github+json", "user-agent": "portfolio-status" },
    });
    if (!r.ok) return undefined;
    const j = (await r.json()) as { stargazers_count?: number; pushed_at?: string };
    return { stars: j.stargazers_count, pushedAt: j.pushed_at };
  }, 4000);
}

async function siteUp(href: string) {
  const ok = await withTimeout(async (signal) => {
    const r = await fetch(href, { method: "GET", redirect: "follow", signal, headers: { "user-agent": "portfolio-status" } });
    return r.status < 500;
  }, 5000);
  return ok === true;
}

async function collect(): Promise<StatusMap> {
  const out: StatusMap = {};
  await Promise.all(
    PROJECTS.map(async (p) => {
      const slug = getProjectSlug(p.name);
      const [repo, up] = await Promise.all([
        p.repoUrl ? repoInfo(p.repoUrl) : undefined,
        p.href ? siteUp(p.href) : undefined,
      ]);
      out[slug] = { ...(repo ?? {}), ...(up === undefined ? {} : { siteUp: up }) };
    }),
  );
  return out;
}

/** Checked at most once an hour per server; concurrent callers share one check. */
export async function getStatuses(now = Date.now()): Promise<StatusMap> {
  if (cache && now - cache.at < TTL) return cache.data;
  pending ??= collect()
    .then((data) => {
      cache = { at: Date.now(), data };
      return data;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}
