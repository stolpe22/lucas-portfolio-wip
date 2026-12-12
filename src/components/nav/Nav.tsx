import { useLayoutEffect, useRef, useState } from "react";
import type { SupportedLanguage } from "../../config/content";
import type { Focus, SiteContent } from "../../types/content";
import { FocusMenu, FocusSwitch, type FocusOption } from "../shared/FocusSwitch";
import { useNavScrolled } from "../../hooks/useNavScrolled";
import { DownloadIcon, SearchIcon } from "../shared/icons";

/** "⌘K" on Apple keyboards, "Ctrl K" elsewhere. */
const SHORTCUT = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";

interface NavProps {
  navItems: SiteContent["nav"];
  brandLabel: string;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  language: SupportedLanguage;
  onChangeLanguage: (language: SupportedLanguage) => void;
  onToggleLanguage: () => void;
  onDownloadResume: () => void;
  activeHref: string;
  ui: SiteContent["ui"]["nav"];
  focus: Focus;
  focusTitle: string;
  focusOptions: FocusOption[];
  onSelectFocus: (focus: Focus) => void;
  searchLabel: string;
  onOpenSearch: () => void;
}

/** Minimum room between the links and the brand / the controls before the bar falls back to ☰. */
const MIN_SIDE_GAP = 32;
const linkBase = "whitespace-nowrap text-sm transition-colors hover:text-text-main";

const iconButton =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-text-main transition-colors hover:bg-bg-alt md:h-9 md:w-9";

export function Nav({
  navItems,
  brandLabel,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  onToggleLanguage,
  onDownloadResume,
  activeHref,
  ui,
  focus,
  focusTitle,
  focusOptions,
  onSelectFocus,
  searchLabel,
  onOpenSearch,
}: NavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isScrolled = useNavScrolled();

  // The links stay in the bar while they fit; only when they would collide with the brand or the
  // controls does the bar switch to the ☰ menu. Measured (not a fixed breakpoint), so it adapts to the
  // language, the labels and the fonts. The hidden copy gives the links' width at the tightest spacing.
  const rowRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const [fits, setFits] = useState(false);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const check = () => {
      const cs = getComputedStyle(row);
      const inner = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      // The ☰ button leaves when the links come in, so it doesn't count (+ the 8px gap before it).
      const burger = burgerRef.current?.offsetWidth ? burgerRef.current.offsetWidth + 8 : 0;
      const controls = (controlsRef.current?.offsetWidth ?? 0) - burger;
      const need = (brandRef.current?.offsetWidth ?? 0) + (measureRef.current?.offsetWidth ?? 0) + controls + 2 * MIN_SIDE_GAP;
      const next = need <= inner;
      setFits(next);
      if (next) setMenuOpen(false);
    };
    check();
    const ro = new ResizeObserver(check);
    [row, brandRef.current, measureRef.current, controlsRef.current].forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[110] border-b py-3 transition-colors ${
        isScrolled ? "nav-solid border-border-subtle" : "border-transparent"
      }`}
      id="nav"
    >
      {/* Full width: the bar uses the whole screen; the links spread out as it grows. */}
      <div ref={rowRef} className="relative flex w-full items-center justify-between gap-4 px-[clamp(16px,3vw,48px)]">
        <a ref={brandRef} href="#" className="shrink-0 whitespace-nowrap [font-family:var(--font-mono)] text-sm font-medium text-text-main">
          {brandLabel}
        </a>
        {/* Invisible copy, at the tightest spacing, used only to measure. */}
        <div ref={measureRef} className="pointer-events-none invisible absolute left-0 top-0 flex gap-4" aria-hidden="true">
          {navItems.map((item) => (
            <span key={item.href} className={linkBase}>
              {item.label}
            </span>
          ))}
        </div>
        <nav
          className={`${fits ? "flex" : "hidden"} mx-auto min-w-0 max-w-[960px] flex-1 items-center justify-between gap-x-4 px-8`}
          id="navLinks"
          aria-label={ui.navigationAriaLabel}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`${linkBase} ${
                activeHref === item.href ? "text-text-main underline decoration-accent decoration-2 underline-offset-[6px]" : "text-text-muted"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div ref={controlsRef} className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className={iconButton.replace("inline-flex", "hidden md:inline-flex")}
            onClick={onOpenSearch}
            aria-label={`${searchLabel} (${SHORTCUT})`}
            title={`${searchLabel} (${SHORTCUT})`}
            aria-keyshortcuts="Control+K Meta+K"
          >
            <SearchIcon />
          </button>
          <FocusMenu title={focusTitle} options={focusOptions} focus={focus} onSelect={onSelectFocus} />
          <div
            className="hidden items-center [font-family:var(--font-mono)] text-xs md:inline-flex"
            aria-label={ui.languageSwitcherAriaLabel}
          >
            {(["pt", "en"] as const).map((code, index) => (
              <span key={code} className="inline-flex items-center">
                {index > 0 ? <span className="px-1 text-text-faint">/</span> : null}
                <button
                  onClick={() => onChangeLanguage(code)}
                  className={`px-1 py-1 uppercase transition-colors ${
                    language === code ? "text-text-main" : "text-text-faint hover:text-text-main"
                  }`}
                  aria-pressed={language === code}
                >
                  {code}
                </button>
              </span>
            ))}
          </div>
          <button className={iconButton} onClick={onToggleTheme} aria-label={ui.themeToggleAriaLabel}>
            {/* Shows the theme you'd switch to: sun while dark, moon while light. */}
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {theme === "dark" ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </>
              ) : (
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              )}
            </svg>
          </button>
          <button
            type="button"
            onClick={onDownloadResume}
            className="btn btn-ink btn-sm min-h-11 md:min-h-9"
          >
            <DownloadIcon />
            {ui.resumeButton}
          </button>
          <button
            ref={burgerRef}
            className={fits ? iconButton.replace("inline-flex", "hidden") : iconButton}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={ui.mobileMenuAriaLabel}
            aria-expanded={menuOpen}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>
      <div
        className={`absolute inset-x-4 top-full mt-2 flex flex-col overflow-hidden rounded-card border border-border-strong bg-surface float-shadow transition-all ${fits ? "hidden" : ""} ${
          menuOpen ? "max-h-[80vh] overflow-y-auto p-2 opacity-100" : "pointer-events-none max-h-0 border-transparent p-0 opacity-0"
        }`}
        id="mobilePanel"
      >
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            onOpenSearch();
          }}
          className="mb-1 flex min-h-11 items-center gap-2 rounded-pop border border-border-subtle px-3 text-left text-base text-text-faint md:hidden"
        >
          <SearchIcon />
          {searchLabel}
        </button>
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className="flex min-h-11 items-center px-3 text-base text-text-muted hover:bg-surface-2 hover:text-text-main"
          >
            {item.label}
          </a>
        ))}
        <div className="mt-1 border-t border-border-subtle px-3 pb-2 pt-3 md:hidden">
          <FocusSwitch
            variant="panel"
            title={focusTitle}
            options={focusOptions}
            focus={focus}
            onSelect={(f) => {
              onSelectFocus(f);
              setMenuOpen(false);
            }}
          />
        </div>
        <button
          onClick={onToggleLanguage}
          className="mt-1 border-t border-border-subtle px-3 pb-1 pt-3 text-left text-sm text-text-muted hover:text-text-main"
        >
          {language === "pt" ? "Switch to English" : "Mudar para Português"}
        </button>
      </div>
    </header>
  );
}
