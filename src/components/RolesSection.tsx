import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Clock, MapPin } from 'lucide-react';
import {
  INTERNSHIP_ROLES,
  TRACK_FILTERS,
  type InternshipRole,
  type TrackFilter,
} from '../data/internships';

interface RolesSectionProps {
  activeFilter: TrackFilter;
  onFilterChange: (filter: TrackFilter) => void;
  onSelectRole: (role: InternshipRole) => void;
  showDeliverables?: boolean;
}

export function RolesSection({
  activeFilter,
  onFilterChange,
  onSelectRole,
  showDeliverables = false,
}: RolesSectionProps) {
  const [expandedRoleId, setExpandedRoleId] = useState<string | null>(
    showDeliverables ? INTERNSHIP_ROLES[0].id : null
  );

  const filteredRoles =
    activeFilter === 'All'
      ? INTERNSHIP_ROLES
      : INTERNSHIP_ROLES.filter((role) => role.category === activeFilter);

  const toggleDeliverables = (roleId: string) => {
    setExpandedRoleId((current) => (current === roleId ? null : roleId));
  };

  return (
    <section id="roles" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        {/* Section header + filters */}
        <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
              Open Positions
            </p>
            <h2 className="mt-2.5 text-[2rem] font-bold leading-[1.12] tracking-tighter text-ink sm:text-[2.35rem]">
              Five engineering tracks.
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-slate-muted">
              Pick the track closest to what you enjoy building. Click any row
              to start your application pre-filled for that role.
            </p>
          </div>

          {/* Filter pills */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter internship roles by track"
          >
            {TRACK_FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              const count =
                filter === 'All'
                  ? INTERNSHIP_ROLES.length
                  : INTERNSHIP_ROLES.filter((r) => r.category === filter).length;

              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onFilterChange(filter)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'border-accent bg-accent text-white'
                      : 'border-line bg-paper text-slate-muted hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <span>{filter}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      isActive ? 'text-white/80' : 'text-slate-soft'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial horizontal rows */}
        <div className="divide-y divide-line border-b border-line">
          {filteredRoles.map((role) => {
            const isExpanded = showDeliverables && expandedRoleId === role.id;

            return (
              <div
                key={role.id}
                onClick={() =>
                  showDeliverables ? toggleDeliverables(role.id) : onSelectRole(role)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (showDeliverables) {
                      toggleDeliverables(role.id);
                    } else {
                      onSelectRole(role);
                    }
                  }
                }}
                role="button"
                tabIndex={0}
                aria-expanded={showDeliverables ? isExpanded : undefined}
                aria-label={
                  showDeliverables
                    ? `${isExpanded ? 'Hide' : 'View'} deliverables for ${role.title} (${role.subtitle}), role ID ${role.id}`
                    : `Apply for ${role.title} (${role.subtitle}), role ID ${role.id}`
                }
                className="group cursor-pointer py-7 transition-colors duration-150 hover:bg-paper/80 sm:px-4 sm:-mx-4"
              >
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
                  {/* Col 1: ID + Title */}
                  <div className="lg:col-span-4">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[12px] font-medium text-accent">
                        {role.id}
                      </span>
                      <span className="text-line-strong" aria-hidden="true">
                        /
                      </span>
                      <span className="font-mono text-[11.5px] text-slate-soft">
                        {role.category}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-[19px] font-semibold tracking-tight text-ink transition-colors duration-150 group-hover:text-accent">
                      {role.title}
                    </h3>
                    <p className="mt-0.5 text-[13.5px] text-slate-soft">
                      {role.subtitle}
                    </p>
                  </div>

                  {/* Col 2: Summary + stack tags */}
                  <div className="lg:col-span-5">
                    <p className="text-[14.5px] leading-[1.58] text-slate-muted">
                      {role.summary}
                    </p>
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {role.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-[11.5px] text-slate-muted transition-colors duration-150 group-hover:border-line-strong group-hover:bg-surface"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    {showDeliverables && (
                      <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11.5px] text-accent">
                        {isExpanded ? (
                          <>
                            Hide deliverables
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        ) : (
                          <>
                            View deliverables &amp; commitment
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Col 3: Meta + Apply CTA */}
                  <div className="flex flex-row items-center justify-between gap-4 border-t border-line pt-4 lg:col-span-3 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="flex flex-col gap-1 lg:items-end">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-slate-muted">
                        <Clock className="h-3.5 w-3.5 text-slate-soft" aria-hidden="true" />
                        {role.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-slate-soft">
                        <MapPin className="h-3.5 w-3.5 text-slate-soft" aria-hidden="true" />
                        {role.location}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRole(role);
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-[13px] font-medium text-ink transition-colors duration-150 group-hover:border-accent group-hover:bg-accent group-hover:text-white"
                    >
                      Apply
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div
                    className="animate-accordion-content mt-6 rounded-lg border border-line bg-paper p-5 lg:ml-[33.333%]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                      <p className="font-mono text-[11.5px] font-medium uppercase tracking-wider text-accent">
                        What you will ship
                      </p>
                      <span className="font-mono text-[11.5px] text-slate-soft">
                        {role.commitment}
                      </span>
                    </div>
                    <ul className="mt-3.5 space-y-2.5 text-[14px] leading-[1.58] text-slate-muted">
                      {role.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom note */}
        <div className="mt-6 flex flex-col gap-2 text-[13.5px] text-slate-soft sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing <span className="font-mono text-ink">{filteredRoles.length}</span>{' '}
            of <span className="font-mono text-ink">{INTERNSHIP_ROLES.length}</span>{' '}
            open internship tracks.
          </p>
          <p>
            Not sure which track fits best? Email{' '}
            <a
              href="mailto:careers@nexorapvt.com"
              className="underline-reveal font-medium text-ink hover:text-accent"
            >
              careers@nexorapvt.com
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
