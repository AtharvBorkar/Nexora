import { HIRING_STEPS } from '../data/internships';

interface ProcessSectionProps {
  onApplyClick: () => void;
}

export function ProcessSection({ onApplyClick }: ProcessSectionProps) {
  return (
    <section id="process" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
              Hiring Process
            </p>
            <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.35rem]">
              Three steps. No trick puzzles.
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-slate-muted">
              From submitting your resume to getting a clear decision usually
              takes under two weeks.
            </p>
          </div>

          <button
            type="button"
            onClick={onApplyClick}
            className="underline-reveal self-start text-[14px] font-medium text-accent hover:text-accent-hover lg:self-auto"
          >
            Start your application →
          </button>
        </div>

        {/* 3-step crisp timeline */}
        <ol className="mt-14 grid grid-cols-1 gap-8 border-t border-line pt-10 md:grid-cols-3 md:gap-0">
          {HIRING_STEPS.map((step, idx) => (
            <li
              key={step.number}
              className={`flex flex-col justify-between ${
                idx === 0
                  ? 'md:pr-8'
                  : idx === 1
                  ? 'md:border-l md:border-line md:px-8'
                  : 'md:border-l md:border-line md:pl-8'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12.5px] font-medium text-accent">
                    {step.label}
                  </span>
                </div>
                <h3 className="mt-4 text-[18.5px] font-semibold leading-[1.3] tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.62] text-slate-muted">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-line pt-4">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <span className="font-mono text-[12px] text-slate-soft">
                  {step.timeframe}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
