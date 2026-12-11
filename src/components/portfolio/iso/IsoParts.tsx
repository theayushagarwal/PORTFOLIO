/**
 * Small isometric drawings for the sections below the hero, in the same language as the hero field:
 * boxes with a top and two side faces, drawn as static SVG (no script, in the HTML). Sections build
 * themselves when they scroll into view: see `useBuildOnView` and the `.iso-build` styles.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export const S = 30; // px per unit

const fx = (n: number) => n.toFixed(1);
export function isoPt(x: number, y: number, z: number): [number, number] {
  return [(x - y) * 0.866 * S, ((x + y) * 0.5 - z) * S];
}
const pts = (...p: [number, number, number][]) => p.map((q) => isoPt(...q).map(fx).join(",")).join(" ");

export function Box({ x, y, w, d, z, h, on }: { x: number; y: number; w: number; d: number; z: number; h: number; on?: boolean }) {
  const t = z + h;
  return (
    <g className={on ? "on" : undefined}>
      <polygon className="l" points={pts([x, y + d, t], [x + w, y + d, t], [x + w, y + d, z], [x, y + d, z])} />
      <polygon className="r" points={pts([x + w, y, t], [x + w, y + d, t], [x + w, y + d, z], [x + w, y, z])} />
      <polygon className="t" points={pts([x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t])} />
    </g>
  );
}

/** A patch of low floor plates. */
export function Plates({ x0, y0, n, m }: { x0: number; y0: number; n: number; m: number }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) out.push(<Box key={`${i}-${j}`} x={x0 + i + 0.08} y={y0 + j + 0.08} w={0.84} d={0.84} z={0} h={0.12} />);
  return <g className="plate">{out}</g>;
}

/** CSS custom properties for a staggered piece of a build. */
export const vars = (v: Record<string, string | number>) => v as CSSProperties;

/**
 * Adds `is-in` to the element the first time it is properly in view, which starts its CSS build.
 * Without script, or with reduced motion, the styles show everything already built.
 */
export function useBuildOnView<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const build = () => {
      el.classList.add("is-in");
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        // Also build if a fast scroll carried it past without an "in view" report.
        if (e.isIntersecting || e.boundingClientRect.top < 0) build();
      },
      { threshold },
    );
    // Backup for very fast scrolling on a busy page: the observer only reports when visibility
    // changes between its checks, so a drawing jumped over in one go would never build.
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (el.getBoundingClientRect().top < window.innerHeight) build();
      });
    };
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [threshold]);
  return ref;
}

/** Asks the hero to open a system (Hero listens for this). */
export const PICK_SYSTEM = "pick-system";

/**
 * A system's layers: a tower rises out of the floor, then splits, with a name on each layer.
 * Pointing at a layer shows what it does; clicking keeps it selected. A separate link opens the
 * system in the 3D field at the top of the page.
 */
export function SystemBuild({ slug, name, layers, notes }: { slug: string; name: string; layers: string[]; notes: string[] }) {
  const ref = useBuildOnView<HTMLDivElement>(0.2);
  const [hover, setHover] = useState(-1);
  const [picked, setPicked] = useState(-1);
  const SL = 0.42;
  const GAP = 0.62;
  const shown = hover >= 0 ? hover : picked;
  const pick = (i: number) => setPicked((cur) => (cur === i ? -1 : i));
  const open = () => {
    window.dispatchEvent(new CustomEvent(PICK_SYSTEM, { detail: slug }));
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <div ref={ref} className="iso iso-build work-build" onPointerLeave={() => setHover(-1)}>
      <svg viewBox="-120 -170 430 300" aria-hidden="true">
        <Plates x0={0} y0={0} n={3} m={3} />
        <g className="b-rise">
          {layers.map((_, i) => (
            <g
              key={i}
              className="b-split"
              style={vars({ "--i": i, "--split": `${-i * GAP * S}px` })}
              onPointerEnter={() => setHover(i)}
              onClick={() => pick(i)}
            >
              <Box x={1} y={1} w={1} d={1} z={i * SL} h={SL} on={shown === -1 ? i === layers.length - 1 : i === shown} />
            </g>
          ))}
        </g>
        {layers.map((layer, i) => {
          const [ax, ay] = isoPt(2, 1.5, i * SL + SL / 2);
          const ly = ay - i * GAP * S;
          return (
            <g
              key={layer}
              className={i === shown ? "b-label is-hot" : "b-label"}
              style={vars({ "--i": i })}
              onPointerEnter={() => setHover(i)}
              onClick={() => pick(i)}
            >
              <rect className="hit" x={fx(ax)} y={fx(ly - 12)} width="190" height="24" />
              <path className="lead" d={`M${fx(ax)} ${fx(ly)}H${fx(ax + 64)}`} />
              <text x={fx(ax + 72)} y={fx(ly + 4)}>
                {String(i + 1).padStart(2, "0")} {layer}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="build-note" aria-hidden="true">
        {shown >= 0 ? notes[shown] : "Point at or click a layer to see what it does."}
      </p>
      <button type="button" className="text-link build-open" onClick={open}>
        Open {name} in the 3D field
      </button>
    </div>
  );
}

/** About: a staircase, one step per stretch of work, each with a label on a leader to the right. */
export function Staircase({ steps }: { steps: [string, string][] }) {
  const ref = useBuildOnView<HTMLDivElement>(0.2);
  const n = steps.length;
  const endX = isoPt((n - 1) * 1.25 + 1.1, -(n - 1) * 1.25, 0)[0] + 30;
  return (
    <div ref={ref} className="iso iso-build stairs" aria-hidden="true">
      <svg viewBox="-60 -200 640 300">
        {steps.map(([date, what], i) => {
          const x = i * 1.25;
          const y = -i * 1.25;
          const h = 0.8 + i * 1.15;
          const [lx, ly] = isoPt(x + 0.55, y + 0.55, h);
          const yy = ly - 6 - (n - 1 - i) * 6;
          return (
            <g key={date}>
              <g className="b-step" style={vars({ "--i": i })}>
                <Box x={x} y={y} w={1.1} d={1.1} z={0} h={h} on={i === n - 1} />
              </g>
              <g className="b-label" style={vars({ "--i": i })}>
                <path className="lead" d={`M${fx(lx)} ${fx(ly)}V${fx(yy)}H${fx(endX)}`} />
                <text x={fx(endX + 8)} y={fx(yy + 4)}>
                  <tspan className="dim">{date}</tspan>
                  <tspan className="big" dx="10">
                    {what}
                  </tspan>
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Stack: four slabs that separate as you reach them. Names run bottom to top. */
export function StackSlabs({ names }: { names: string[] }) {
  const ref = useBuildOnView<HTMLDivElement>(0.2);
  const SL = 0.5;
  const GAP = 0.9;
  const n = names.length;
  return (
    <div ref={ref} className="iso iso-build stack-slabs" aria-hidden="true">
      <svg viewBox="-110 -150 430 290">
        {names.map((name, i) => {
          const split = -i * GAP * S;
          const [ax, ay] = isoPt(3.2, 1.6, i * SL + SL / 2);
          return (
            <g key={name}>
              <g className="b-split" style={vars({ "--i": i, "--split": `${split}px` })}>
                <Box x={0} y={0} w={3.2} d={3.2} z={i * SL} h={SL} on={i === n - 1} />
              </g>
              <g className="b-label" style={vars({ "--i": i })}>
                <path className="lead" d={`M${fx(ax)} ${fx(ay + split)}H${fx(ax + 56)}`} />
                <text x={fx(ax + 64)} y={fx(ay + split + 4)}>
                  {String(n - i).padStart(2, "0")} {name}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Contact: one block with a line running in from the email; hovering the email sends a packet. */
export function ContactWire({ trigger }: { trigger: string }) {
  const line = useRef<SVGPathElement>(null);
  const pk = useRef<SVGRectElement>(null);
  useEffect(() => {
    const src = document.querySelector(trigger);
    if (!src || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const send = () => {
      const l = line.current;
      const p = pk.current;
      if (!l || !p) return;
      cancelAnimationFrame(raf);
      const L = l.getTotalLength();
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 900);
        const q = l.getPointAtLength(L * k);
        p.setAttribute("transform", `translate(${q.x} ${q.y})`);
        p.setAttribute("opacity", k < 1 ? "1" : "0");
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    src.addEventListener("pointerenter", send);
    src.addEventListener("focus", send);
    return () => {
      cancelAnimationFrame(raf);
      src.removeEventListener("pointerenter", send);
      src.removeEventListener("focus", send);
    };
  }, [trigger]);
  const [, wy] = isoPt(0.5, 1, 1);
  const [wx] = isoPt(0.5, 1, 1);
  return (
    <div className="iso contact-wire" aria-hidden="true">
      <svg viewBox="-150 -170 380 260">
        <path ref={line} className="dash" d={`M-130 -170V${fx(wy)}H${fx(wx)}`} />
        <Plates x0={0} y0={0} n={2} m={2} />
        <Box x={0.5} y={0.5} w={1} d={1} z={0.12} h={1.6} on />
        <rect ref={pk} width="8" height="8" x="-4" y="-4" className="packet" opacity="0" />
      </svg>
    </div>
  );
}
