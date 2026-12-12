import rawPtContent from "./content.json";
import rawEnContent from "./content.en.json";
import type { RawSiteContent } from "../types/content";

export type SupportedLanguage = "pt" | "en";

/** As written in the JSON; the App filters it by emphasis (lib/focus.ts) before passing it on. */
export const localizedContent: Record<SupportedLanguage, RawSiteContent> = {
	pt: rawPtContent as RawSiteContent,
	en: rawEnContent as RawSiteContent,
};
