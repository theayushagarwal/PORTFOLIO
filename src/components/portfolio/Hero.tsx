import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SystemsField } from "./field/SystemsField";
import { DEFAULT_SELECTED, LINKS, MODULES, N, allConnected, buildGrid, describeDown, stackSentence } from "./field/model";
import { playReroute, playSnap, playTick } from "@/lib/sound";
import { markOrigin } from "@/lib/view-transition";
import type { FieldScene } from "./field/scene";

const GRID = buildGrid(N);
const HINT = "Click a dashed link, or use Break a link, to cut a connection and watch traffic find another way.";

export function Hero() {
  const [selected, setSelected] = useState(DEFAULT_SELECTED);
  const [focused, setFocused] = useState(false);
  const [explode, setExplode] = useState(false);
  const [down, setDown] = useState<ReadonlySet<number>>(() => new Set());
  const [status, setStatus] = useState(HINT);
  const [demo, setDemo] = useState(false);
  const touched = useRef(false);
  const section = useRef<HTMLElement>(null);
  const sceneRef = useRef<FieldScene | null>(null);

  // "Read the case study": the selected block is where the page transition starts.
  const openFromBlock = () => {
    const field = section.current?.querySelector<HTMLElement>(".field");
    const ghost = field?.querySelector<HTMLElement>(".field-vt");
    if (!field || !ghost) return;
    let r: { x: number; y: number; w: number; h: number } | null = sceneRef.current?.blockRect(selected) ?? null;
    if (!r) {
      const el = field.querySelector(".field-svg .fs-mod.is-on");
      const fb = field.getBoundingClientRect();
      const b = el?.getBoundingClientRect();
      if (b) r = { x: b.left - fb.left, y: b.top - fb.top, w: b.width, h: b.height };
    }
    if (!r) return;
    Object.assign(ghost.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    ghost.classList.add("is-on");
    markOrigin(ghost);
  };

  // Any real interaction ends the self-running demo for good.
  const touch = useCallback(() => {
    touched.current = true;
    setDemo(false);
  }, []);

  /*
   * Self-running demo for visitors who never click: after a quiet spell, one link goes down,
   * traffic reroutes, and a few seconds later it comes back. Silent, a few rounds at most, only
   * while the hero is on screen, and never when the visitor prefers reduced motion.
   */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = section.current;
    if (!el) return;
    let visible = false;
    let timer = 0;
    let rounds = 0;
    const IDLE_MS = 7000;
    const DOWN_MS = 4500;

    const schedule = (fn: () => void, ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (touched.current) return;
        if (!visible || document.hidden) {
          schedule(fn, 1500); // wait until the hero is back in view
          return;
        }
        fn();
      }, ms);
    };
    const breakOne = () => {
      const ok = LINKS.map((_, i) => i).filter((i) => allConnected(new Set([i])));
      const li = ok[(rounds * 3 + 1) % ok.length];
      const next = new Set([li]);
      setDemo(true);
      setDown(next);
      setStatus(`Simulated outage: ${describeDown(next, GRID)}`);
      schedule(restoreAll, DOWN_MS);
    };
    const restoreAll = () => {
      rounds += 1;
      setDown(new Set());
      setStatus("Link restored. Click a dashed link to break one yourself.");
      setDemo(false);
      if (rounds < 3) schedule(breakOne, IDLE_MS + 3000);
    };

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
    });
    io.observe(el);
    schedule(breakOne, IDLE_MS);
    const stop = () => touch();
    el.addEventListener("pointerdown", stop);
    el.addEventListener("keydown", stop);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("keydown", stop);
    };
  }, [touch]);

  // Picking a system opens its layers straight away; "Hide layers" or the ground closes them.
  const pick = useCallback((i: number) => {
    setSelected(i);
    setFocused(true);
    setExplode(true);
    playTick();
  }, []);

  const toggleLink = useCallback(
    (li: number) => {
      const next = new Set(down);
      if (next.has(li)) {
        next.delete(li);
        setDown(next);
        setStatus(next.size ? describeDown(next, GRID) : "All links are back up.");
        playReroute();
        return;
      }
      next.add(li);
      if (!allConnected(next)) {
        const [a, b] = LINKS[li];
        setStatus(`Cutting ${MODULES[a].name} to ${MODULES[b].name} now would cut a system off completely, so it stays up.`);
        return;
      }
      setDown(next);
      setStatus(describeDown(next, GRID));
      playSnap();
      playReroute();
    },
    [down],
  );

  const breakRandom = () => {
    const ok = LINKS.map((_, i) => i).filter((i) => !down.has(i) && allConnected(new Set([...down, i])));
    if (!ok.length) {
      setStatus("Every remaining link is the last way to reach some system, so none can go down safely.");
      return;
    }
    toggleLink(ok[Math.floor(Math.random() * ok.length)]);
  };

  const restore = () => {
    setDown(new Set());
    setStatus("All links are back up.");
    playReroute();
  };

  const m = MODULES[selected];
  const field = useMemo(
    () => ({ selected, focused, explode, down }),
    [selected, focused, explode, down],
  );

  return (
    <section ref={section} id="top" aria-labelledby="hero-title" className="hero wrap">
      <div className="hero-copy">
        <h1 id="hero-title">I build systems that keep working when things break.</h1>
        <p className="hero-lede">
          I&rsquo;m Ayush Agarwal, a 17-year-old systems and agent engineer studying B.Tech CSE at VIT Vellore (class of
          2030). I&rsquo;ve shipped a commerce engine, AI pipelines and a collaborative code editor, and planned for how each
          one fails.
        </p>
        <div className="hero-ctas">
          <Link className="btn-primary" to="/" hash="work">
            See the six systems
          </Link>
          <Link className="btn-ghost" to="/" hash="contact">
            Email me
          </Link>
        </div>
        <section className="hero-panel" aria-live="polite" aria-labelledby="sel-title">
          <span className="meta">{m.kind}</span>
          <h2 id="sel-title">{m.name}</h2>
          <p>{m.line}</p>
          <p className="meta">{stackSentence(m.stack)}</p>
          <Link to={`/projects/${m.slug}` as never} className="text-link" preload="intent" onClick={openFromBlock}>
            Read the {m.name} case study
          </Link>
        </section>
      </div>

      <div className="hero-stage">
        <div className="hero-tools">
          <button type="button" className="btn-chip" onClick={breakRandom}>
            Break a link
          </button>
          {down.size ? (
            <button type="button" className="btn-chip" onClick={restore}>
              Restore links
            </button>
          ) : null}
          <button
            type="button"
            className="btn-chip"
            aria-pressed={explode}
            onClick={() => {
              setExplode(!explode);
              setFocused(true);
              playTick();
            }}
          >
            {explode ? "Hide layers" : "Show layers"}
          </button>
        </div>
        <div
          className="hero-field"
          role="img"
          aria-label="Map of six shipped systems connected by data links. Use the buttons to pick a system, break a link or show its layers."
        >
          <SystemsField
            {...field}
            sceneRef={sceneRef}
            onModule={pick}
            onLink={toggleLink}
            onGround={() => {
              setFocused(false);
              setExplode(false);
            }}
          />
        </div>
        <p className={demo ? "hero-status is-demo" : "hero-status"} aria-live={demo ? "off" : "polite"}>
          {status}
        </p>
        <div className="hero-foot">
          <p className="hero-cap">Six systems I&rsquo;ve shipped. Pick one to see what it does.</p>
          <div className="hero-chips" role="group" aria-label="Pick a system">
            {MODULES.map((mod, i) => (
              <button
                key={mod.slug}
                type="button"
                className="btn-chip btn-signal"
                aria-pressed={i === selected}
                onClick={() => pick(i)}
              >
                {mod.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
