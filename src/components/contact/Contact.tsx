import type { SiteContent } from "../../types/content";
import { shortUrl } from "../../lib/format";
import { DownloadIcon } from "../shared/icons";

interface ContactProps {
  contact: SiteContent["contact"];
  ui: SiteContent["ui"]["contact"];
  onDownloadResume: () => void;
}

export function Contact({ contact, ui, onDownloadResume }: ContactProps) {
  const links = [
    { label: ui.whatsappButton, value: contact.phone, href: contact.whatsapp },
    { label: ui.linkedinButton, value: shortUrl(contact.linkedin).replace("linkedin.com/in/", "in/"), href: contact.linkedin },
    { label: "GitHub", value: shortUrl(contact.github).replace("github.com/", "@"), href: contact.github },
  ];

  return (
    <section className="relative scroll-mt-16 py-16 md:py-24" id="contato">
      <div className="container-shell">
        <div className="grid gap-6 border-t border-border-strong pt-6 md:grid-cols-[180px_1fr] md:gap-12">
          <div className="label-mono">{contact.eyebrow}</div>
          <div className="min-w-0">
            <h2 className="[font-family:var(--font-heading)] text-2xl md:text-3xl font-semibold leading-tight tracking-[-0.02em]">
              {contact.heading}
            </h2>
            <p className="mt-3 max-w-[56ch] text-base text-text-muted">{contact.message}</p>

            <a
              href={`mailto:${contact.email}`}
              className="mt-8 inline-block break-all [font-family:var(--font-heading)] text-xl md:text-2xl font-medium text-accent link-underline"
            >
              {contact.email}
            </a>

            <ul className="mt-12 grid max-w-[680px] border-t border-border-subtle sm:grid-cols-3">
              {links.map((link) => (
                <li key={link.label} className="border-b border-border-subtle sm:border-b-0 sm:border-l sm:first:border-l-0">
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener"
                    className="block py-4 transition-colors hover:text-accent sm:px-4"
                  >
                    <span className="label-mono block">{link.label}</span>
                    <span className="mt-1 block text-base text-text-main">{link.value}</span>
                  </a>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={onDownloadResume}
              className="btn btn-primary mt-12"
            >
              <DownloadIcon />
              {ui.resumeButton}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
