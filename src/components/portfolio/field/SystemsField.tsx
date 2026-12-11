import { useEffect, useRef, useState } from "react";
import { FieldSvg } from "./FieldSvg";
import type { FieldInput, FieldScene } from "./scene";

type Props = FieldInput & {
  onModule: (i: number) => void;
  onLink: (li: number) => void;
  onGround: () => void;
  /** Filled with the live 3D scene once it exists (null while the SVG is showing). */
  sceneRef?: { current: FieldScene | null };
};

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The hero scene. The SVG is the first paint and the fallback. three.js is fetched only once the
 * page is idle and the hero is on screen, and only if motion is welcome and WebGL works.
 */
export function SystemsField(props: Props) {
  const { selected, focused, explode, down } = props;
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const scene = useRef<FieldScene | null>(null);
  const handlers = useRef(props);
  handlers.current = props;
  const [live, setLive] = useState(false);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !canUseWebGL()) return;
    let cancelled = false;
    let idle = 0;
    const start = () => {
      import("./scene")
        .then(({ createScene }) => {
          if (cancelled || !host.current || !canvas.current || !labels.current) return;
          scene.current = createScene(host.current, canvas.current, labels.current, {
            onModule: (i) => handlers.current.onModule(i),
            onLink: (li) => handlers.current.onLink(li),
            onGround: () => handlers.current.onGround(),
            onReady: () => setLive(true),
          });
          const p = handlers.current;
          if (p.sceneRef) p.sceneRef.current = scene.current;
          scene.current.update({ selected: p.selected, focused: p.focused, explode: p.explode, down: p.down });
        })
        .catch(() => {
          /* keep the SVG */
        });
    };
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      idle = ric ? ric(start, { timeout: 1500 }) : window.setTimeout(start, 400);
    });
    if (host.current) io.observe(host.current);
    return () => {
      cancelled = true;
      io.disconnect();
      window.clearTimeout(idle);
      scene.current?.dispose();
      scene.current = null;
      if (handlers.current.sceneRef) handlers.current.sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.update({ selected, focused, explode, down });
  }, [selected, focused, explode, down]);

  return (
    <div ref={host} className={live ? "field is-live" : "field"}>
      <FieldSvg {...props} narrow={narrow} />
      <div className="field-vt" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon className="t" points="50,0 100,22 50,44 0,22" />
          <polygon className="l" points="0,22 50,44 50,100 0,78" />
          <polygon className="r" points="50,44 100,22 100,78 50,100" />
        </svg>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      <div ref={labels} className="field-labels" aria-hidden="true" />
    </div>
  );
}
