import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/internships';
import { Link } from '../lib/router';

interface HeroProps {
  onApplyClick?: () => void;
}

export function Hero({ onApplyClick }: HeroProps) {
  return (
    <section className="border-b border-line bg-paper">
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left-aligned editorial copy */}
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1">
              <span
                className="h-1.5 w-1.5 rounded-full bg-accent"
                aria-hidden="true"
              />
              <span className="font-mono text-[11.5px] font-medium uppercase tracking-wider text-slate-muted">
                Tech Internships · 2026–27 Intake
              </span>
            </div>

            <h1 className="max-w-2xl text-[2.5rem] font-bold leading-[1.06] tracking-tightest text-ink sm:text-[3.35rem] lg:text-[3.75rem]">
              Build real software before you graduate.
            </h1>

            <p className="mt-6 max-w-xl text-[16.5px] leading-[1.62] text-slate-muted sm:text-[17.5px]">
              Join Nexora Private Limited as a paid engineering intern. You will
              pair with senior developers, ship production code weekly, and own
              features across web, data, AI/ML, and Python systems.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                to="/roles"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-[14.5px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover"
              >
                View Open Roles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to="/process"
                className="underline-reveal inline-flex items-center gap-1.5 text-[14.5px] font-medium text-ink transition-colors hover:text-accent"
              >
                How hiring works
                <ArrowDownRight className="h-4 w-4 text-slate-soft" aria-hidden="true" />
              </Link>

              {onApplyClick && (
                <button
                  type="button"
                  onClick={onApplyClick}
                  className="underline-reveal inline-flex items-center gap-1.5 text-[14.5px] font-medium text-slate-muted transition-colors hover:text-ink"
                >
                  Quick apply
                </button>
              )}
            </div>

            {/* Minimal hairline metadata strip */}
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                  Tracks
                </dt>
                <dd className="mt-1 text-[15px] font-semibold tracking-tight text-ink">
                  5 open roles
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                  Duration
                </dt>
                <dd className="mt-1 text-[15px] font-semibold tracking-tight text-ink">
                  3–6 months
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                  Stipend
                </dt>
                <dd className="mt-1 text-[15px] font-semibold tracking-tight text-ink">
                  Paid + cert
                </dd>
              </div>
            </dl>
          </div>

          {/* Right asymmetric visual */}
          <div className="lg:col-span-5">
            <div className="relative">
              <div className="overflow-hidden rounded-lg border border-line bg-subtle">
                <img
                  src={HERO_IMAGE.src}
                  alt={HERO_IMAGE.alt}
                  className="aspect-[4/3] w-full object-cover object-center sm:aspect-[5/4] lg:aspect-[4/4.3]"
                  loading="eager"
                />
              </div>

              {/* Clean floating badge */}
              <div className="absolute -bottom-3.5 left-4 right-4 flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-3.5 py-2.5 sm:left-5 sm:right-auto">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[12px] font-medium text-ink">
                    Cohorts Open • Remote &amp; Hybrid
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-6 text-[12.5px] text-slate-soft">
              Rolling applications reviewed directly by our engineering leads.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
