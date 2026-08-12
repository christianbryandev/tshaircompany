'use client';

import { siteConfig } from '@/config/siteConfig';
import { BeforeAfter } from '@/components/ui/BeforeAfter';
import { VideoLoop } from '@/components/ui/VideoLoop';
import { SectionLabel } from '@/components/ui/SectionLabel';

export function Transformations() {
  const { transformations, reviews } = siteConfig;
  if (transformations.length === 0) return null;

  const copy = siteConfig.sections.transformations;
  const quote = reviews.find((r) => r.id === copy.quoteReviewId);

  return (
    <section id="transformacoes" className="section-pad bg-ink text-paper">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="mb-16 grid gap-8 md:grid-cols-12">
          <SectionLabel className="text-grey-20 md:col-span-3">{copy.label}</SectionLabel>
          <h2 className="text-display-sm md:col-span-8 md:col-start-5 max-w-[18ch]">
            {copy.headline}
          </h2>
        </div>

        <div className="space-y-24">
          {transformations.map((pair, i) => (
            <div
              key={pair.id}
              className={`grid items-center gap-8 md:grid-cols-12 ${
                i % 2 === 1 ? 'md:[direction:rtl]' : ''
              }`}
            >
              <div className="md:col-span-6 [direction:ltr]">
                <BeforeAfter pair={pair} />
              </div>

              <div className="md:col-span-4 md:col-start-8 [direction:ltr]">
                <span className="text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-grey-20">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-display-sm mt-3">{pair.label}</h3>

                {pair.clip && (
                  <div className="mt-8 w-2/3 md:w-full">
                    <VideoLoop
                      asset={pair.clip}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {quote && (
          <figure className="mx-auto mt-28 max-w-[30ch] text-center">
            <blockquote className="text-display-sm">{quote.text}</blockquote>
            <figcaption className="mt-6 text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-grey-20">
              {quote.author}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
