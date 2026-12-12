import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import type { SiteContent } from "../../types/content";
import { search, snippet, SECTION_ORDER, type SearchEntry, type SearchHit } from "../../lib/search";
import { SearchIcon } from "../shared/icons";

interface SearchPaletteProps {
  index: SearchEntry[];
  ui: SiteContent["ui"]["search"];
  onPick: (entry: SearchEntry) => void;
  onContact: () => void;
  onClose: () => void;
}

const MAX_PER_SECTION = 5;

/** Ctrl/⌘+K search: type a technology and see whether (and where) it shows up in my background. */
export function SearchPalette({ index, ui, onPick, onContact, onClose }: SearchPaletteProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const result = useMemo(() => search(index, query), [index, query]);
  // Hits shown, grouped by section, capped per section; the flat list drives the keyboard.
  const groups = useMemo(() => {
    if (!result) return [];
    return SECTION_ORDER.map((section) => ({ section, hits: result.hits.filter((h) => h.entry.section === section).slice(0, MAX_PER_SECTION) })).filter(
      (g) => g.hits.length,
    );
  }, [result]);
  const flat = useMemo(() => groups.flatMap((g) => g.hits), [groups]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (hit: SearchHit | undefined) => {
    if (hit) onPick(hit.entry);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowDown" && flat.length) {
      event.preventDefault();
      setActive((a) => (a + 1) % flat.length);
    } else if (event.key === "ArrowUp" && flat.length) {
      event.preventDefault();
      setActive((a) => (a - 1 + flat.length) % flat.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (flat.length) choose(flat[active]);
      else if (query.trim()) onContact();
    } else if (event.key === "Tab") {
      // Keep focus inside the dialog: the input is the only stop; results are reached with the arrows.
      event.preventDefault();
    }
  };

  const total = result?.hits.length ?? 0;
  const verdict = !result
    ? null
    : total === 0
      ? ui.no.replace("{q}", query.trim())
      : (result.usesIt ? ui.yes : ui.mentioned).replace("{q}", result.label);

  let n = -1;
  return (
    <div
      className="fixed inset-0 z-[150] flex items-start justify-center bg-[#101012]/40 px-4 pt-[12vh] animate-[overlay-in_.2s_ease-out] print:hidden"
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.label}
        onKeyDown={onKeyDown}
        className="flex max-h-[76vh] w-full max-w-[640px] flex-col overflow-hidden rounded-card border border-border-strong bg-surface float-shadow"
      >
        <div className="flex items-center gap-3 border-b border-border-subtle px-4">
          <SearchIcon />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder={ui.placeholder}
            aria-label={ui.label}
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls={listId}
            aria-activedescendant={flat.length ? `${listId}-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent text-base text-text-main outline-none placeholder:text-text-faint"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-pop border border-border-subtle px-2 py-1 [font-family:var(--font-mono)] text-xs text-text-faint hover:text-text-main"
            aria-label={ui.close}
          >
            Esc
          </button>
        </div>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" id={listId} role="listbox" aria-label={ui.label}>
          {!result ? (
            <div className="p-4">
              <div className="mb-3 [font-family:var(--font-mono)] text-xs uppercase tracking-wider text-text-faint">{ui.suggestionsTitle}</div>
              <div className="flex flex-wrap gap-2">
                {ui.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setQuery(s);
                      setActive(0);
                      inputRef.current?.focus();
                    }}
                    className="tag min-h-9 text-text-muted hover:border-accent hover:text-accent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {result.corrected ? (
                <p className="px-4 pt-4 text-sm text-text-faint">{ui.fuzzy.replace("{q}", result.corrected)}</p>
              ) : null}
              <div className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 pb-2 ${result.corrected ? "pt-1" : "pt-4"}`} aria-live="polite">
                <p className={`text-base font-medium ${total ? "text-text-main" : "text-text-muted"}`}>{verdict}</p>
                {total ? (
                  <span className="[font-family:var(--font-mono)] text-xs text-text-faint">
                    {total === 1 ? ui.countOne : ui.count.replace("{n}", String(total))}
                  </span>
                ) : null}
              </div>
              {total === 0 ? (
                <div className="px-4 pb-4">
                  <button type="button" onClick={onContact} className="btn btn-ghost btn-sm">
                    {ui.noAction}
                  </button>
                </div>
              ) : (
                groups.map((g) => (
                  <Fragment key={g.section}>
                    <div className="px-4 pb-1 pt-3 [font-family:var(--font-mono)] text-xs uppercase tracking-wider text-text-faint">
                      {ui.sections[g.section]}
                    </div>
                    <ul className="px-2 pb-1">
                      {g.hits.map((hit) => {
                        n += 1;
                        const i = n;
                        return (
                          <li key={`${hit.entry.section}-${hit.entry.title}-${hit.entry.text.slice(0, 24)}-${i}`}>
                            <HitRow
                              hit={hit}
                              id={`${listId}-${i}`}
                              index={i}
                              active={i === active}
                              onHover={() => setActive(i)}
                              onChoose={() => choose(hit)}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </Fragment>
                ))
              )}
            </>
          )}
        </div>

        <div className="hidden border-t border-border-subtle px-4 py-2 [font-family:var(--font-mono)] text-xs text-text-faint md:block">{ui.hint}</div>
      </div>
    </div>
  );
}

interface HitRowProps {
  hit: SearchHit;
  id: string;
  index: number;
  active: boolean;
  onHover: () => void;
  onChoose: () => void;
}

function HitRow({ hit, id, index, active, onHover, onChoose }: HitRowProps) {
  const { entry } = hit;
  const snip = entry.text ? snippet(entry.text, hit.range) : null;
  return (
    <button
      type="button"
      id={id}
      data-index={index}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      onPointerMove={onHover}
      onClick={onChoose}
      className={`flex w-full flex-col items-start gap-0.5 rounded-pop px-3 py-2 text-left transition-colors ${
        active ? "bg-accent-soft" : "hover:bg-surface-2"
      }`}
    >
      <span className="flex w-full flex-wrap items-baseline gap-x-2">
        <span className={`text-sm font-semibold ${active ? "text-accent" : "text-text-main"}`}>{entry.title}</span>
        {entry.context ? <span className="text-xs text-text-faint">{entry.context}</span> : null}
        {hit.tool && entry.section !== "skills" ? <span className="tag ml-auto text-xs text-accent">{hit.tool}</span> : null}
      </span>
      {snip ? (
        <span className="line-clamp-2 text-sm leading-snug text-text-muted">
          {snip.pre}
          {snip.hit ? <mark className="rounded-sm bg-accent/15 px-0.5 text-text-main">{snip.hit}</mark> : null}
          {snip.post}
        </span>
      ) : null}
    </button>
  );
}
