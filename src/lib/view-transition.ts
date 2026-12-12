/**
 * Page transitions between the home page and the case studies.
 *
 * The case study's screenshot always carries the transition name "shot". On the home page no
 * element carries it until a link is clicked: the clicked row's screenshot (or the hero's
 * selected block) gets it just before navigating, so it grows into the case study screenshot.
 * Going back, the row for the case study you came from gets the name, so the screenshot
 * settles back into its row. Names are removed again shortly after, so no two elements ever
 * share one.
 */
export const SHOT = "shot";
const BACK_KEY = "vt-back";

let clearTimer = 0;

export function markOrigin(el: Element | null | undefined) {
  if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;
  for (const old of document.querySelectorAll<HTMLElement>("[data-vt]")) {
    old.style.viewTransitionName = "";
    old.removeAttribute("data-vt");
  }
  el.style.viewTransitionName = SHOT;
  el.setAttribute("data-vt", "");
  window.clearTimeout(clearTimer);
  clearTimer = window.setTimeout(() => {
    el.style.viewTransitionName = "";
    el.removeAttribute("data-vt");
  }, 1500);
}

/** Case study page: remember which system we're on, for the way back. */
export function rememberCase(slug: string) {
  try {
    sessionStorage.setItem(BACK_KEY, slug);
  } catch {
    /* storage blocked */
  }
}

/** Home page: the slug of the case study we just came back from, once. */
export function takeBackSlug(): string | null {
  try {
    const v = sessionStorage.getItem(BACK_KEY);
    sessionStorage.removeItem(BACK_KEY);
    return v;
  } catch {
    return null;
  }
}

/** Router option: transition only when the page changes, and never with reduced motion. */
export const viewTransitionTypes = ({
  pathChanged,
  fromLocation,
  toLocation,
}: {
  pathChanged: boolean;
  fromLocation?: { pathname: string };
  toLocation: { pathname: string };
}) => {
  if (!pathChanged) return false as const;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false as const;
  // Between home and /projects the old page tilts into a slab and sinks, and the new one drops onto it.
  const a = fromLocation?.pathname.replace(/\/$/, "") || "/";
  const b = toLocation.pathname.replace(/\/$/, "") || "/";
  const pair = [a || "/", b || "/"].sort().join(" ");
  if (pair === "/ /projects") return ["stack"];
  return ["page"];
};
