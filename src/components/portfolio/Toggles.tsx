import { useEffect, useState } from "react";
import { isSoundEnabled, setSoundEnabled, playTick } from "@/lib/sound";

const iconBtn =
  "inline-grid h-11 w-11 shrink-0 place-items-center border border-input text-foreground transition-colors hover:border-foreground";

/** Light is the default. The choice is stored and applied before paint by the root shell. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* storage unavailable */
    }
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute("content", next ? "#22201C" : "#EEECE6"));
    window.dispatchEvent(new Event("themechange"));
  };
  return (
    <button type="button" onClick={toggle} className={iconBtn} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
      {dark ? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        </svg>
      )}
    </button>
  );
}

/** Sound is off by default. Sounds play only on actions, never on hover. */
export function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(isSoundEnabled());
    const sync = (e: Event) => setOn(Boolean((e as CustomEvent).detail));
    window.addEventListener("soundchange", sync);
    return () => window.removeEventListener("soundchange", sync);
  }, []);
  const toggle = () => {
    setSoundEnabled(!on);
    if (!on) playTick();
  };
  return (
    <button type="button" onClick={toggle} className={iconBtn} aria-pressed={on} aria-label={on ? "Turn sound off" : "Turn sound on"}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {on ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9.5l5 5M22 9.5l-5 5" />}
      </svg>
    </button>
  );
}
