import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { Hero } from '../components/Hero';
import {
  CULTURE_ITEMS,
  HIRING_STEPS,
  INTERNSHIP_ROLES,
  type InternshipRole,
} from '../data/internships';
import { Link } from '../lib/router';

interface HomePageProps {
  onSelectRole: (role: InternshipRole) => void;
  onApplyClick: () => void;
}

export function HomePage({ onSelectRole, onApplyClick }: HomePageProps) {
  return (
    <>
      <Hero onApplyClick={onApplyClick} />

      {/* Track overview preview */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                Open Positions
              </p>
              <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.25rem]">
                Five engineering tracks.
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.6] text-slate-muted">
                Choose the discipline that matches your strongest projects and
                apply directly to the team.
              </p>
            </div>

            <Link
              to="/roles"
              className="underline-reveal inline-flex shrink-0 items-center gap-1.5 self-start text-[14px] font-medium text-accent hover:text-accent-hover sm:self-auto"
            >
              Explore all roles &amp; deliverables
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {INTERNSHIP_ROLES.map((role) => (
              <article
                key={role.id}
                className="group flex flex-col justify-between rounded-lg border border-line bg-paper p-6 transition-colors duration-150 hover:border-line-strong hover:bg-surface"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-medium text-accent">
                      {role.id}
                    </span>
                    <span className="font-mono text-[11.5px] text-slate-soft">
                      {role.category}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[18px] font-semibold tracking-tight text-ink">
                    {role.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-slate-soft">
                    {role.subtitle}
                  </p>
                  <p className="mt-3 text-[14px] leading-[1.58] text-slate-muted">
                    {role.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11.5px] text-slate-soft">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {role.duration}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      Remote
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectRole(role)}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-ink transition-colors hover:text-accent"
                  >
                    Apply
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}

            {/* Sixth card: CTA to /roles */}
            <Link
              to="/roles"
              className="group flex flex-col justify-between rounded-lg border border-dashed border-line-strong bg-surface p-6 transition-colors duration-150 hover:border-accent hover:bg-accent-soft/40"
            >
              <div>
                <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                  Compare Tracks
                </p>
                <h3 className="mt-3 text-[18px] font-semibold tracking-tight text-ink">
                  Filter by stack &amp; read role deliverables
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.58] text-slate-muted">
                  Not sure whether Web Dev, Data Science, AI/ML, or Python fits
                  your background best? Inspect every role side by side.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-accent">
                View Open Roles
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* What You'll Build preview */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                What You&apos;ll Build
              </p>
              <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.25rem]">
                Practical engineering work, not busywork.
              </h2>
            </div>

            <Link
              to="/culture"
              className="underline-reveal inline-flex shrink-0 items-center gap-1.5 self-start text-[14px] font-medium text-accent hover:text-accent-hover sm:self-auto"
            >
              See how our cohorts operate
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CULTURE_ITEMS.map((item) => (
              <div
                key={item.index}
                className="flex flex-col justify-between rounded-lg border border-line bg-surface p-6"
              >
                <div>
                  <span className="font-mono text-[12px] font-medium text-accent">
                    {item.index} — {item.eyebrow}
                  </span>
                  <h3 className="mt-3 text-[18px] font-semibold leading-[1.3] tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-slate-muted">
                    {item.description}
                  </p>
                </div>
                <p className="mt-6 border-t border-line pt-3.5 font-mono text-[11.5px] text-slate-soft">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hiring process snapshot */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                Process &amp; FAQ
              </p>
              <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.25rem]">
                Three steps. Under two weeks.
              </h2>
            </div>

            <Link
              to="/process"
              className="underline-reveal inline-flex shrink-0 items-center gap-1.5 self-start text-[14px] font-medium text-accent hover:text-accent-hover sm:self-auto"
            >
              Read process &amp; FAQ
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="mt-12 grid grid-cols-1 gap-6 border-t border-line pt-10 md:grid-cols-3 md:gap-0">
            {HIRING_STEPS.map((step, idx) => (
              <li
                key={step.number}
                className={
                  idx === 0
                    ? 'md:pr-8'
                    : idx === 1
                    ? 'md:border-l md:border-line md:px-8'
                    : 'md:border-l md:border-line md:pl-8'
                }
              >
                <span className="font-mono text-[12px] font-medium text-accent">
                  {step.label}
                </span>
                <h3 className="mt-2.5 text-[17.5px] font-semibold tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 font-mono text-[12px] text-slate-soft">
                  {step.timeframe}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
