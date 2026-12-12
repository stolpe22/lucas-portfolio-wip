import type { Bullet, FocusId, RawSiteContent } from "../types/content";

export type SearchSection = "skills" | "experience" | "services" | "projects" | "initiatives";

/** One searchable piece of content, with the tour screen it lives on. */
export interface SearchEntry {
  section: SearchSection;
  screen: string;
  title: string;
  context: string;
  /** Prose shown as the snippet. */
  text: string;
  /** Tool names listed for this entry. A hit here means "I work with it", not just "it's mentioned". */
  tools: string[];
  focus?: FocusId[];
}

export interface SearchHit {
  entry: SearchEntry;
  /** Matched range inside entry.text, for the highlight (null when only a tool name matched). */
  range: [number, number] | null;
  /** The tool whose name matched, if any. */
  tool: string | null;
}

export const SECTION_ORDER: SearchSection[] = ["skills", "experience", "services", "projects", "initiatives"];

const textOf = (b: Bullet) => (typeof b === "string" ? b : b.text);
const tagsOf = (b: Bullet) => (typeof b === "string" ? undefined : b.focus);

/** Lowercase and drop accents, keeping one char per UTF-16 unit so indexes map back to the original. */
function fold(s: string): string {
  let out = "";
  for (let i = 0; i < s.length; i++) out += (s[i].normalize("NFD")[0] ?? s[i]).toLowerCase()[0] ?? s[i];
  return out;
}

/**
 * The comparison key: folded, with spaces, slashes, dashes, dots and other punctuation removed
 * ("Pub/Sub" → "pubsub", "Power BI" → "powerbi", "C# (.NET)" → "c#net"). `map` points each key char
 * back to its index in the original string, for the highlight.
 */
function squash(s: string): { key: string; map: number[] } {
  const folded = fold(s);
  let key = "";
  const map: number[] = [];
  for (let i = 0; i < folded.length; i++) {
    if (/[a-z0-9#+]/.test(folded[i])) {
      key += folded[i];
      map.push(i);
    }
  }
  return { key, map };
}

const isWordChar = (ch: string | undefined) => !!ch && /[a-z0-9]/.test(ch);

/** Other spellings → the key the content uses. These must stand alone as words, like short terms. */
const ALIASES: Record<string, string> = {
  csharp: "c#",
  dotnet: "net",
  js: "javascript",
  ts: "typescript",
  ci: "cicd",
  cd: "cicd",
};

/**
 * Builds the matcher for a query. Both sides are compared without spaces, accents and punctuation,
 * so "pub sub", "pubsub" and "Pub/Sub" are the same, and so are "powerbi" and "Power BI". Very short
 * or symbol terms ("r", "go", "c#") must stand alone, so "go" doesn't match "Google".
 */
function matcher(query: string) {
  const q = squash(query).key;
  if (!q) return null;
  const terms: Array<{ key: string; whole: boolean }> = [{ key: q, whole: q.length <= 2 || /[#+]/.test(q) }];
  if (ALIASES[q]) terms.push({ key: ALIASES[q], whole: true });
  return (raw: string): [number, number] | null => {
    const { key, map } = squash(raw);
    const folded = fold(raw);
    for (const t of terms) {
      let at = key.indexOf(t.key);
      while (at >= 0) {
        const start = map[at];
        const end = map[at + t.key.length - 1] + 1;
        if (!t.whole || (!isWordChar(folded[start - 1]) && !isWordChar(folded[end]))) return [start, end];
        at = key.indexOf(t.key, at + 1);
      }
    }
    return null;
  };
}

/** Edit distance with adjacent swaps (optimal string alignment): "airflwo" → "airflow" is 1. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/**
 * Closest tool name to a query that found nothing ("bigquerry" → "BigQuery"). Names like
 * "GCP (Cloud Run Jobs, BigQuery, …)" are also tried piece by piece. One typo allowed from 4 letters,
 * two from 8; shorter queries must be exact.
 */
function closestTool(index: SearchEntry[], query: string): string | null {
  const q = squash(query).key;
  const allowed = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;
  if (!allowed) return null;
  let best: { name: string; d: number } | null = null;
  for (const entry of index) {
    for (const tool of entry.tools) {
      for (const part of [tool, ...tool.split(/[,()]/)]) {
        const name = part.trim();
        const key = squash(name).key;
        if (!key || Math.abs(key.length - q.length) > allowed) continue;
        const d = distance(q, key);
        if (d <= allowed && (!best || d < best.d || (d === best.d && name.length < best.name.length))) best = { name, d };
      }
    }
  }
  return best?.name ?? null;
}

/** Everything the search can find, built from the full (unfiltered) content plus the Stack tiles. */
export function buildSearchIndex(c: RawSiteContent, techNames: string[]): SearchEntry[] {
  const out: SearchEntry[] = [];
  const seen = new Set<string>();
  for (const g of c.skills.groups) {
    for (const item of g.items) {
      seen.add(fold(item));
      out.push({ section: "skills", screen: "stack", title: item, context: g.category, text: "", tools: [item], focus: g.focus });
    }
  }
  for (const name of techNames) {
    if (!seen.has(fold(name))) out.push({ section: "skills", screen: "stack", title: name, context: "Stack", text: "", tools: [name] });
  }
  for (const job of c.experience.items) {
    for (const b of job.bullets) {
      out.push({ section: "experience", screen: "experiencia", title: job.role, context: job.company, text: textOf(b), tools: [], focus: tagsOf(b) });
    }
  }
  for (const s of c.services.items) {
    out.push({ section: "services", screen: "servicos", title: s.title, context: "", text: [s.problem, ...s.deliver].join(" · "), tools: s.tools, focus: s.focus });
  }
  for (const p of c.projects.items) {
    out.push({ section: "projects", screen: "projetos", title: p.name, context: p.subtitle, text: p.description, tools: p.tech, focus: p.focus });
  }
  for (const it of c.initiatives.items) {
    for (const b of it.bullets) {
      out.push({ section: "initiatives", screen: "iniciativas", title: it.name, context: it.org, text: textOf(b), tools: [], focus: tagsOf(b) });
    }
  }
  return out;
}

export interface SearchResult {
  hits: SearchHit[];
  /** True when the term is one of the tools listed (skills, Stack, service or project tools). */
  usesIt: boolean;
  /** The tool's own spelling when it matched one, for the verdict line. */
  label: string;
  /** Set when nothing matched as typed and the closest tool name was searched instead. */
  corrected: string | null;
}

/**
 * How the verdict names the tool: the whole name when it is a single tool ("Power BI"), only the
 * matched piece when it is a group ("Pub/Sub" out of "GCP (Cloud Run Jobs, …, Pub/Sub, Storage)").
 */
function toolLabel(tool: string, match: (raw: string) => [number, number] | null): string {
  if (!/[,(]/.test(tool)) return tool;
  const range = match(tool);
  if (!range) return tool;
  const start = tool[range[0] - 1] === "." ? range[0] - 1 : range[0];
  return tool.slice(start, range[1]);
}

function run(index: SearchEntry[], query: string): Omit<SearchResult, "corrected"> | null {
  const match = matcher(query);
  if (!match) return null;
  const hits: SearchHit[] = [];
  for (const entry of index) {
    const tool = entry.tools.find((t) => match(t)) ?? null;
    const titleHit = (entry.section === "services" || entry.section === "projects") && match(entry.title);
    const range = entry.text ? match(entry.text) : null;
    if (tool || titleHit || range) hits.push({ entry, range, tool });
  }
  // Exact tool names first inside each section; sections keep their fixed order.
  const q = squash(query).key;
  const exact = (h: SearchHit) => (h.tool && squash(h.tool).key === q ? 0 : 1);
  hits.sort((a, b) => SECTION_ORDER.indexOf(a.entry.section) - SECTION_ORDER.indexOf(b.entry.section) || exact(a) - exact(b));
  const firstTool = hits.find((h) => h.tool)?.tool ?? null;
  return { hits, usesIt: firstTool !== null, label: firstTool ? toolLabel(firstTool, match) : query.trim() };
}

export function search(index: SearchEntry[], query: string): SearchResult | null {
  const direct = run(index, query);
  if (!direct || direct.hits.length) return direct && { ...direct, corrected: null };
  const guess = closestTool(index, query);
  const fixed = guess ? run(index, guess) : null;
  return fixed?.hits.length ? { ...fixed, corrected: guess } : { ...direct, corrected: null };
}

/** A window of text around the match, cut at word edges. */
export function snippet(text: string, range: [number, number] | null, before = 48, after = 110): { pre: string; hit: string; post: string } {
  if (!range) {
    const cut = text.length > before + after ? `${text.slice(0, before + after).replace(/\s+\S*$/, "")}…` : text;
    return { pre: cut, hit: "", post: "" };
  }
  const [a, b] = range;
  let start = Math.max(0, a - before);
  if (start > 0) start = text.indexOf(" ", start) + 1 || start;
  let end = Math.min(text.length, b + after);
  if (end < text.length) end = text.lastIndexOf(" ", end) > b ? text.lastIndexOf(" ", end) : end;
  return {
    pre: (start > 0 ? "…" : "") + text.slice(start, a),
    hit: text.slice(a, b),
    post: text.slice(b, end) + (end < text.length ? "…" : ""),
  };
}
