import { useEffect } from "react";

/** Each section's top rule draws itself across the first time the section comes into view. */
export function SectionRules() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
      },
      { threshold: 0.05 },
    );
    for (const el of document.querySelectorAll(".section-block, .cs-section")) io.observe(el);
    return () => io.disconnect();
  }, []);
  return null;
}
