import { useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { RolesSection } from '../components/RolesSection';
import {
  INTERNSHIP_ROLES,
  type InternshipRole,
  type TrackFilter,
} from '../data/internships';
import { Link } from '../lib/router';

interface RolesPageProps {
  onSelectRole: (role: InternshipRole) => void;
}

export function RolesPage({ onSelectRole }: RolesPageProps) {
  const [activeFilter, setActiveFilter] = useState<TrackFilter>('All');

  return (
    <>
      {/* Page Header */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
              Open Roles · 2026–27 Intake
            </p>
            <h1 className="mt-3 text-[2.25rem] font-bold leading-[1.08] tracking-tightest text-ink sm:text-[3rem]">
              Pick the track you want to build in.
            </h1>
            <p className="mt-4 text-[16px] leading-[1.65] text-slate-muted sm:text-[17px]">
              All five roles are paid internships with direct senior mentorship.
              Expand any track to inspect expected deliverables and tech stack
              before submitting your resume.
            </p>
          </div>

          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                Openings
              </dt>
              <dd className="mt-1 text-[15px] font-semibold text-ink">
                {INTERNSHIP_ROLES.length} tracks
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                Duration
              </dt>
              <dd className="mt-1 text-[15px] font-semibold text-ink">
                3–6 months
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                Format
              </dt>
              <dd className="mt-1 text-[15px] font-semibold text-ink">
                Remote / Hybrid
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                Compensation
              </dt>
              <dd className="mt-1 text-[15px] font-semibold text-ink">
                Paid + cert
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <RolesSection
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onSelectRole={onSelectRole}
        showDeliverables
      />

      {/* Track guidance band */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-8 rounded-lg border border-line bg-surface p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                Track Guidance
              </p>
              <h2 className="mt-2 text-[1.4rem] font-bold tracking-tight text-ink sm:text-[1.6rem]">
                Unsure which role fits your projects?
              </h2>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-slate-muted">
                Apply to the single track where your strongest work lives, and
                mention a second interest in the notes field. Our engineers
                review across tracks automatically.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/process"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line-strong bg-paper px-4 text-[13.5px] font-medium text-ink transition-colors hover:border-ink"
              >
                Read Process &amp; FAQ
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a
                href="mailto:careers@nexorapvt.com"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-accent-hover"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Ask the team
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
