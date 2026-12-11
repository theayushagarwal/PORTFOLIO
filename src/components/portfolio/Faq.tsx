import { FAQS } from "@/lib/faq";

/** Native details/summary: works without JavaScript, keyboard ready, and every answer is in the HTML. */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-h" className="section-block">
      <div className="wrap">
        <div className="block-head">
          <h2 id="faq-h">Questions people ask</h2>
          <p>Short answers about how the systems work and whether I&rsquo;m available.</p>
        </div>
        <div className="faq-list">
          {FAQS.map((f) => (
            <details key={f.question}>
              <summary>
                <h3>{f.question}</h3>
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
