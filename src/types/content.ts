export interface SectionHeadConfig {
  eyebrow: string;
  heading: string;
  subheading?: string;
}

/** "YYYY-MM" */
export type YearMonth = string;

/**
 * Emphasis the visitor picks ("Me conheça como"). "all" shows everything, exactly as before.
 * An item with `focus` shows in "all" and in the listed emphases; an item without it shows always.
 */
export type FocusId = "data" | "software" | "lead";
export type Focus = "all" | FocusId;

/** A bullet in the JSON: plain text (always shown) or text limited to some emphases. */
export type Bullet = string | { text: string; focus?: FocusId[] };

/** Texts that replace the defaults while an emphasis is active. */
export interface FocusProfile {
  /** Full label (hero selector) and short label (nav). */
  label: string;
  short: string;
  heroRole: string;
  heroDescription: string;
  resumeHeadline: string;
  resumeSummary: string;
  /** Appended to resume.fileName: "Lucas_..._Curriculo" + "_" + suffix. */
  resumeFileSuffix: string;
}

export type ServiceArtKind = "dashboards" | "pipelines" | "apis" | "automation" | "webapp" | "teams" | "process";

/** `B` is the bullet type: `Bullet` in the raw JSON, plain strings once filtered (see lib/focus.ts). */
export interface ExperienceItem<B = string> {
  role: string;
  company: string;
  start: YearMonth;
  /** null = current position */
  end: YearMonth | null;
  location: string;
  /** Counts toward the "leading teams" stat. */
  leadership?: boolean;
  movement?: {
    promotion?: boolean;
    roleChange?: boolean;
    sectorChange?: boolean;
  };
  bullets: B[];
  /** Emphases where this job is among the most relevant (listed first on that résumé). */
  highlight?: FocusId[];
}

export type MilestoneKind = "job" | "promotion" | "shift" | "education" | "event";

export interface Milestone {
  /** "YYYY-MM", or "YYYY" when only the year is known (shown as the year only). */
  date: string;
  title: string;
  description: string;
  kind: MilestoneKind;
}

export interface InitiativeItem<B = string> {
  role: string;
  name: string;
  org: string;
  start: YearMonth;
  end: YearMonth;
  location: string;
  kind: string;
  bullets: B[];
  facts: Array<{ value: string; label: string }>;
}

/** Rich presentation of the DataHack screen (logo, photo, podium, LinkedIn posts). */
export interface InitiativeShowcase {
  logo: string;
  logoAlt: string;
  tagline: string;
  edition: string;
  challenge: string;
  link: { label: string; href: string };
  highlightsHeading: string;
  photo: { src: string; alt: string; caption: string };
  podium: {
    heading: string;
    note: string;
    places: Array<{ place: string; team: string }>;
    winnerLabel: string;
    winnerStack: string[];
  };
  posts: {
    heading: string;
    open: string;
    /** Button that swaps the text card for the LinkedIn embed (embeds only render for signed-in viewers). */
    embedLabel: string;
    /** `embed` = LinkedIn iframe URL; posts that can't be embedded show `quote` paragraphs instead. */
    items: Array<{ author: string; role: string; url: string; embed?: string; height?: number; quote?: string[] }>;
  };
}

export interface HeroCta {
  label: string;
  href?: string;
  action?: "resume" | "milestones";
  style: "primary" | "ghost";
}

export interface SiteContent<B = string> {
  meta: {
    lang: string;
    title: string;
    description: string;
    favicon: string;
  };
  theme: {
    default: "dark" | "light";
  };
  nav: Array<{
    label: string;
    href: string;
  }>;
  brand: {
    label: string;
    wordmarkAlt: string;
  };
  hero: {
    eyebrow: string;
    role: string;
    description: string;
    photo?: string;
    photoAlt?: string;
    ctas: HeroCta[];
  };
  about: {
    eyebrow: string;
    heading: string;
    paragraphs: string[];
    stats: Array<{
      /**
       * Fixed `value`, or computed from the experience timeline: total worked time, time in leadership,
       * intern-to-coordinator climb at `company` (with `steps` labels), number of companies, current roles.
       */
      value?: string;
      compute?: "experience" | "leadership" | "ladder" | "companies" | "parallel";
      company?: string;
      steps?: string[];
      /** Short line under the label (for fixed values). */
      note?: string;
      label: string;
      /** What the number means and how it is counted (shown behind a "?"). */
      help: string;
      focus?: FocusId[];
    }>;
  };
  /** Home menu: one entry per screen (ids match the nav hrefs); "{n}" in a hint is filled from the data. */
  tour: {
    eyebrow: string;
    hints: Record<string, string>;
    /** Used instead of the hint when its "{n}" would be 0 under the active emphasis. */
    hintsEmpty?: Record<string, string>;
  };
  services: {
    sectionHead: SectionHeadConfig;
    items: Array<{
      title: string;
      problem: string;
      deliver: string[];
      tools: string[];
      art: ServiceArtKind;
      focus?: FocusId[];
    }>;
  };
  skills: {
    sectionHead: SectionHeadConfig;
    groups: Array<{
      category: string;
      items: string[];
      focus?: FocusId[];
    }>;
  };
  experience: {
    sectionHead: SectionHeadConfig;
    previewCount: number;
    items: ExperienceItem<B>[];
  };
  /** Full-screen "career milestones" view, opened from the hero and the experience section. */
  milestones: {
    heading: string;
    subheading: string;
    items: Milestone[];
  };
  initiatives: {
    sectionHead: SectionHeadConfig;
    items: InitiativeItem<B>[];
    showcase?: InitiativeShowcase;
  };
  projects: {
    sectionHead: SectionHeadConfig;
    items: Array<{
      name: string;
      subtitle: string;
      description: string;
      /**
       * In which résumés it appears: omitted = every one; false = site only (e.g. already covered by an
       * initiative); a list = only the résumés of those emphases (not in the "all" one).
       */
      resume?: false | FocusId[];
      /** Shorter description per emphasis; "all" uses description. */
      focusText?: Partial<Record<FocusId, string>>;
      /** External links (site, official result). When present they replace the public/private repo label. */
      links?: Array<{ label: string; href: string }>;
      visibility: "public" | "private";
      tech: string[];
      matchKeywords: string[];
      focus?: FocusId[];
    }>;
  };
  github: {
    username: string;
    perPage: number;
    excludeForks: boolean;
    sectionHead: SectionHeadConfig;
  };
  education: {
    sectionHead: SectionHeadConfig;
    items: Array<{
      title: string;
      place: string;
      period: string;
    }>;
    certifications: Array<{
      title: string;
      issuer: string;
      date: string;
    }>;
    highlights: Array<{
      title: string;
      detail: string;
    }>;
    languages: Array<{
      name: string;
      level: string;
    }>;
  };
  contact: {
    eyebrow: string;
    heading: string;
    message: string;
    email: string;
    phone: string;
    location: string;
    whatsapp: string;
    linkedin: string;
    github: string;
  };
  /** Fields that only appear on the printable résumé. Everything else is reused from the sections above. */
  resume: {
    fileName: string;
    fullName: string;
    headline: string;
    summary: string;
  };
  focusProfiles: Record<FocusId, FocusProfile>;
  footer: {
    copyrightHolder: string;
    brandText: string;
    brandLogo?: string;
  };
  ui: {
    search: {
      trigger: string;
      label: string;
      placeholder: string;
      /** "{q}" = what was typed (or the tool's own spelling). */
      yes: string;
      mentioned: string;
      count: string;
      countOne: string;
      no: string;
      noAction: string;
      suggestionsTitle: string;
      suggestions: string[];
      close: string;
      hint: string;
      /** Shown when nothing matched as typed and the closest tool name was used instead. */
      fuzzy: string;
      sections: Record<"skills" | "experience" | "services" | "projects" | "initiatives", string>;
    };
    dates: {
      months: string[];
      present: string;
      year: string;
      years: string;
      month: string;
      monthsLabel: string;
      and: string;
    };
    nav: {
      navigationAriaLabel: string;
      themeToggleAriaLabel: string;
      mobileMenuAriaLabel: string;
      languageSwitcherAriaLabel: string;
      resumeButton: string;
    };
    hero: {
      scrollHint: string;
    };
    dice: {
      eyebrow: string;
      heading: string;
      subheading: string;
      buttonIdle: string;
      buttonRolling: string;
      resultPrefix: string;
      ariaLabel: string;
      toggleOpen: string;
      toggleClose: string;
      clickHint: string;
      /** Keyed by section id (nav href without "#"). */
      sectionMessages: Record<string, string>;
    };
    help: {
      label: string;
    };
    focus: {
      /** "Me conheça como" */
      title: string;
      all: string;
      allShort: string;
      /** Shown when a screen has nothing for the active emphasis, plus the button back to "all". */
      empty: string;
      showAll: string;
    };
    tour: {
      home: string;
      next: string;
      of: string;
      /** Tape label across the logo band, plus the small "how to play" line (mouse / touch). */
      stackHint: string;
      stackMouse: string;
      stackTouch: string;
    };
    services: {
      label: string;
      problem: string;
      deliver: string;
      cta: string;
    };
    milestones: {
      eyebrow: string;
      back: string;
      play: string;
      pause: string;
      replay: string;
      previous: string;
      next: string;
      roleAtTime: string;
      sinceLast: string;
      firstOne: string;
      hint: string;
      swipeHint: string;
      kinds: Record<MilestoneKind, string>;
    };
    experience: {
      liveStatus: string;
      showFullTimeline: string;
      showLessTimeline: string;
      promotionLabel: string;
      timelineCaption: string;
      timelineAria: string;
      openMilestones: string;
    };
    projects: {
      viewCode: string;
      publicLabel: string;
      privateLabel: string;
    };
    github: {
      searchPlaceholder: string;
      sortUpdated: string;
      sortStars: string;
      sortName: string;
      repoCountSingular: string;
      repoCountPlural: string;
      loadingError: string;
      directProfileLabel: string;
      emptyResults: string;
      noDescription: string;
      sortLabel: string;
      languagesLabel: string;
      noLanguage: string;
      showing: string;
      of: string;
      searchChip: string;
      removeFilter: string;
      clearAll: string;
      clearFilters: string;
      syncedLabel: string;
      moreBelow: string;
      colName: string;
      colLanguage: string;
      colUpdated: string;
    };
    education: {
      academicTitle: string;
      languagesTitle: string;
      certificationsTitle: string;
      highlightsTitle: string;
    };
    contact: {
      emailButton: string;
      whatsappButton: string;
      linkedinButton: string;
      resumeButton: string;
      emailAriaLabel: string;
      whatsappAriaLabel: string;
    };
    resume: {
      skills: string;
      education: string;
      certifications: string;
      languages: string;
      highlights: string;
      experience: string;
      initiatives: string;
      projects: string;
      technologies: string;
      linkedinQr: string;
    };
    footer: {
      rightsReserved: string;
      brandAlt: string;
    };
    easterEgg: {
      keyword: string;
      title: string;
      paragraphs: string[];
      closeLabel: string;
      closeAriaLabel: string;
    };
  };
}

/** The content exactly as written in the JSON (bullets may carry `focus`). */
export type RawSiteContent = SiteContent<Bullet>;
