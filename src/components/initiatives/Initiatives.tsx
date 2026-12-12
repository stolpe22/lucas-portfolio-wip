import { useRef, useState } from "react";
import type { InitiativeItem, InitiativeShowcase, SiteContent } from "../../types/content";
import { useCountUp } from "../../hooks/useFx";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "../../lib/gsap";

/** Event palette, taken from the DataHack logo (always on a dark panel, in both themes). */
const NAVY = "#0c0b24";
const CYAN = "#19e6f2";
const MAGENTA = "#e83cf0";
const EMBEDS_KEY = "datahack-embeds";

function CountUp({ text, className }: { text: string; className: string }) {
  const ref = useCountUp<HTMLElement>(text);
  return (
    <dt ref={ref} className={className}>
      {text}
    </dt>
  );
}

interface InitiativesProps {
  initiatives: SiteContent["initiatives"];
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((bullet) => (
        <li
          key={bullet}
          className="relative pl-4 text-base leading-relaxed text-text-muted before:absolute before:left-0 before:top-[0.75em] before:h-px before:w-2 before:bg-text-faint"
        >
          {bullet}
        </li>
      ))}
    </ul>
  );
}

/** Podium columns in "reveal mode" order: 3rd rises first, the winner last. */
const PODIUM_LAYOUT = [
  { index: 1, height: "h-[110px] md:h-[160px]" },
  { index: 0, height: "h-[150px] md:h-[220px]" },
  { index: 2, height: "h-[80px] md:h-[115px]" },
];

function Showcase({ item, show }: { item: InitiativeItem; show: InitiativeShowcase }) {
  const root = useRef<HTMLDivElement | null>(null);
  const base = import.meta.env.BASE_URL;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);

        // Podium: columns rise one by one (3rd, 2nd, 1st), then the names drop on top.
        const cols = ["[data-col='2']", "[data-col='1']", "[data-col='0']"].map((s) => q(s)[0]).filter(Boolean);
        gsap
          .timeline({ scrollTrigger: { trigger: q("[data-podium]")[0], start: "top 75%", once: true } })
          .from(cols.map((c) => c.querySelector("[data-block]")), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.7, stagger: 0.45, ease: "back.out(1.4)" })
          .from(cols.map((c) => c.querySelector("[data-team]")), { autoAlpha: 0, y: -18, duration: 0.5, stagger: 0.45, ease: "power2.out" }, 0.35);

      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // LinkedIn embeds are blank for signed-out viewers (and a site can't tell who is signed in),
  // so posts start as text cards; the embeds load on request and that choice is remembered.
  const [embeds, setEmbeds] = useState(() => {
    try {
      return localStorage.getItem(EMBEDS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const showEmbeds = () => {
    setEmbeds(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 60);
    try {
      localStorage.setItem(EMBEDS_KEY, "1");
    } catch {
      /* storage unavailable: the choice just isn't remembered */
    }
  };

  return (
    <div ref={root} className="flex flex-col gap-16 md:gap-24">
      {/* Intro panel */}
      <div className="relative overflow-hidden rounded-card" style={{ background: NAVY }}>
        <svg className="pointer-events-none absolute inset-x-0 top-6 h-2 w-full" viewBox="0 0 1000 8" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="dh-line" x1="0" x2="1">
              <stop offset="0" stopColor={MAGENTA} />
              <stop offset="1" stopColor={CYAN} />
            </linearGradient>
          </defs>
          <path d="M0 4 H1000" stroke="url(#dh-line)" strokeWidth="4" strokeDasharray="38 14 8 14" fill="none" />
        </svg>

        <div className="relative grid gap-12 px-6 pb-12 pt-16 md:grid-cols-[1.1fr_1fr] md:px-12 md:pb-16 md:pt-24">
          <div>
            <img src={`${base}${show.logo}`} alt={show.logoAlt} width={700} height={233} className="h-auto w-full max-w-[420px]" />
            <p className="mt-8 [font-family:var(--font-mono)] text-xs uppercase tracking-[0.08em]" style={{ color: CYAN }}>
              {show.edition}
            </p>
            <h2 className="mt-3 [font-family:var(--font-display)] text-2xl md:text-3xl font-semibold leading-[1.05] text-white">
              {show.tagline}
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-6">
            <p className="text-base leading-relaxed text-white/75">
              {show.challenge}
            </p>
            <div>
              <a
                href={show.link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-base font-semibold transition-colors duration-200 hover:bg-white/10"
                style={{ borderColor: CYAN, color: CYAN }}
              >
                {show.link.label} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Numbers */}
      <dl className="grid grid-cols-2 border-y-[1.5px] border-text-main md:grid-cols-4">
        {item.facts.map((fact, i) => (
          <div key={fact.label} className={`px-4 py-6 md:px-6 ${i % 2 ? "border-l border-border-subtle" : ""} ${i > 0 ? "md:border-l md:border-border-subtle" : ""} ${i > 1 ? "border-t border-border-subtle md:border-t-0" : ""}`}>
            <CountUp text={fact.value} className="[font-family:var(--font-display)] text-numeral font-semibold leading-none text-accent tabular-nums" />
            <dd className="mt-2 text-sm text-text-muted">{fact.label}</dd>
          </div>
        ))}
      </dl>

      {/* What I did + photo */}
      <div className="grid items-start gap-12 md:grid-cols-[1fr_1.15fr] md:gap-16">
        <div>
          <div className="label-mono">{show.highlightsHeading}</div>
          <h3 className="mt-3 [font-family:var(--font-heading)] text-xl font-semibold leading-tight">
            {item.role} <span className="font-normal text-text-faint">· {item.kind}</span>
          </h3>
          <div className="mt-6">
            <Bullets items={item.bullets} />
          </div>
        </div>
        <figure>
          <div className="overflow-hidden rounded-card border border-border-subtle">
            <img src={`${base}${show.photo.src}`} alt={show.photo.alt} width={1600} height={900} loading="lazy" className="block h-auto w-full" />
          </div>
          <figcaption className="mt-3 [font-family:var(--font-mono)] text-xs text-text-faint">{show.photo.caption}</figcaption>
        </figure>
      </div>

      {/* Podium */}
      <div data-podium>
        <div className="label-mono">{show.podium.heading}</div>
        <div className="mx-auto mt-8 grid max-w-[640px] grid-cols-3 items-end gap-3 md:gap-6">
          {PODIUM_LAYOUT.map(({ index, height }) => {
            const p = show.podium.places[index];
            if (!p) return <div key={index} />;
            const first = index === 0;
            return (
              <div key={p.team} data-col={index} className="flex flex-col items-center text-center">
                <span data-team className={`mb-3 font-semibold leading-tight ${first ? "text-base md:text-lg" : "text-sm md:text-base"}`}>
                  {p.team}
                </span>
                <div
                  data-block
                  className={`flex w-full items-start justify-center rounded-t-2xl border border-border-strong pt-3 ${height} ${first ? "bg-accent text-on-accent" : "bg-surface"}`}
                >
                  <span className="[font-family:var(--font-display)] text-numeral font-semibold leading-none">{p.place}</span>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-center text-base text-text-muted">{show.podium.note}</p>
        <div className="mt-8 text-center">
          <div className="label-mono">{show.podium.winnerLabel}</div>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {show.podium.winnerStack.map((s) => (
              <li key={s} className="tag">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* LinkedIn posts */}
      <div>
        <h3 className="[font-family:var(--font-heading)] text-xl md:text-2xl font-semibold leading-tight">{show.posts.heading}</h3>
        <div className="mt-8 grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
          {show.posts.items.map((post) => (
            <article key={post.url} className="card-hard flex flex-col overflow-hidden">
              <header className="flex items-start justify-between gap-3 border-b-[1.5px] border-text-main px-4 py-3">
                <div className="min-w-0">
                  <div className="font-semibold leading-tight">{post.author}</div>
                  <div className="[font-family:var(--font-mono)] text-xs text-text-faint">{post.role}</div>
                </div>
                <a href={post.url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm shrink-0" aria-label={`${show.posts.open}: ${post.author}`}>
                  ↗
                </a>
              </header>
              {post.embed && embeds ? (
                <div className="relative bg-white">
                  <span className="absolute inset-0 grid place-items-center text-sm text-neutral-400" aria-hidden="true">
                    LinkedIn…
                  </span>
                  <iframe
                    src={post.embed}
                    title={`${post.author} · LinkedIn`}
                    height={post.height}
                    loading="lazy"
                    className="relative block w-full border-0"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-4 px-6 py-6">
                  {post.quote?.map((q) => (
                    <p key={q} className="text-base leading-relaxed text-text-muted first:[font-family:var(--font-heading)] first:text-lg first:font-semibold first:leading-snug first:text-text-main">
                      {q}
                    </p>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    <a href={post.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                      {show.posts.open} <span aria-hidden="true">↗</span>
                    </a>
                    {post.embed ? (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={showEmbeds}>
                        {show.posts.embedLabel}
                      </button>
                    ) : null}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Initiatives({ initiatives }: InitiativesProps) {
  const item = initiatives.items[0];
  if (initiatives.showcase && item) {
    return (
      <section id="iniciativas" className="relative py-12 md:py-16">
        <div className="container-shell">
          <Showcase item={item} show={initiatives.showcase} />
        </div>
      </section>
    );
  }
  return null;
}
