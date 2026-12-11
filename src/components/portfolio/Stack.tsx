import { STACK } from "@/lib/site-data";
import { StackSlabs } from "./iso/IsoParts";

// Short names for the drawing, bottom slab first (STACK runs top to bottom).
const SLAB_NAMES = ["Interface", "Data", "Real-time", "AI agents"];

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-h" className="section-block">
      <div className="wrap">
        <div className="block-head">
          <h2 id="stack-h">Stack</h2>
          <p>What I reach for, grouped by the kind of problem it solves. Boring where it should be boring.</p>
        </div>
        <div className="stack-grid">
          <StackSlabs names={SLAB_NAMES} />
          <div className="stack-rows">
            {STACK.map((g) => (
              <div key={g.group} className="stack-row">
                <h3>{g.group}</h3>
                <div>
                  <p>{g.desc}</p>
                  <p className="meta">{g.items.join(", ")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
