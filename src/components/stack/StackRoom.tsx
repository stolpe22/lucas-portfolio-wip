import type { SiteContent } from "../../types/content";
import { LogoTrail } from "./LogoTrail";
import type { Tech } from "./techs";

interface StackRoomProps {
  skills: SiteContent["skills"];
  ui: SiteContent["ui"]["tour"];
  techs: Tech[];
}

/** Stack screen: the logo-trail playground, then the skills grouped by area. */
export function StackRoom({ skills, ui, techs }: StackRoomProps) {
  return (
    <section id="stack" className="relative pb-16 md:pb-24">
      <div className="container-shell">
        <div className="grid gap-6 pt-2 md:grid-cols-[180px_1fr] md:gap-12">
          <div className="label-mono">{skills.sectionHead.eyebrow}</div>
          <div className="mb-8 max-w-[680px]">
            <h2 className="[font-family:var(--font-heading)] text-2xl md:text-3xl font-semibold leading-[1.05] tracking-[-0.02em]">
              {skills.sectionHead.heading}
            </h2>
            {skills.sectionHead.subheading ? <p className="mt-3 text-base text-text-muted">{skills.sectionHead.subheading}</p> : null}
          </div>
        </div>
      </div>

      <LogoTrail key={techs.map((t) => t.name).join("|")} techs={techs} hint={ui.stackHint} mouseHint={ui.stackMouse} touchHint={ui.stackTouch} />

      <div className="container-shell mt-16">
        <div className="grid gap-6 md:grid-cols-[180px_1fr] md:gap-12">
          <div />
          <dl className="border-t-[1.5px] border-text-main">
            {skills.groups.map((group) => (
              <div key={group.category} className="grid gap-1 border-b border-border-subtle py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
                <dt className="text-base font-semibold text-text-main">{group.category}</dt>
                <dd className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span key={item} className="tag text-text-muted">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
