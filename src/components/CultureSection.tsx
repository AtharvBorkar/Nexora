import { CULTURE_ITEMS } from '../data/internships';

export function CultureSection() {
  const [featured, second, third] = CULTURE_ITEMS;

  return (
    <section id="culture" className="border-b border-line bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        {/* Section header */}
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
            What You&apos;ll Actually Do
          </p>
          <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.35rem]">
            Practical engineering work, not busywork.
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-slate-muted">
            Internships are only worth your semester if you leave writing better
            code than when you started. Here is how our cohorts actually operate.
          </p>
        </div>

        {/* Asymmetric editorial grid (1 wide + 2 below) */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Featured full-width split card */}
          <article className="overflow-hidden rounded-lg border border-line bg-surface lg:col-span-12">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="overflow-hidden bg-subtle lg:col-span-7">
                <img
                  src={featured.image}
                  alt={featured.alt}
                  className="aspect-[16/10] h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-medium text-accent">
                      {featured.index} — {featured.eyebrow}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[1.5rem] font-semibold leading-[1.2] tracking-tight text-ink sm:text-[1.65rem]">
                    {featured.title}
                  </h3>
                  <p className="mt-3.5 text-[15px] leading-[1.65] text-slate-muted">
                    {featured.description}
                  </p>
                </div>

                <div className="mt-8 border-t border-line pt-4">
                  <p className="font-mono text-[12px] text-slate-soft">
                    {featured.detail}
                  </p>
                </div>
              </div>
            </div>
          </article>

          {/* Two side-by-side editorial cards */}
          {[second, third].map((item) => (
            <article
              key={item.index}
              className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface lg:col-span-6"
            >
              <div className="overflow-hidden bg-subtle">
                <img
                  src={item.image}
                  alt={item.alt}
                  className="aspect-[16/10] w-full object-cover object-center"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  <span className="font-mono text-[12px] font-medium text-accent">
                    {item.index} — {item.eyebrow}
                  </span>
                  <h3 className="mt-3 text-[1.25rem] font-semibold leading-[1.25] tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.62] text-slate-muted">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 border-t border-line pt-3.5">
                  <p className="font-mono text-[12px] text-slate-soft">
                    {item.detail}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
