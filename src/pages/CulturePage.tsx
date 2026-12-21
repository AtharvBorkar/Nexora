import { ArrowRight } from 'lucide-react';
import { CultureSection } from '../components/CultureSection';
import { ENGINEERING_PRACTICES, WEEKLY_RHYTHM } from '../data/internships';
import { Link } from '../lib/router';

interface CulturePageProps {
  onApplyClick: () => void;
}

export function CulturePage({ onApplyClick }: CulturePageProps) {
  return (
    <>
      {/* Page Header */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
              What You&apos;ll Build
            </p>
            <h1 className="mt-3 text-[2.25rem] font-bold leading-[1.08] tracking-tightest text-ink sm:text-[3rem]">
              Real production engineering from week two.
            </h1>
            <p className="mt-4 text-[16px] leading-[1.65] text-slate-muted sm:text-[17px]">
              We structure every internship cohort around shipping small,
              meaningful improvements with close mentorship — so you leave with
              work you can genuinely explain in future interviews.
            </p>
          </div>
        </div>
      </section>

      <CultureSection />

      {/* Weekly cadence */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="max-w-xl">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
              Cohort Cadence
            </p>
            <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.25rem]">
              How a typical week feels.
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-slate-muted">
              Predictable rhythms keep remote and hybrid interns aligned while
              respecting university lecture and exam schedules.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-line pt-10 md:grid-cols-3 md:gap-0">
            {WEEKLY_RHYTHM.map((item, idx) => (
              <div
                key={item.day}
                className={
                  idx === 0
                    ? 'md:pr-8'
                    : idx === 1
                    ? 'md:border-l md:border-line md:px-8'
                    : 'md:border-l md:border-line md:pl-8'
                }
              >
                <span className="font-mono text-[12px] font-medium text-accent">
                  {item.day}
                </span>
                <h3 className="mt-3 text-[18.5px] font-semibold tracking-tight text-ink">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.62] text-slate-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Engineering habits */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                Day-to-Day Practices
              </p>
              <h2 className="mt-2.5 text-[1.9rem] font-bold leading-[1.14] tracking-tighter text-ink sm:text-[2.1rem]">
                Habits you will take into every team after this.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-slate-muted">
                Every intern works inside the same repositories, review culture,
                and documentation workflows as full-time engineers.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/roles"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  Browse Open Roles
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={onApplyClick}
                  className="underline-reveal text-[13.5px] font-medium text-ink hover:text-accent"
                >
                  Apply directly →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              {ENGINEERING_PRACTICES.map((practice, index) => (
                <div
                  key={practice.label}
                  className="rounded-lg border border-line bg-surface p-6"
                >
                  <span className="font-mono text-[11.5px] font-medium text-accent">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2.5 text-[16.5px] font-semibold tracking-tight text-ink">
                    {practice.label}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-slate-muted">
                    {practice.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
