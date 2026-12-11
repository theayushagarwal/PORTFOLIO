import { Link } from "@tanstack/react-router";
import { NAV_ITEMS, PROFILE } from "@/lib/site-data";
import { CommandPaletteTrigger } from "./CommandPalette";
import { SoundToggle, ThemeToggle } from "./Toggles";

/**
 * Site header. On the home page the links jump to sections; elsewhere they go back to them.
 * On phones the links drop to a second row instead of hiding behind a menu.
 */
const linkCls = "inline-flex min-h-11 items-center hover:underline hover:underline-offset-4";

export function Nav({ home = true }: { home?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-background">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6">
        <Link to="/" className="inline-flex min-h-16 items-center text-[15px] font-semibold tracking-tight">
          {PROFILE.name}
        </Link>
        <nav
          aria-label="Main"
          className="order-3 flex w-full gap-6 border-t border-rule text-sm md:order-none md:w-auto md:gap-8 md:border-0"
        >
          {NAV_ITEMS.map((item) =>
            home ? (
              <a key={item.href} href={item.href} className={linkCls}>
                {item.label}
              </a>
            ) : (
              <Link key={item.href} to="/" hash={item.href.slice(1)} className={linkCls}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <CommandPaletteTrigger />
          <SoundToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
