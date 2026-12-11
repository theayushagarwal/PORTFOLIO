import { useMemo } from "react";
import {
  GAP,
  LINKS,
  MODULES,
  SELECTED_LIFT,
  SLAB,
  buildGrid,
  flows,
  frame,
  iso,
  slabGap,
  N,
} from "./model";

const GRID = buildGrid(N);
const r = (v: number) => Math.round(v * 100) / 100;
const pt = (gx: number, gy: number, h: number) => {
  const [x, y] = iso(gx, gy, h);
  return `${r(x)} ${r(y)}`;
};

/** The three visible faces of a block from (x0,y0) to (x1,y1), bottom zb, top zt, as path segments. */
function faces(x0: number, x1: number, y0: number, y1: number, zb: number, zt: number) {
  return {
    left: `M${pt(x0, y1, zt)}L${pt(x1, y1, zt)}L${pt(x1, y1, zb)}L${pt(x0, y1, zb)}Z`,
    right: `M${pt(x1, y0, zt)}L${pt(x1, y1, zt)}L${pt(x1, y1, zb)}L${pt(x1, y0, zb)}Z`,
    top: `M${pt(x0, y0, zt)}L${pt(x1, y0, zt)}L${pt(x1, y1, zt)}L${pt(x0, y1, zt)}Z`,
  };
}

// The ground never changes in the static view, so it is built once as three paths.
const GROUND = (() => {
  let left = "";
  let right = "";
  let top = "";
  for (const c of GRID.cells) {
    if (c.mod >= 0 || c.link >= 0) continue;
    const f = faces(c.x + GAP, c.x + 1 - GAP, c.y + GAP, c.y + 1 - GAP, 0, c.base);
    left += f.left;
    right += f.right;
    top += f.top;
  }
  return { left, right, top };
})();

type Props = {
  selected: number;
  focused: boolean;
  explode: boolean;
  down: ReadonlySet<number>;
  narrow: boolean;
  onModule: (i: number) => void;
  onLink: (li: number) => void;
  onGround: () => void;
};

/**
 * Static drawing of the systems field. Rendered on the server so the hero is complete at first paint,
 * shown while three.js loads, and kept as the whole experience for reduced motion or no WebGL.
 * It still responds: picking, breaking links and layers all work, just without movement.
 */
/** Same crop as the 3D view on phones: zoom in on the centre of the frame. */
function crop(fr: { x: number; y: number; w: number; h: number }, z: number) {
  const w = fr.w / z;
  const h = fr.h / z;
  return `${r(fr.x + (fr.w - w) / 2)} ${r(fr.y + (fr.h - h) / 2)} ${r(w)} ${r(h)}`;
}

export function FieldSvg({ selected, focused, explode, down, narrow, onModule, onLink, onGround }: Props) {
  const fr = frame();
  const fl = useMemo(() => flows(GRID, down), [down]);
  const line = (pts: [number, number][], h: number) => pts.map(([x, y], i) => `${i ? "L" : "M"}${pt(x + 0.5, y + 0.5, h)}`).join("");

  return (
    <svg
      viewBox={narrow ? crop(fr, 1.22) : `${r(fr.x)} ${r(fr.y)} ${r(fr.w)} ${r(fr.h)}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className="field-svg"
      style={{ fontSize: narrow ? 0.9 : 0.42 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onGround();
      }}
    >
      <g className={focused ? "is-dim" : undefined}>
        {/* Routes: up links dashed, down links faint and sunk. Each has a wide invisible hit line. */}
        {GRID.paths.map((p, li) => {
          const isDown = down.has(li);
          const d = line(p, isDown ? -0.25 : 0);
          return (
            <g key={li} className="fs-link" onClick={() => onLink(li)}>
              <path d={d} className={isDown ? "fs-route is-down" : "fs-route"} />
              <path d={d} className="fs-hit" />
            </g>
          );
        })}
        {fl.map((f) =>
          f.rerouted && f.pts.length ? <path key={f.link} d={line(f.pts, 0)} className="fs-reroute" /> : null,
        )}
        <g className="fs-ground">
          <path d={GROUND.left} className="fs-s1" />
          <path d={GROUND.right} className="fs-s2" />
          <path d={GROUND.top} className="fs-top" />
        </g>
      </g>

      {MODULES.map((m, i) => {
        const p = GRID.pos[i];
        const x0 = p.x + GAP;
        const x1 = p.x + 1 - GAP;
        const y0 = p.y + GAP;
        const y1 = p.y + 1 - GAP;
        const on = i === selected;
        const h = GRID.cells.find((c) => c.mod === i)!.base + (on ? SELECTED_LIFT : 0);
        if (on && explode) {
          const gap = slabGap(narrow);
          return (
            <g key={m.slug} className="fs-mod is-on" onClick={() => onModule(i)}>
              {m.layers.map((label, j) => {
                const zb = j * (SLAB + gap);
                const f = faces(x0, x1, y0, y1, zb, zb + SLAB);
                const isTop = j === m.layers.length - 1;
                const [ax, ay] = iso(x1, p.y + 0.5, zb + SLAB / 2);
                const reach = narrow ? 0.86 : 1.1;
                const [bx, by] = iso(p.x + 1 + reach, p.y + 0.5 - reach, zb + SLAB / 2);
                return (
                  <g key={label} className={isTop ? "fs-slab is-top" : "fs-slab"}>
                    <path d={f.left} className="fs-s1" />
                    <path d={f.right} className="fs-s2" />
                    <path d={f.top} className="fs-top" />
                    <path d={`M${r(ax)} ${r(ay)}L${r(bx)} ${r(by)}l${narrow ? 0.7 : 0.3} 0`} className="fs-leader" />
                    <text x={r(bx + (narrow ? 0.9 : 0.42))} y={r(by + (narrow ? 0.3 : 0.14))} className="fs-layer">
                      {label}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        }
        const f = faces(x0, x1, y0, y1, 0, h);
        const [lx, ly] = iso(p.x + 0.5, p.y + 0.5, h);
        const showLabel = !narrow || on;
        return (
          <g key={m.slug} className={on ? "fs-mod is-on" : "fs-mod"} onClick={() => onModule(i)}>
            <path d={f.left} className="fs-s1" />
            <path d={f.right} className="fs-s2" />
            <path d={f.top} className="fs-top" />
            {showLabel ? (
              <>
                <path d={`M${r(lx)} ${r(ly - (narrow ? 0.4 : 0.2))}v${narrow ? -0.9 : -0.45}`} className="fs-leader" />
                <text x={r(lx)} y={r(ly - (narrow ? 1.7 : 0.85))} textAnchor="middle" className="fs-name">
                  {m.name}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export { GRID, LINKS };
