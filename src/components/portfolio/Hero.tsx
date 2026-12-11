import { Link } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { SystemsField } from "./field/SystemsField";
import { DEFAULT_SELECTED, LINKS, MODULES, N, allConnected, buildGrid, describeDown, stackSentence } from "./field/model";
import { playReroute, playSnap, playTick } from "@/lib/sound";

const GRID = buildGrid(N);
const HINT = "Click a dashed link, or use Break a link, to cut a connection and watch traffic find another way.";

export function Hero() {
  const [selected, setSelected] = useState(DEFAULT_SELECTED);
  const [focused, setFocused] = useState(false);
  const [explode, setExplode] = useState(false);
  const [down, setDown] = useState<ReadonlySet<number>>(() => new Set());
  const [status, setStatus] = useState(HINT);

  const pick = useCallback((i: number) => {
    setSelected(i);
    setFocused(true);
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
    <section id="top" aria-labelledby="hero-title" className="hero wrap">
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
          <Link to={`/projects/${m.slug}` as never} className="text-link" preload="intent">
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
            onModule={pick}
            onLink={toggleLink}
            onGround={() => {
              setFocused(false);
              setExplode(false);
            }}
          />
        </div>
        <p className="hero-status" aria-live="polite">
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
