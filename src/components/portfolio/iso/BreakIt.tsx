import { useEffect, useRef, useState } from "react";
import { FAILURES } from "@/lib/project-failures";
import { playReroute, playSnap } from "@/lib/sound";
import { MODULES } from "../field/model";
import { Box, Plates, isoPt, vars } from "./IsoParts";

export type BreakPhase = "idle" | "fail" | "ok";

const fx = (n: number) => n.toFixed(1);
const SL = 0.42;
const GAP = 0.5;

/**
 * "Break it": a system's layers as a pulled-apart tower. Pressing the button knocks out the layer
 * its real failure hits (red), then shows how the system recovers (orange). Pressing it again steps
 * to the system's next failure. The text says both parts, so the story works without the drawing.
 */
export function BreakIt({
  slug,
  onPhase,
  compact = false,
}: {
  slug: string;
  onPhase?: (p: BreakPhase, layer: number) => void;
  compact?: boolean;
}) {
  const mod = MODULES.find((m) => m.slug === slug);
  const list = FAILURES[slug] ?? [];
  const [idx, setIdx] = useState(0);
  const failure = list[idx % Math.max(1, list.length)];
  const [phase, setPhase] = useState<BreakPhase>("idle");
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => {
    clear();
    setPhase("idle");
    setIdx(0);
    onPhase?.("idle", -1);
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!mod || !failure) return null;

  const set = (p: BreakPhase, layer: number) => {
    setPhase(p);
    onPhase?.(p, layer);
  };
  const run = () => {
    clear();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // First press: the first failure. After that, each press moves on to the next one.
    const next = phase === "idle" ? idx : (idx + 1) % list.length;
    const layer = list[next].layer;
    setIdx(next);
    set("fail", layer);
    playSnap();
    timers.current.push(
      window.setTimeout(
        () => {
          set("ok", layer);
          playReroute();
        },
        reduce ? 0 : 1500,
      ),
    );
  };

  const n = mod.layers.length;
  return (
    <div className={`break-it${compact ? " is-compact" : ""}`} data-phase={phase}>
      <div className="iso break-draw" aria-hidden="true">
        <svg viewBox="-70 -190 360 230">
          <Plates x0={-0.3} y0={-0.3} n={2} m={2} />
          {mod.layers.map((_, i) => (
            <g
              key={i}
              className={i === failure.layer && phase !== "idle" ? `b-hit is-${phase}` : undefined}
              style={vars({ "--i": i })}
            >
              <Box x={0} y={0} w={1.4} d={1.4} z={i * (SL + GAP)} h={SL} on={phase === "idle" && i === n - 1} />
            </g>
          ))}
          {mod.layers.map((layer, i) => {
            const [ax, ay] = isoPt(1.4, 0.7, i * (SL + GAP) + SL / 2);
            const hit = i === failure.layer;
            return (
              <g key={layer} className={hit ? "b-label is-target" : "b-label"}>
                <path className="lead" d={`M${fx(ax)} ${fx(ay)}H${fx(ax + 34)}`} />
                <text x={fx(ax + 40)} y={fx(ay + 4)}>
                  {String(i + 1).padStart(2, "0")} {layer}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="break-story" aria-live="polite">
        {phase === "idle" ? (
          <p>
            <span className="meta">Layer at risk: {mod.layers[failure.layer]}</span>
            Press the button to see a real failure {mod.name} handles.
          </p>
        ) : (
          <>
            <p>
              <span className="meta">
                What breaks{list.length > 1 ? ` (failure ${idx + 1} of ${list.length})` : ""}
              </span>
              <span className="is-bad">{failure.breaks}</span>
            </p>
            {phase === "ok" ? (
              <p>
                <span className="meta">How it recovers</span>
                <span className="is-good">{failure.recovers}</span>
              </p>
            ) : null}
          </>
        )}
      </div>
      <button type="button" className="btn-primary break-btn" onClick={run}>
        {phase === "idle" ? `Break ${mod.name}` : list.length > 1 ? "Break it another way" : "Break it again"}
      </button>
    </div>
  );
}
