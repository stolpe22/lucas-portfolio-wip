import { useEffect, useId, useRef, useState } from "react";
import type { Focus } from "../../types/content";

export interface FocusOption {
  id: Focus;
  label: string;
  short: string;
}

interface FocusSwitchProps {
  title: string;
  options: FocusOption[];
  focus: Focus;
  onSelect: (focus: Focus) => void;
  /** "hero": pills under the role. "panel": 2 × 2 grid inside the mobile menu. */
  variant?: "hero" | "panel";
}

/** "Me conheça como": one emphasis at a time; picking the active one again goes back to "all". */
export function FocusSwitch({ title, options, focus, onSelect, variant = "hero" }: FocusSwitchProps) {
  const titleId = useId();
  const panel = variant === "panel";
  return (
    <div className="@container">
      <p id={titleId} className="label-mono">
        {title}
      </p>
      <div
        role="group"
        aria-labelledby={titleId}
        className={
          panel
            ? "mt-2 grid grid-cols-2 gap-1"
            : // Two aligned columns while the four labels don't fit on one line; a single row once they do.
              "mt-2 grid grid-cols-2 gap-1 rounded-[1.75rem] border border-border-strong bg-surface p-1 @min-[600px]:inline-flex @min-[600px]:max-w-full"
        }
      >
        {options.map((option) => {
          const active = option.id === focus;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(option.id)}
              className={`inline-flex min-h-11 items-center justify-center rounded-full px-3 py-1.5 text-center text-sm font-semibold leading-tight transition-colors @min-[600px]:px-4 ${
                active ? "bg-accent text-on-accent" : "text-text-muted hover:bg-bg-alt hover:text-text-main"
              } ${panel ? "border border-border-subtle" : ""}`}
            >
              {panel ? option.short : option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Compact version for the nav bar: the current emphasis, opening the options in a small panel. */
export function FocusMenu({ title, options, focus, onSelect }: Omit<FocusSwitchProps, "variant">) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const current = options.find((o) => o.id === focus) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative hidden md:block">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${title}: ${current.label}`}
        title={title}
        onClick={() => setOpen((v) => !v)}
        className={`btn btn-sm min-h-9 gap-2 ${focus === "all" ? "btn-ghost" : "border-accent bg-accent-soft text-accent"}`}
      >
        {current.short}
        <svg className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>
      {open ? (
        <div className="float-shadow absolute right-0 top-full z-10 mt-2 w-64 rounded-pop border border-border-strong bg-surface p-1">
          <p className="label-mono px-3 pb-1 pt-2">{title}</p>
          {options.map((option) => {
            const active = option.id === focus;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelect(option.id);
                  setOpen(false);
                }}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm transition-colors ${
                  active ? "bg-accent-soft font-semibold text-accent" : "text-text-muted hover:bg-bg-alt hover:text-text-main"
                }`}
              >
                {option.label}
                {active ? (
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** Replaces a section that has nothing for the active emphasis (instead of hiding the screen). */
export function FocusEmpty({ text, action, onShowAll }: { text: string; action: string; onShowAll: () => void }) {
  return (
    <div className="container-shell py-16 md:py-24">
      <p className="flex flex-wrap items-center gap-3 text-base text-text-muted">
        {text}
        <button type="button" onClick={onShowAll} className="btn btn-ghost btn-sm min-h-11 md:min-h-9">
          {action}
        </button>
      </p>
    </div>
  );
}
