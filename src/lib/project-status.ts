import { PROJECTS, getProjectSlug } from "@/lib/site-data";

/** What the Work list shows as proof a project is real and still running. */
export type ProjectStatus = {
  stars?: number;
  pushedAt?: string; // ISO date of the latest commit
  siteUp?: boolean; // only for projects with a live site
};
export type StatusMap = Record<string, ProjectStatus>;

const TTL = 60 * 60 * 1000; // a good result is kept an hour
const RETRY = 5 * 60 * 1000; // after a partial result, try again in five minutes
const UA = { "user-agent": "portfolio-status" };

let cache: { at: number; data: StatusMap; complete: boolean } | null = null;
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

const repoOf = (url: string) => url.match(/github\.com\/([^/]+)\/([^/#?]+)/)?.slice(1, 3) as [string, string] | undefined;

/** One API call for all of an owner's repos (GitHub allows 60 unsigned calls an hour per address). */
async function ownerRepos(owner: string) {
  return withTimeout(async (signal) => {
    const r = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100&sort=pushed`, {
      signal,
      headers: { accept: "application/vnd.github+json", ...UA },
    });
    if (!r.ok) return undefined;
    const list = (await r.json()) as { name: string; stargazers_count?: number; pushed_at?: string }[];
    return new Map(list.map((x) => [x.name.toLowerCase(), { stars: x.stargazers_count, pushedAt: x.pushed_at }]));
  }, 5000);
}

/** Fallback when the API refuses: the repo's public commit feed has the latest commit date. */
async function feedDate(owner: string, repo: string) {
  return withTimeout(async (signal) => {
    const r = await fetch(`https://github.com/${owner}/${repo}/commits.atom`, { signal, headers: UA });
    if (!r.ok) return undefined;
    const m = (await r.text()).match(/<updated>([^<]+)<\/updated>/);
    return m?.[1];
  }, 5000);
}

async function siteUp(href: string) {
  const ok = await withTimeout(async (signal) => {
    const r = await fetch(href, { redirect: "follow", signal, headers: UA });
    return r.status < 500;
  }, 5000);
  return ok === true;
}

async function collect(prev: StatusMap | undefined): Promise<{ data: StatusMap; complete: boolean }> {
  const owners = [...new Set(PROJECTS.map((p) => (p.repoUrl ? repoOf(p.repoUrl)?.[0] : undefined)).filter(Boolean))] as string[];
  const byOwner = new Map(await Promise.all(owners.map(async (o) => [o, await ownerRepos(o)] as const)));
  let complete = true;
  const out: StatusMap = {};
  await Promise.all(
    PROJECTS.map(async (p) => {
      const slug = getProjectSlug(p.name);
      const s: ProjectStatus = {};
      const repo = p.repoUrl ? repoOf(p.repoUrl) : undefined;
      if (repo) {
        const hit = byOwner.get(repo[0])?.get(repo[1].toLowerCase());
        if (hit) Object.assign(s, hit);
        else {
          const date = await feedDate(repo[0], repo[1]);
          if (date) s.pushedAt = date;
          if (!date) complete = false;
          // Keep the last known star count when only the feed answered.
          if (prev?.[slug]?.stars !== undefined) s.stars = prev[slug].stars;
        }
        // Never lose a date we already had.
        if (!s.pushedAt && prev?.[slug]?.pushedAt) s.pushedAt = prev[slug].pushedAt;
      }
      if (p.href) s.siteUp = await siteUp(p.href);
      out[slug] = s;
    }),
  );
  return { data: out, complete };
}

/** Checked at most once an hour per server (sooner after a partial result); callers share one check. */
export async function getStatuses(now = Date.now()): Promise<StatusMap> {
  if (cache && now - cache.at < (cache.complete ? TTL : RETRY)) return cache.data;
  pending ??= collect(cache?.data)
    .then(({ data, complete }) => {
      cache = { at: Date.now(), data, complete };
      return data;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}
