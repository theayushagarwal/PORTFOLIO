import { STACK } from "@/lib/site-data";

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-h" className="section-block">
      <div className="wrap">
        <div className="block-head">
          <h2 id="stack-h">Stack</h2>
          <p>What I reach for, grouped by the kind of problem it solves. Boring where it should be boring.</p>
        </div>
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
    </section>
  );
}
