import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { PROJECTS, getProjectSlug } from "@/lib/site-data";
import { PROJECT_DATES, formatDate } from "@/lib/project-dates";
import { markOrigin } from "@/lib/view-transition";
import { MODULES } from "../field/model";
import { Box, Plates, isoPt } from "../iso/IsoParts";
import { BreakIt, type BreakPhase } from "../iso/BreakIt";

/**
 * /projects: every system on one isometric floor, built up in the order it shipped.
 * The timeline (or Play) raises each building in its month; a technology lights up a route
 * through every project that uses it; a building opens a panel where you can break it.
 * The whole city is in the server HTML, already built, and a plain list below repeats it.
 */

const fx = (n: number) => n.toFixed(1);
const SL = 0.42;
const SG = 0.06;
const STEP = 3.4;

/** Technologies worth lighting up: matched against each project's own stack list. */
const TECH: { label: string; test: (stack: string[], slug: string) => boolean }[] = [
  { label: "Shared code", test: (_, slug) => slug === "veltrix" || slug === "vcentre" },
  { label: "Python", test: (s) => s.includes("Python") },
  { label: "TypeScript", test: (s) => s.includes("TypeScript") },
  { label: "Playwright", test: (s) => s.includes("Playwright") },
  { label: "SQLite", test: (s) => s.some((t) => /sqlite/i.test(t)) },
  { label: "Groq", test: (s) => s.some((t) => /^Groq/.test(t)) },
  { label: "GitHub Actions", test: (s) => s.includes("GitHub Actions") },
  { label: "Gemini", test: (s) => s.some((t) => /Gemini/.test(t)) },
  { label: "Supabase", test: (s) => s.includes("Supabase") },
  { label: "FastAPI", test: (s) => s.includes("FastAPI") },
];

const monthKey = (iso: string) => iso.slice(0, 7);
const monthLabel = (key: string) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

function useCity() {
  return useMemo(() => {
    const items = PROJECTS.map((p) => {
      const slug = getProjectSlug(p.name);
      const mod = MODULES.find((m) => m.slug === slug);
      return {
        slug,
        name: p.name,
        kind: mod?.kind ?? p.role,
        line: mod?.line ?? p.tagline,
        layers: mod?.layers ?? [],
        stack: p.stack,
        published: PROJECT_DATES[slug]?.published ?? "2026-01-01",
      };
    }).sort((a, b) => a.published.localeCompare(b.published));

    // Every month from the first project to the last, so the timeline shows the gaps too.
    const months: string[] = [];
    const [y0, m0] = monthKey(items[0].published).split("-").map(Number);
    const last = monthKey(items[items.length - 1].published);
    for (let y = y0, m = m0; ; m++) {
      if (m > 12) {
        m = 1;
        y++;
      }
      const k = `${y}-${String(m).padStart(2, "0")}`;
      months.push(k);
      if (k === last || months.length > 120) break;
    }

    const cols = items.length <= 6 ? 3 : 4;
    const rows = Math.ceil(items.length / cols);
    const placed = items.map((it, k) => ({
      ...it,
      month: months.indexOf(monthKey(it.published)),
      x: (k % cols) * STEP,
      y: Math.floor(k / cols) * STEP,
      h: it.layers.length * (SL + SG),
    }));

    const fw = Math.ceil((cols - 1) * STEP) + 3;
    const fd = Math.ceil((rows - 1) * STEP) + 3;
    const corners = [isoPt(-1, -1, 0), isoPt(fw - 1, -1, 0), isoPt(-1, fd - 1, 0), isoPt(fw - 1, fd - 1, 0)];
    const tops = placed.map((p) => isoPt(p.x + 1, p.y + 1, p.h + 1.2));
    const xs = [...corners, ...tops].map((c) => c[0]);
    const ys = [...corners, ...tops].map((c) => c[1]);
    const box = [Math.min(...xs) - 20, Math.min(...ys) - 10, Math.max(...xs) - Math.min(...xs) + 40, Math.max(...ys) - Math.min(...ys) + 24];

    const tech = TECH.map((t) => ({ label: t.label, slugs: placed.filter((p) => t.test(p.stack, p.slug)).map((p) => p.slug) })).filter(
      (t) => t.slugs.length >= 2,
    );
    return { placed, months, fw, fd, box, tech };
  }, []);
}

export function ProjectCity() {
  const { placed, months, fw, fd, box, tech } = useCity();
  const lastMonth = months.length - 1;
  const [month, setMonth] = useState(lastMonth);
  const [techSel, setTechSel] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [phase, setPhase] = useState<BreakPhase>("idle");
  const [hit, setHit] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  const play = () => {
    window.clearInterval(timer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMonth(lastMonth);
      return;
    }
    let m = 0;
    setMonth(0);
    timer.current = window.setInterval(() => {
      m++;
      setMonth(m);
      if (m >= lastMonth) window.clearInterval(timer.current);
    }, 650);
  };

  // Build the city once, the first time it comes into view.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lit = techSel ? (tech.find((t) => t.label === techSel)?.slugs ?? []) : null;
  const route = lit
    ? placed
        .filter((p) => lit.includes(p.slug) && p.month <= month)
        .map((p, i) => {
          const [x, y] = isoPt(p.x + 1, p.y + 1, 0.12);
          return `${i ? "L" : "M"}${fx(x)} ${fx(y)}`;
        })
        .join("")
    : "";

  const picked = placed.find((p) => p.slug === sel) ?? null;
  const pick = (slug: string) => {
    setSel((cur) => (cur === slug ? cur : slug));
  };

  // "Read the case study": an orange block over the building grows into the case study screenshot.
  const openFrom = (slug: string) => {
    const host = wrap.current;
    const g = host?.querySelector<SVGGElement>(`.city-bld[data-slug="${slug}"]`);
    const el = ghost.current;
    if (!host || !g || !el) return;
    const hb = host.getBoundingClientRect();
    const b = g.getBoundingClientRect();
    Object.assign(el.style, { left: `${b.left - hb.left}px`, top: `${b.top - hb.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    el.classList.add("is-on");
    markOrigin(el);
  };

  // Back to front, so nearer buildings cover the ones behind them.
  const drawOrder = [...placed].sort((a, b) => a.x + a.y - (b.x + b.y));

  return (
    <div className="city">
      <div className="city-controls">
        <button type="button" className="btn-chip" onClick={play}>
          Play
        </button>
        <input
          type="range"
          min={0}
          max={lastMonth}
          step={1}
          value={month}
          onChange={(e) => {
            window.clearInterval(timer.current);
            setMonth(Number(e.target.value));
          }}
          aria-label="Timeline: show projects shipped up to this month"
          aria-valuetext={monthLabel(months[month])}
        />
        <span className="city-date" aria-hidden="true">
          {monthLabel(months[month])}
        </span>
      </div>
      <div className="city-tech" role="group" aria-label="Light up a technology">
        {tech.map((t) => (
          <button
            key={t.label}
            type="button"
            className="btn-chip"
            aria-pressed={techSel === t.label}
            onClick={() => setTechSel((cur) => (cur === t.label ? null : t.label))}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="city-grid">
        <div ref={wrap} className="city-stage iso">
          <svg viewBox={box.map(fx).join(" ")} style={{ maxWidth: `${Math.round(box[2] * 1.3)}px` }} role="group" aria-label="Isometric city of every project, oldest at the back. The same projects are listed below.">
            <Plates x0={-1} y0={-1} n={fw} m={fd} />
            {route ? <path className="city-route" d={route} /> : null}
            {drawOrder.map((p) => {
              const up = p.month <= month;
              const dim = lit && !lit.includes(p.slug) && p.slug !== sel;
              const n = p.layers.length;
              const hitLayer = p.slug === sel && phase !== "idle" ? hit : -1;
              return (
                <g
                  key={p.slug}
                  className={`city-bld${up ? " is-up" : ""}${dim ? " is-dim" : ""}${p.slug === sel && phase === "idle" ? " is-sel" : ""}`}
                  data-slug={p.slug}
                  role="button"
                  tabIndex={up ? 0 : -1}
                  aria-label={`${p.name}, shipped ${formatDate(p.published)}`}
                  aria-pressed={p.slug === sel}
                  onClick={() => pick(p.slug)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pick(p.slug);
                    }
                  }}
                >
                  {p.layers.map((_, i) => {
                    const inset = i === n - 1 ? 0.12 : 0;
                    return (
                      <g
                        key={i}
                        className={`city-layer${i === n - 1 ? " is-top" : ""}${i === hitLayer ? ` is-${phase}` : ""}`}
                        style={{ ["--i" as string]: i }}
                      >
                        <Box x={p.x + 0.35 + inset} y={p.y + 0.35 + inset} w={1.3 - 2 * inset} d={1.3 - 2 * inset} z={i * (SL + SG)} h={SL} />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {placed.map((p) => {
              const [x, y] = isoPt(p.x + 1, p.y + 1, p.h + 0.15);
              const up = p.month <= month;
              const dim = lit && !lit.includes(p.slug) && p.slug !== sel;
              return (
                <g key={p.slug} className={`city-label${up ? " is-up" : ""}${dim ? " is-dim" : ""}`} aria-hidden="true">
                  <path className="lead" d={`M${fx(x)} ${fx(y)}V${fx(y - 16)}`} />
                  <text x={fx(x)} y={fx(y - 22)} textAnchor="middle">
                    {p.name}
                  </text>
                </g>
              );
            })}
          </svg>
          <div ref={ghost} className="city-vt" aria-hidden="true" />
        </div>

        <aside className="city-panel" aria-live="polite">
          {picked ? (
            <>
              <p className="meta">
                {picked.kind}, shipped {formatDate(picked.published)}
              </p>
              <h2>{picked.name}</h2>
              <p className="city-line">{picked.line}</p>
              <BreakIt
                slug={picked.slug}
                onPhase={(ph, layer) => {
                  setPhase(ph);
                  setHit(layer);
                }}
                compact
              />
              <Link to={`/projects/${picked.slug}` as never} className="text-link city-open" onClick={() => openFrom(picked.slug)}>
                Read the {picked.name} case study
              </Link>
            </>
          ) : (
            <>
              <p className="meta">Nothing picked yet</p>
              <h2>Pick a building</h2>
              <p className="city-line">Click any building to see what it is. Then break it, and watch how it recovers.</p>
            </>
          )}
        </aside>
      </div>

      <h2 className="city-list-h">Every project</h2>
      <ol className="city-list">
        {[...placed].reverse().map((p) => (
          <li key={p.slug}>
            <Link to={`/projects/${p.slug}` as never}>{p.name}</Link>
            <span className="meta">
              {p.kind}, {formatDate(p.published)}
            </span>
            <p>{p.line}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
