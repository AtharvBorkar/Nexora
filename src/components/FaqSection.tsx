import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/internships';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="faq" className="border-b border-line bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column heading */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
                FAQ
              </p>
              <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.2rem]">
                Questions students usually ask.
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.6] text-slate-muted">
                Straight answers on experience, stipends, schedules, and how
                our cohorts work.
              </p>

              <div className="mt-7 rounded-lg border border-line bg-surface p-4">
                <p className="text-[13.5px] font-medium text-ink">
                  Something else on your mind?
                </p>
                <p className="mt-1 text-[13px] leading-[1.55] text-slate-soft">
                  Write directly to our internship team at{' '}
                  <a
                    href="mailto:careers@nexorapvt.com"
                    className="underline-reveal font-medium text-accent hover:text-accent-hover"
                  >
                    careers@nexorapvt.com
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Right column accordion */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-line border-y border-line">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        type="button"
                        onClick={() => toggle(item.id)}
                        aria-expanded={isOpen}
                        aria-controls={`${item.id}-panel`}
                        id={`${item.id}-trigger`}
                        className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-accent"
                      >
                        <span className="text-[16px] font-semibold leading-[1.4] tracking-tight text-ink sm:text-[16.5px]">
                          {item.question}
                        </span>
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 ${
                            isOpen
                              ? 'border-accent bg-accent-soft text-accent'
                              : 'border-line bg-surface text-slate-soft'
                          }`}
                          aria-hidden="true"
                        >
                          {isOpen ? (
                            <Minus className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>
                    </h3>

                    {isOpen && (
                      <div
                        id={`${item.id}-panel`}
                        role="region"
                        aria-labelledby={`${item.id}-trigger`}
                        className="animate-accordion-content pb-6 pr-8 sm:pr-12"
                      >
                        <p className="text-[15px] leading-[1.68] text-slate-muted">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
