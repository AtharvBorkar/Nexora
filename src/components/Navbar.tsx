import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useRouter } from '../lib/router';

interface NavbarProps {
  onApplyClick: () => void;
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Roles', to: '/roles' },
  { label: "What You'll Build", to: '/culture' },
  { label: 'Process & FAQ', to: '/process' },
];

export function Navbar({ onApplyClick }: NavbarProps) {
  const { pathname } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);

  const handleMobileLink = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-paper/95 backdrop-blur-sm border-b border-line'
          : 'bg-paper border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Wordmark */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-ink focus-visible:rounded-sm"
          aria-label="Nexora Private Limited home"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-ink text-paper transition-colors duration-200 group-hover:bg-accent"
            aria-hidden="true"
          >
            <svg
              width="14"
              height="14"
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
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              Nexora
            </span>
            <span className="hidden text-[13px] font-normal text-slate-soft sm:inline">
              Private Limited
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`relative text-[14px] font-medium transition-colors duration-150 ${
                  active
                    ? 'text-accent'
                    : 'underline-reveal text-slate-muted hover:text-ink'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    className="absolute -bottom-[2px] left-0 right-0 h-[1.5px] bg-accent"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onApplyClick}
            className="hidden h-9 items-center justify-center rounded-md bg-accent px-4 text-[13.5px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover md:inline-flex"
          >
            Apply Now
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-line-strong md:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-line bg-paper md:hidden">
          <nav
            className="mx-auto flex max-w-6xl flex-col px-5 py-4"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={handleMobileLink}
                  aria-current={active ? 'page' : undefined}
                  className={`border-b border-line py-3 text-[15px] font-medium transition-colors ${
                    active
                      ? 'text-accent'
                      : 'text-ink hover:text-accent'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onApplyClick();
              }}
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-md bg-accent px-4 text-[14px] font-medium text-white transition-colors hover:bg-accent-hover"
            >
              Apply Now
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
