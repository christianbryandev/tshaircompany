'use client';

import { useEffect, useState } from 'react';
import { Logo } from '@/components/ui/Logo';
import { siteConfig } from '@/config/siteConfig';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const onDark = !scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled ? 'bg-paper text-ink' : 'bg-transparent text-paper'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 md:px-10">
          <a
            href="#top"
            aria-label={siteConfig.brand.name}
            className="inline-flex min-h-[44px] items-center"
          >
            <Logo variant={onDark ? 'white' : 'black'} className="h-7 w-auto md:h-8" priority />
          </a>

          <nav className="hidden items-center gap-10 md:flex">
            {siteConfig.sections.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[0.65rem] uppercase tracking-[var(--tracking-label)] opacity-70 transition-opacity hover:opacity-100"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#agendamento"
              className={`min-h-[44px] border px-6 text-[0.65rem] uppercase leading-[44px] tracking-[var(--tracking-label)] transition-colors ${
                onDark
                  ? 'border-paper hover:bg-paper hover:text-ink'
                  : 'border-ink hover:bg-ink hover:text-paper'
              }`}
            >
              {siteConfig.sections.ctaLabelShort}
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={siteConfig.sections.menuOpenLabel}
            className="flex h-11 w-11 flex-col items-end justify-center gap-[6px] md:hidden"
          >
            <span className="block h-px w-7 bg-current" />
            <span className="block h-px w-5 bg-current" />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-ink px-6 py-5 text-paper">
          <div className="flex items-center justify-between">
            <Logo variant="white" className="h-7 w-auto" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={siteConfig.sections.menuCloseLabel}
              className="flex h-11 w-11 items-center justify-center text-2xl"
            >
              ×
            </button>
          </div>

          <nav className="flex flex-1 flex-col justify-center gap-6">
            {siteConfig.sections.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-display-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href="#agendamento"
            onClick={() => setOpen(false)}
            className="flex min-h-[56px] items-center justify-center bg-paper text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-ink"
          >
            {siteConfig.sections.ctaLabel}
          </a>
        </div>
      )}
    </>
  );
}
