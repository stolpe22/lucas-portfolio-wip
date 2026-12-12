import type { SiteContent } from "../../types/content";
import type { GithubRepo } from "../../types/github";
import { Section } from "../shared/SectionHead";
import { ArrowUpRightIcon } from "../shared/icons";

interface ProjectsProps {
  projects: SiteContent["projects"];
  repos: GithubRepo[];
  ui: SiteContent["ui"]["projects"];
}

interface ProjectRowProps {
  project: SiteContent["projects"]["items"][number];
  repos: GithubRepo[];
  index: number;
  ui: SiteContent["ui"]["projects"];
}

function ProjectRow({ project, repos, index, ui }: ProjectRowProps) {
  const match = repos.find((repo) => {
    const haystack = `${repo.name} ${repo.description || ""}`.toLowerCase();
    return project.matchKeywords.some((keyword) => haystack.includes(keyword));
  });
  const isPublic = project.visibility === "public";

  return (
    <article
      data-project
      className="group grid gap-3 border-b border-border-subtle py-12 md:grid-cols-[96px_1fr] md:gap-6 md:px-3"
    >
      <div
        data-project-num
        className="[font-family:var(--font-display)] text-3xl font-semibold leading-none text-accent/20 transition-colors duration-500 group-hover:text-accent md:text-numeral"
      >
        {String(index + 1).padStart(2, "0")}
      </div>
      <div data-project-body>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 data-project-title className="[font-family:var(--font-heading)] text-xl md:text-2xl font-semibold leading-tight">
            {project.name}
          </h3>
          {project.links?.length ? null : (
            <span
              className={`[font-family:var(--font-mono)] text-xs uppercase tracking-wider ${
                isPublic ? "text-status-live" : "text-text-faint"
              }`}
            >
              {isPublic ? ui.publicLabel : ui.privateLabel}
            </span>
          )}
        </div>
        <div className="mt-1 text-base text-text-faint">{project.subtitle}</div>
        <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-text-muted">{project.description}</p>
        {project.tech.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <span
              key={t}
              data-tech
              className="tag text-text-muted transition-colors group-hover:text-text-main"
            >
              {t}
            </span>
          ))}
        </div>
        ) : null}
        {project.links?.length ? (
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {project.links.map((link) => (
              <a
                key={link.href}
                className="group/link inline-flex items-center gap-2 text-sm font-medium text-accent link-underline"
                href={link.href}
                target="_blank"
                rel="noopener"
              >
                {link.label} <ArrowUpRightIcon />
              </a>
            ))}
          </div>
        ) : isPublic && match ? (
          <a
            className="group/link mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent link-underline"
            href={match.html_url}
            target="_blank"
            rel="noopener"
          >
            {ui.viewCode} <ArrowUpRightIcon />
          </a>
        ) : null}
      </div>
    </article>
  );
}

/** Personal projects, one numbered row each. */
export function Projects({ projects, repos, ui }: ProjectsProps) {
  return (
    <Section id="projetos" config={projects.sectionHead}>
      <div>
        {projects.items.map((project, index) => (
          <ProjectRow key={project.name} project={project} repos={repos} index={index} ui={ui} />
        ))}
      </div>
    </Section>
  );
}
