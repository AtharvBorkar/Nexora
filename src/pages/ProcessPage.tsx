import { FaqSection } from '../components/FaqSection';
import { ProcessSection } from '../components/ProcessSection';
import { APPLICATION_TIPS } from '../data/internships';
import { Link } from '../lib/router';

interface ProcessPageProps {
  onApplyClick: () => void;
}

export function ProcessPage({ onApplyClick }: ProcessPageProps) {
  return (
    <>
      {/* Page Header */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
              Process &amp; FAQ
            </p>
            <h1 className="mt-3 text-[2.25rem] font-bold leading-[1.08] tracking-tightest text-ink sm:text-[3rem]">
              Transparent hiring, straight answers.
            </h1>
            <p className="mt-4 text-[16px] leading-[1.65] text-slate-muted sm:text-[17px]">
              We skip whiteboard riddles and endless rounds. Here is exactly
              what happens after you submit your resume, plus answers to the
              questions students ask most often.
            </p>
          </div>
        </div>
      </section>

      <ProcessSection onApplyClick={onApplyClick} />

      {/* What makes a strong application */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                Application Tips
              </p>
              <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.25rem]">
                What our engineers look for.
              </h2>
            </div>

            <Link
              to="/roles"
              className="underline-reveal self-start text-[14px] font-medium text-accent hover:text-accent-hover sm:self-auto"
            >
              Review open tracks →
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {APPLICATION_TIPS.map((tip) => (
              <div
                key={tip.index}
                className="rounded-lg border border-line bg-surface p-6"
              >
                <span className="font-mono text-[12px] font-medium text-accent">
                  {tip.index}
                </span>
                <h3 className="mt-3 text-[17.5px] font-semibold tracking-tight text-ink">
                  {tip.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-slate-muted">
                  {tip.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqSection />
    </>
  );
}
