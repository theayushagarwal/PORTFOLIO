import { useEffect, useRef } from "react";

/**
 * A faint isometric floor behind the page below the hero. Tiles near the pointer lift a little, and
 * the floor scrolls at half speed. One canvas, drawn only when something changes. Desktop with a
 * mouse only; nothing at all on touch screens, narrow windows or with reduced motion.
 */
export function Floor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ok = window.matchMedia("(pointer: fine) and (min-width: 900px)");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const TW = 104;
    const TH = 52;
    const R = 190;
    let W = 0;
    let H = 0;
    let raf = 0;
    let mouse: [number, number] | null = null;
    let ink = "18,18,18";
    const lift = new Map<string, number>();
    const hero = document.getElementById("top");

    const readInk = () => {
      const m = getComputedStyle(document.body).color.match(/\d+/g);
      if (m) ink = m.slice(0, 3).join(",");
      kick();
    };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    };
    const kick = () => {
      if (!raf && ok.matches) raf = requestAnimationFrame(draw);
    };

    function draw() {
      raf = 0;
      // The hero keeps its own clean space: the floor starts under it, with a soft edge.
      const start = hero ? hero.getBoundingClientRect().bottom : 0;
      if (start >= H) {
        ctx!.clearRect(0, 0, W, H);
        return;
      }
      const off = (window.scrollY * 0.5) % TH;
      const base = Math.floor((window.scrollY * 0.5) / TH) * 2;
      const cols = Math.ceil(W / TW) + 2;
      const rows = Math.ceil(H / (TH / 2)) + 4;

      const target = new Map<string, number>();
      if (mouse) {
        for (let r = -2; r < rows; r++)
          for (let c = -1; c < cols; c++) {
            const x = c * TW + (r & 1 ? TW / 2 : 0);
            const y = r * (TH / 2) - off;
            const d = Math.hypot(x - mouse[0], y - mouse[1]);
            if (d < R && y > start) target.set(`${c},${r + base}`, (1 - d / R) ** 2 * 18);
          }
      }
      let moving = false;
      for (const k of new Set([...lift.keys(), ...target.keys()])) {
        const cur = lift.get(k) ?? 0;
        const tg = target.get(k) ?? 0;
        const nv = cur + (tg - cur) * 0.18;
        if (Math.abs(nv - tg) < 0.05) {
          if (tg === 0) lift.delete(k);
          else lift.set(k, tg);
        } else {
          lift.set(k, nv);
          moving = true;
        }
      }

      const c2 = ctx!;
      c2.clearRect(0, 0, W, H);
      c2.save();
      c2.beginPath();
      c2.rect(0, Math.max(0, start), W, H);
      c2.clip();
      c2.lineWidth = 1;
      const hw = TW / 2 - 9;
      const hh = TH / 2 - 4.5;
      for (let r = -2; r < rows; r++)
        for (let c = -1; c < cols; c++) {
          const x = c * TW + (r & 1 ? TW / 2 : 0);
          const y = r * (TH / 2) - off;
          if (y < start - TH || y > H + TH) continue;
          const h = lift.get(`${c},${r + base}`) ?? 0;
          const fade = Math.min(1, Math.max(0, (y - start) / 140)); // soft edge under the hero
          const ty = y - h;
          if (h > 0.6) {
            c2.fillStyle = `rgba(${ink},${(0.05 + h / 140) * fade})`;
            c2.beginPath();
            c2.moveTo(x - hw, ty);
            c2.lineTo(x, ty + hh);
            c2.lineTo(x, y + hh);
            c2.lineTo(x - hw, y);
            c2.closePath();
            c2.fill();
            c2.fillStyle = `rgba(${ink},${(0.02 + h / 260) * fade})`;
            c2.beginPath();
            c2.moveTo(x + hw, ty);
            c2.lineTo(x, ty + hh);
            c2.lineTo(x, y + hh);
            c2.lineTo(x + hw, y);
            c2.closePath();
            c2.fill();
          }
          c2.strokeStyle = `rgba(${ink},${(0.06 + h / 45) * fade})`;
          c2.beginPath();
          c2.moveTo(x, ty - hh);
          c2.lineTo(x + hw, ty);
          c2.lineTo(x, ty + hh);
          c2.lineTo(x - hw, ty);
          c2.closePath();
          c2.stroke();
        }
      c2.restore();
      if (moving) kick();
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse = [e.clientX, e.clientY];
      kick();
    };
    const onLeave = () => {
      mouse = null;
      kick();
    };
    const onMedia = () => {
      if (!ok.matches) ctx.clearRect(0, 0, W, H);
      kick();
    };

    const start = () => {
      size();
      readInk();
      window.addEventListener("resize", size);
      window.addEventListener("scroll", kick, { passive: true });
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("themechange", readInk);
      ok.addEventListener("change", onMedia);
    };
    // Not needed for the first paint, so it waits for a quiet moment.
    const ric = typeof window.requestIdleCallback === "function";
    const idle = ric ? window.requestIdleCallback(start, { timeout: 2500 }) : globalThis.setTimeout(start, 1200);

    return () => {
      if (ric) window.cancelIdleCallback(idle as number);
      else globalThis.clearTimeout(idle);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("themechange", readInk);
      ok.removeEventListener("change", onMedia);
    };
  }, []);

  return <canvas ref={ref} className="floor" aria-hidden="true" />;
}
