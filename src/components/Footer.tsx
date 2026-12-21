import { ArrowRight, Github, Linkedin, Mail } from 'lucide-react';
import { Link } from '../lib/router';

interface FooterProps {
  onApplyClick: () => void;
}

export function Footer({ onApplyClick }: FooterProps) {
  return (
    <footer className="bg-surface">
      {/* Compact bottom CTA strip */}
      <div className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-wider text-accent">
              Ready to build?
            </p>
            <h2 className="mt-1.5 text-[1.55rem] font-bold tracking-tight text-ink sm:text-[1.85rem]">
              Applications take about three minutes.
            </h2>
          </div>

          <button
            type="button"
            onClick={onApplyClick}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-5 text-[14.5px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover"
          >
            Apply for an Internship
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main minimal footer */}
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-ink text-paper"
                aria-hidden="true"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2.5 11.5V2.5H4.6L9.4 8.7V2.5H11.5V11.5H9.4L4.6 5.3V11.5H2.5Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span className="text-[14.5px] font-semibold tracking-tight text-ink">
                Nexora Private Limited
              </span>
            </div>
            <p className="mt-2 text-[13px] text-slate-soft">
              Engineering &amp; Technical Internships — Remote &amp; Hybrid
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="mailto:careers@nexorapvt.com"
              className="underline-reveal inline-flex items-center gap-1.5 text-[13.5px] font-medium text-slate-muted transition-colors hover:text-ink"
            >
              <Mail className="h-4 w-4 text-slate-soft" aria-hidden="true" />
              careers@nexorapvt.com
            </a>

            <div className="flex items-center gap-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Nexora Private Limited on GitHub"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-paper text-slate-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Nexora Private Limited on LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-paper text-slate-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-line pt-6 text-[12.5px] text-slate-soft sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Nexora Private Limited. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/" className="hover:text-ink">
              Home
            </Link>
            <Link to="/roles" className="hover:text-ink">
              Open Roles
            </Link>
            <Link to="/culture" className="hover:text-ink">
              What You&apos;ll Build
            </Link>
            <Link to="/process" className="hover:text-ink">
              Process &amp; FAQ
            </Link>
            <a href="/admin" className="font-mono text-[11.5px] hover:text-accent">
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
