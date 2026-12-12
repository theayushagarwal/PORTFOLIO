/**
 * Shared model for the isometric "systems field" in the hero.
 * Used by the static SVG (first paint, reduced motion, no WebGL) and the three.js scene,
 * so both always show the same modules, links and reroutes.
 */

/** One system (project): what it is and its layers. Every project has one, so it can appear in
 * the Work list, the /projects city and Break it. */
export type SystemInfo = {
  slug: string;
  name: string;
  kind: string;
  line: string;
  stack: string[];
  /** Position in the hero's 3D field, on the 13 x 13 desktop grid (phones scale it to 9 x 9).
   * Only the featured systems have one; leave it out and the project shows under "More projects". */
  x?: number;
  y?: number;
  /** Layers shown when the module is pulled apart, bottom to top. */
  layers: string[];
  /** One line per layer, same order: what that layer does. */
  notes: string[];
};

/** A featured system: it has a place in the hero's 3D field and a full row in Work. */
export type FieldModule = SystemInfo & { x: number; y: number };

export const SYSTEMS: SystemInfo[] = [
  {
    slug: "vurlo",
    name: "Vurlo",
    kind: "Commerce engine",
    line: "Full ecommerce SaaS with Razorpay payments and atomic Firestore stock locks.",
    stack: ["TypeScript", "Firestore", "Razorpay"],
    x: 2,
    y: 3,
    layers: ["Storefront routes", "Cart and checkout", "Firestore stock lock", "Razorpay verify", "Order email"],
    notes: [
      "File-based routes for the shop, product pages and admin panel.",
      "Cart synced live across tabs; checkout validates shipping and coupons.",
      "Stock is reserved in one transaction, so two buyers never get the last item.",
      "The server re-checks Razorpay's signature, so a faked payment gets nothing.",
      "Confirmation emails go out in the background without slowing checkout.",
    ],
  },
  {
    slug: "veltrix",
    name: "Veltrix",
    kind: "AI pipeline",
    line: "Autonomous multi-model agent pipeline with fallback chains and review gates.",
    stack: ["Python", "multi-model LLM"],
    x: 6,
    y: 1,
    layers: ["Cron trigger", "Gemini draft", "Two-model audit", "Duplicate check", "Review and publish"],
    notes: [
      "A GitHub Actions cron fires at set hours and picks the day's format.",
      "Gemini drafts the topic and caption from a weighted pool of voices.",
      "Groq and Cerebras must both approve before a post is trusted.",
      "An adaptive embedding check catches repeat topics without a fixed cutoff.",
      "A 30-minute human review window, then it publishes to Instagram and Threads.",
    ],
  },
  {
    slug: "vcentre",
    name: "Vcentre",
    kind: "AI pipeline",
    line: "Multi-model briefing pipeline that turns raw inputs into reviewed briefs.",
    stack: ["Python", "agents"],
    x: 10,
    y: 3,
    layers: ["Nightly scrape", "Outlier scoring", "10-provider LLM router", "Brief writer", "Feedback loop"],
    notes: [
      "One batched Apify call scrapes every handle, with a 12-hour cooldown.",
      "Rolling medians per format flag the posts that beat their own account.",
      "Each AI task goes to its preferred model across 10 providers, with fallbacks.",
      "Vision, caption and hook audits turn into one strategy brief.",
      "Health checks after every run catch empty scrapes and silent failures.",
    ],
  },
  {
    slug: "carrel",
    name: "Carrel",
    kind: "Collaboration",
    line: "Collaborative code workspace built on Yjs CRDTs, with roles and live presence.",
    stack: ["TypeScript", "Yjs", "WebSockets"],
    x: 2,
    y: 9,
    layers: ["Shared protocol", "Fastify and HMAC tickets", "Y.Doc and SQLite WAL", "Host state machine", "CodeMirror 6 editor"],
    notes: [
      "Shared schemas, binary frame constants and close codes for both ends.",
      "Single-use HMAC tickets guard the WebSocket upgrade, with rate limits.",
      "One Y.Doc per room, saved as binary snapshots to SQLite in WAL mode.",
      "A 5-second grace timer and atomic handover when the host drops.",
      "CodeMirror 6 with smooth remote carets and live presence.",
    ],
  },
  {
    slug: "aegisflow",
    name: "AegisFlow",
    kind: "Scheduler",
    line: "Bayesian HMM cluster scheduler with invariants, ablations and audit telemetry.",
    stack: ["Python", "HMM", "telemetry"],
    x: 6,
    y: 6,
    layers: ["Exact Bayesian HMM", "Analytical triage gate", "Cold-restart EV barrier", "Recovery probation ramp", "31 invariants and fallback"],
    notes: [
      "A 3-state hidden Markov model tracks each node from noisy signals.",
      "Drops tasks that can't finish in time instead of starving ones that can.",
      "Restarts only when it's worth the lost progress, so no churn.",
      "Recovering nodes get load slowly, so flaky ones can't cause a stampede.",
      "31 checked invariants and a fallback that kicks in under 0.1 ms.",
    ],
  },
  {
    slug: "chronosync",
    name: "Chronosync",
    kind: "Testing tool",
    line: "Playwright visual-regression studio with monitors, heatmaps and price charts.",
    stack: ["TypeScript", "Playwright"],
    x: 10,
    y: 9,
    layers: ["URL normalizer", "Playwright fetcher", "Four-layer differ", "Deduped alerts", "Diff Studio UI"],
    notes: [
      "Many watches of the same page collapse into one row and one queue.",
      "Fresh browser contexts that respect robots.txt and per-site pacing.",
      "Strips clocks and tokens, and needs two matching checks before alerting.",
      "Each alert is sent once, to Discord, Telegram, email or RSS.",
      "A swipe slider, pixel heatmap and text diff to see what changed.",
    ],
  },
];

/** The featured systems, in the hero's 3D field. LINKS and DEFAULT_SELECTED below index into this list. */
export const MODULES: FieldModule[] = SYSTEMS.filter((m): m is FieldModule => m.x !== undefined && m.y !== undefined);

export const systemOf = (slug: string) => SYSTEMS.find((m) => m.slug === slug);

/** Links between modules (indexes into MODULES). Every link sits on a cycle, so one can fail safely. */
export const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 4],
  [3, 4],
  [4, 5],
  [2, 5],
];

export const DEFAULT_SELECTED = 4;
/** Grid size. 13 x 13 everywhere: 169 instanced boxes are cheap even on phones. */
export const N = 13;
/** Heights are in cell units: 1 = the width of one cell. */
export const MODULE_HEIGHT = 1.45;
export const SELECTED_LIFT = 0.55;
/** Space between blocks, per side, in cell units. */
export const GAP = 0.14;
/** Pulled-apart layers: slab height and the space between slabs (bigger on narrow screens). */
export const SLAB = 0.25;
export const slabGap = (narrow: boolean) => (narrow ? 0.85 : 0.8);

/**
 * 2D isometric projection in cell units. x goes right-down, y goes left-down, h goes up.
 * The SVG uses it directly; the three.js camera is set up to match it exactly.
 */
export function iso(gx: number, gy: number, h: number): [number, number] {
  return [(gx - gy) * 0.866, (gx + gy) * 0.5 - h];
}

/** The framed area (in projected units) both views fit into their box, centred. */
export function frame(n = N) {
  const w = (n * 1.732) / 0.96;
  const h = (n + 3) / 0.96;
  const cy = n / 2 - 1.6;
  return { x: -w / 2, y: cy - h / 2, w, h, cx: 0, cy };
}

export type Cell = { x: number; y: number; mod: number; link: number; base: number };
export type Grid = {
  n: number;
  pos: { x: number; y: number }[];
  cells: Cell[];
  /** Each link as an L-shaped path of cell centres: start, corner, end. */
  paths: [number, number][][];
};

export function buildGrid(n: number): Grid {
  const pos = MODULES.map((m) => ({ x: Math.round((m.x * (n - 1)) / 12), y: Math.round((m.y * (n - 1)) / 12) }));
  const linkOf = new Map<string, number>();
  const isMod = (x: number, y: number) => pos.some((p) => p.x === x && p.y === y);
  const paths = LINKS.map(([a, b], li) => {
    const A = pos[a];
    const B = pos[b];
    const sx = Math.sign(B.x - A.x);
    const sy = Math.sign(B.y - A.y);
    let x = A.x;
    let y = A.y;
    const mark = () => {
      const k = `${x},${y}`;
      if (!isMod(x, y) && !linkOf.has(k)) linkOf.set(k, li);
    };
    while (x !== B.x) {
      x += sx;
      mark();
    }
    while (y !== B.y) {
      y += sy;
      mark();
    }
    return [
      [A.x, A.y],
      [B.x, A.y],
      [B.x, B.y],
    ] as [number, number][];
  });
  const cells: Cell[] = [];
  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
      const mod = pos.findIndex((p) => p.x === x && p.y === y);
      const seed = Math.sin(x * 12.9 + y * 78.2) * 43758.5;
      cells.push({
        x,
        y,
        mod,
        link: linkOf.get(`${x},${y}`) ?? -1,
        base: mod >= 0 ? MODULE_HEIGHT : linkOf.has(`${x},${y}`) ? 0 : 0.1 + (seed - Math.floor(seed)) * 0.15,
      });
    }
  }
  // Back to front, so painters-order drawing (the SVG) overlaps correctly.
  cells.sort((p, q) => p.x + p.y - (q.x + q.y));
  return { n, pos, cells, paths };
}

export type Hop = { link: number; from: number; to: number };

/** Shortest path from one module to another over links that are still up. */
export function route(from: number, to: number, down: ReadonlySet<number>): Hop[] | null {
  const prev = new Map<number, Hop | null>([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const node = queue.shift()!;
    if (node === to) break;
    LINKS.forEach(([a, b], li) => {
      if (down.has(li)) return;
      const next = a === node ? b : b === node ? a : -1;
      if (next >= 0 && !prev.has(next)) {
        prev.set(next, { link: li, from: node, to: next });
        queue.push(next);
      }
    });
  }
  if (!prev.has(to)) return null;
  const hops: Hop[] = [];
  let cur = to;
  while (prev.get(cur)) {
    const hop = prev.get(cur)!;
    hops.unshift(hop);
    cur = hop.from;
  }
  return hops;
}

/** Cell-centre polyline for a list of hops. */
export function polyline(grid: Grid, hops: Hop[]): [number, number][] {
  const pts: [number, number][] = [];
  for (const { link, from } of hops) {
    const p = grid.paths[link].slice();
    if (LINKS[link][0] !== from) p.reverse();
    for (const q of p) {
      const last = pts[pts.length - 1];
      if (!last || last[0] !== q[0] || last[1] !== q[1]) pts.push(q);
    }
  }
  return pts;
}

export function allConnected(down: ReadonlySet<number>): boolean {
  return MODULES.every((_, i) => route(0, i, down) !== null);
}

/** Every link carries traffic between its two ends; a downed link's traffic is rerouted. */
export type Flow = { link: number; rerouted: boolean; pts: [number, number][]; length: number; via: string[] };

export function flows(grid: Grid, down: ReadonlySet<number>): Flow[] {
  return LINKS.map(([a, b], li) => {
    const hops = route(a, b, down) ?? [];
    const pts = polyline(grid, hops);
    let length = 0;
    for (let i = 1; i < pts.length; i++) length += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
    return { link: li, rerouted: down.has(li), pts, length, via: hops.slice(0, -1).map((h) => MODULES[h.to].name) };
  });
}

export function describeDown(down: ReadonlySet<number>, grid: Grid): string {
  if (!down.size) return "";
  const fl = flows(grid, down);
  return [...down]
    .map((li) => {
      const [a, b] = LINKS[li];
      return `${MODULES[a].name} to ${MODULES[b].name} is down. Traffic now goes through ${fl[li].via.join(" and ")}.`;
    })
    .join(" ");
}

export function stackSentence(stack: string[]): string {
  if (stack.length === 1) return `Built with ${stack[0]}`;
  return `Built with ${stack.slice(0, -1).join(", ")} and ${stack[stack.length - 1]}`;
}
