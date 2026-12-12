import type { Bullet, ExperienceItem, Focus, FocusId, RawSiteContent, SiteContent } from "../types/content";

export const FOCUS_IDS: readonly FocusId[] = ["data", "software", "lead"];

export function isFocus(value: unknown): value is Focus {
  return value === "all" || FOCUS_IDS.includes(value as FocusId);
}

/** An item tagged with `focus` shows in "all" and in the listed emphases; untagged items always show. */
export function shows(focus: Focus, tags: FocusId[] | undefined): boolean {
  return focus === "all" || !tags || tags.includes(focus);
}

function bulletsFor(bullets: Bullet[], focus: Focus): string[] {
  return bullets.flatMap((b) => (typeof b === "string" ? [b] : shows(focus, b.focus) ? [b.text] : []));
}

/**
 * The content as the site and the résumé should show it for one emphasis. Pure: the App filters once and
 * passes the result down, so every component (and Resume.tsx) sees the same thing.
 * Jobs are never dropped (the timeline can't have holes): a job with no bullets left keeps role, company
 * and dates. Milestones, education and contact are never filtered.
 */
export function filterByFocus(raw: RawSiteContent, focus: Focus): SiteContent {
  const profile = focus === "all" ? null : raw.focusProfiles[focus];
  return {
    ...raw,
    hero: profile ? { ...raw.hero, role: profile.heroRole, description: profile.heroDescription } : raw.hero,
    about: { ...raw.about, stats: raw.about.stats.filter((s) => shows(focus, s.focus)) },
    services: { ...raw.services, items: raw.services.items.filter((s) => shows(focus, s.focus)) },
    skills: { ...raw.skills, groups: raw.skills.groups.filter((g) => shows(focus, g.focus)) },
    experience: {
      ...raw.experience,
      items: raw.experience.items.map((item) => ({ ...item, bullets: bulletsFor(item.bullets, focus) })),
    },
    initiatives: {
      ...raw.initiatives,
      items: raw.initiatives.items.map((item) => ({ ...item, bullets: bulletsFor(item.bullets, focus) })),
    },
    projects: {
      ...raw.projects,
      items: raw.projects.items
        .filter((p) => shows(focus, p.focus))
        .map((p) => (focus !== "all" && p.focusText?.[focus] ? { ...p, description: p.focusText[focus] } : p)),
    },
    resume: profile
      ? {
          ...raw.resume,
          headline: profile.resumeHeadline,
          summary: profile.resumeSummary,
          fileName: `${raw.resume.fileName}_${profile.resumeFileSuffix}`,
        }
      : raw.resume,
  };
}

/**
 * Résumé order for an emphasis: the jobs highlighted for it first, then the rest.
 * Each group keeps the JSON order (most recent first). "all" keeps the plain chronological order.
 */
export function orderForResume<T extends Pick<ExperienceItem, "highlight">>(items: T[], focus: Focus): T[] {
  if (focus === "all") return items;
  const first = items.filter((i) => i.highlight?.includes(focus));
  return [...first, ...items.filter((i) => !i.highlight?.includes(focus))];
}
