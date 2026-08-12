'use client';

import { useCallback, useEffect, useState } from 'react';
import { siteConfig } from '@/config/siteConfig';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { useReducedMotion } from '@/lib/useReducedMotion';

const ROTATION_MS = 7000;

export function Reviews() {
  const featured = siteConfig.reviews.filter((r) => r.featured);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  const total = featured.length;

  const go = useCallback(
    (delta: number) => {
      if (total === 0) return;
      setIndex((i) => (i + delta + total) % total);
    },
    [total],
  );

  useEffect(() => {
    if (reduced || paused || total < 2) return;
    const id = setInterval(() => go(1), ROTATION_MS);
    return () => clearInterval(id);
  }, [reduced, paused, total, go]);

  if (total === 0) return null;

  const review = featured[index];
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="avaliacoes"
      className="section-pad bg-paper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <SectionLabel className="text-grey-60">{siteConfig.sections.reviews.label}</SectionLabel>

        <figure className="mt-16 min-h-[16rem] md:min-h-[20rem]">
          <blockquote
            key={review.id}
            className="text-display-sm max-w-[22ch] animate-[fadeIn_600ms_ease-out]"
          >
            {review.text}
          </blockquote>
          <figcaption className="mt-8 text-[0.65rem] uppercase tracking-[var(--tracking-label)] text-grey-60">
            {review.author}
          </figcaption>
        </figure>

        <div className="mt-12 flex items-center gap-8 border-t border-line pt-6">
          <span className="text-[0.65rem] uppercase tracking-[var(--tracking-label)] text-grey-60">
            {pad(index + 1)} / {pad(total)}
          </span>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={siteConfig.sections.reviews.prevLabel}
              className="flex h-11 w-11 items-center justify-center text-grey-60 transition-colors hover:text-ink"
            >
              <span className="block h-px w-6 bg-current" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={siteConfig.sections.reviews.nextLabel}
              className="flex h-11 w-11 items-center justify-center text-grey-60 transition-colors hover:text-ink"
            >
              <span className="block h-px w-10 bg-current" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
