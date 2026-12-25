import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { playExit } from "@/lib/sound";
import { NAV_ITEMS, PROFILE } from "@/lib/site-data";
import { CommandPaletteTrigger } from "./CommandPalette";
import { SoundToggle, ThemeToggle } from "./Toggles";

/**
 * Site header. The links go to home-page sections from anywhere.
 * On phones the links drop to a second row instead of hiding behind a menu. Only five fit there, so
 * Stack (a section you scroll past anyway) is left out.
 */
const linkCls = "inline-flex min-h-11 items-center hover:underline hover:underline-offset-4";

export function Nav({ home = true }: { home?: boolean }) {
  return (
    <header className="site-header sticky top-0 z-40 border-b border-rule bg-background">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6">
        <Link to="/" className="inline-flex min-h-16 items-center text-[15px] font-semibold tracking-tight">
          {PROFILE.name}
        </Link>
        <nav
          aria-label="Main"
          className="order-3 flex w-full justify-between gap-2 border-t border-rule text-sm md:order-none md:justify-start md:w-auto md:gap-8 md:border-0"
        >
          {/* Router links even on the home page, so Back restores where you were instead of re-jumping to the section. */}
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} to="/" hash={item.href.slice(1)} className={item.label === "Stack" ? `${linkCls} max-md:hidden` : linkCls}>
              {item.label}
            </Link>
          ))}
          <Link to="/projects" className={linkCls} activeProps={{ "aria-current": "page" }}>
            Projects
          </Link>
          <Link to="/freelance" className={linkCls} activeProps={{ "aria-current": "page" }}>
            Freelance
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <CommandPaletteTrigger />
          <SoundToggle />
          <ThemeToggle />
          {!home && (
            <Link
              to="/"
              hash="work"
              onClick={() => playExit()}
              className="inline-flex min-h-11 items-center gap-2 border border-foreground bg-foreground px-4 text-sm font-medium text-background hover:bg-transparent hover:text-foreground"
              aria-label="Close case study and go back to all work"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Close</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
