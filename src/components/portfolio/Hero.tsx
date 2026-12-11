import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SystemsField } from "./field/SystemsField";
import { DEFAULT_SELECTED, LINKS, MODULES, N, allConnected, buildGrid, describeDown, stackSentence } from "./field/model";
import { playReroute, playSnap, playTick } from "@/lib/sound";
import { markOrigin } from "@/lib/view-transition";
import type { FieldScene } from "./field/scene";
import { PICK_SYSTEM } from "./iso/IsoParts";

const GRID = buildGrid(N);
const HINT = "Click a dashed link to cut it and watch traffic find another way. Links heal on their own.";
const HEAL_MS = 5000; // a broken link reconnects by itself after this long
const TOUR_START_MS = 8000; // quiet time before the tour starts
const TOUR_RESUME_MS = 20000; // quiet time after an interaction before it starts again
const TOUR_STEP_MS = 8000; // time on each system

export function Hero() {
  const [selected, setSelected] = useState(DEFAULT_SELECTED);
  const [focused, setFocused] = useState(false);
  const [explode, setExplode] = useState(false);
  const [down, setDown] = useState<ReadonlySet<number>>(() => new Set());
  const [status, setStatus] = useState(HINT);
  const [demo, setDemo] = useState(false);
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

  const lastInput = useRef(0);
  const heal = useRef(new Map<number, number>());
  const downRef = useRef(down);
  downRef.current = down;

  const linkName = (li: number) => `${MODULES[LINKS[li][0]].name} to ${MODULES[LINKS[li][1]].name}`;

  // Break a link; it reconnects by itself after HEAL_MS.
  const breakLink = useCallback((li: number, byTour: boolean) => {
    const next = new Set(downRef.current);
    next.add(li);
    if (!allConnected(next)) {
      setStatus(`Cutting ${linkName(li)} now would cut a system off completely, so it stays up.`);
      return false;
    }
    setDown(next);
    setDemo(byTour);
    setStatus(`${byTour ? "Simulated outage: " : ""}${describeDown(next, GRID)}`);
    if (!byTour) {
      playSnap();
      playReroute();
    }
    window.clearTimeout(heal.current.get(li));
    heal.current.set(
      li,
      window.setTimeout(() => {
        heal.current.delete(li);
        setDown((cur) => {
          const after = new Set(cur);
          after.delete(li);
          return after;
        });
        setStatus(`${linkName(li)} is back up.`);
        setDemo(false);
      }, HEAL_MS),
    );
    return true;
  }, []);

  useEffect(() => () => heal.current.forEach((t) => window.clearTimeout(t)), []);

  // Clicking a dashed link breaks it; clicking a broken one reconnects it straight away.
  const toggleLink = useCallback(
    (li: number) => {
      lastInput.current = Date.now();
      if (downRef.current.has(li)) {
        window.clearTimeout(heal.current.get(li));
        heal.current.delete(li);
        const next = new Set(downRef.current);
        next.delete(li);
        setDown(next);
        setStatus(`${linkName(li)} is back up.`);
        playReroute();
        return;
      }
      breakLink(li, false);
    },
    [breakLink],
  );

  /*
   * Slow tour for visitors who just watch: every few seconds the next system opens its layers,
   * and every third step a link breaks and heals. Any hover, click or key press pauses it; it
   * picks up again after a quiet spell. Only while the hero is on screen, never with reduced motion.
   */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = section.current;
    if (!el) return;
    let visible = false;
    let step = 0;
    const started = Date.now();
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
    });
    io.observe(el);
    const timer = window.setInterval(() => {
      const quiet = lastInput.current ? Date.now() - lastInput.current >= TOUR_RESUME_MS : Date.now() - started >= TOUR_START_MS;
      if (!visible || document.hidden || !quiet) return;
      step += 1;
      setSelected((cur) => (cur + 1) % MODULES.length);
      setFocused(true);
      setExplode(true);
      if (step % 3 === 0) {
        const ok = LINKS.map((_, i) => i).filter((i) => !downRef.current.has(i) && allConnected(new Set([...downRef.current, i])));
        if (ok.length) breakLink(ok[step % ok.length], true);
      }
    }, TOUR_STEP_MS);
    const mark = () => {
      lastInput.current = Date.now();
    };
    const stage = el.querySelector(".hero-stage") ?? el;
    stage.addEventListener("pointermove", mark, { passive: true });
    el.addEventListener("pointerdown", mark);
    el.addEventListener("keydown", mark);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      stage.removeEventListener("pointermove", mark);
      el.removeEventListener("pointerdown", mark);
      el.removeEventListener("keydown", mark);
    };
  }, [breakLink]);

  // A tower in the Work list asks for its system: open it here, and pause the tour.
  useEffect(() => {
    const onPick = (e: Event) => {
      const i = MODULES.findIndex((m) => m.slug === (e as CustomEvent<string>).detail);
      if (i < 0) return;
      lastInput.current = Date.now();
      setSelected(i);
      setFocused(true);
      setExplode(true);
    };
    window.addEventListener(PICK_SYSTEM, onPick);
    return () => window.removeEventListener(PICK_SYSTEM, onPick);
  }, []);

  // Picking a system opens its layers; picking the open one again closes them.
  const pick = useCallback(
    (i: number) => {
      lastInput.current = Date.now();
      playTick();
      if (i === selected && explode) {
        setExplode(false);
        setFocused(false);
        return;
      }
      setSelected(i);
      setFocused(true);
      setExplode(true);
    },
    [selected, explode],
  );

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
          <p id="sel-title" className="hero-panel-title">{m.name}</p>
          <p>{m.line}</p>
          <p className="meta">{stackSentence(m.stack)}</p>
          <Link to={`/projects/${m.slug}` as never} className="text-link" preload="intent" onClick={openFromBlock}>
            Read the {m.name} case study
          </Link>
        </section>
      </div>

      <div className="hero-stage">
        <div
          className="hero-field"
          role="img"
          aria-label="Map of six shipped systems connected by data links. Use the buttons below to pick a system and see its layers."
        >
          <SystemsField
            {...field}
            sceneRef={sceneRef}
            onModule={pick}
            onLink={toggleLink}
            onGround={() => {
              lastInput.current = Date.now();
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
