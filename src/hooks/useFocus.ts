import { useCallback, useEffect, useState } from "react";
import type { Focus } from "../types/content";
import { isFocus } from "../lib/focus";

const FOCUS_STORAGE_KEY = "ls-focus";
/** Query string, not the hash: the hash belongs to the tour (#stack, #experiencia…). */
export const FOCUS_PARAM = "perfil";

function readStored(): Focus | null {
  try {
    const saved = localStorage.getItem(FOCUS_STORAGE_KEY);
    return isFocus(saved) ? saved : null;
  } catch {
    return null;
  }
}

function detectInitialFocus(): Focus {
  // ?perfil= wins, so a link like /?perfil=software always opens on that emphasis.
  // An unknown value falls back to "all" (not to whatever was saved).
  const fromUrl = new URLSearchParams(window.location.search).get(FOCUS_PARAM);
  if (fromUrl !== null) return isFocus(fromUrl) ? fromUrl : "all";
  return readStored() ?? "all";
}

/** Which emphasis the visitor picked ("Me conheça como"). Kept in ?perfil= and in localStorage. */
export function useFocus() {
  const [focus, setFocusState] = useState<Focus>(detectInitialFocus);

  useEffect(() => {
    try {
      localStorage.setItem(FOCUS_STORAGE_KEY, focus);
    } catch {
      /* storage unavailable: the choice just isn't remembered */
    }
    // Keep the URL shareable. replaceState keeps the tour's hash and history state untouched.
    const url = new URL(window.location.href);
    if (focus === "all") url.searchParams.delete(FOCUS_PARAM);
    else url.searchParams.set(FOCUS_PARAM, focus);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [focus]);

  /** Picking the active emphasis again goes back to "all". */
  const setFocus = useCallback((next: Focus) => {
    setFocusState((current) => (current === next ? "all" : next));
  }, []);

  return { focus, setFocus };
}
