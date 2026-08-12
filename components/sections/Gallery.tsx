'use client';

import { siteConfig } from '@/config/siteConfig';
import type { GalleryItem } from '@/config/types';
import { Picture } from '@/components/ui/Picture';
import { VideoLoop } from '@/components/ui/VideoLoop';
import { Parallax } from '@/components/ui/Parallax';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { anunciarServicoSelecionado } from '@/lib/servicoSelecionado';

/** Proporções alternadas criam o ritmo editorial assimétrico. */
const SPANS = [
  'md:col-span-5',
  'md:col-span-4 md:mt-[10%]',
  'md:col-span-3 md:mt-[22%]',
  'md:col-span-4',
  'md:col-span-4 md:mt-[8%]',
  'md:col-span-4 md:mt-[18%]',
  'md:col-span-5 md:col-start-2',
  'md:col-span-4',
  'md:col-span-3 md:mt-[12%]',
];

const PARALLAX = [6, 10, 4, 8, 5, 9, 6, 7, 5];

function Item({ item, span, amount }: { item: GalleryItem; span: string; amount: number }) {
  const { gallery } = siteConfig.sections;
  const servico = siteConfig.services.find((s) => s.slug === item.serviceSlug);

  return (
    <figure className={span}>
      <Parallax amount={amount}>
        <div className="overflow-hidden">
          {item.image ? (
            <Picture
              asset={item.image}
              sizes="(min-width: 768px) 33vw, 90vw"
              className="w-full transition-transform duration-[1200ms] hover:scale-[1.03]"
            />
          ) : item.video ? (
            <VideoLoop asset={item.video} className="w-full" />
          ) : null}
        </div>
      </Parallax>

      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t border-line pt-3">
        <span className="text-[0.65rem] uppercase tracking-[var(--tracking-label)]">
          {item.caption}
        </span>

        {servico && (
          <a
            href="#agendamento"
            onClick={() => anunciarServicoSelecionado(servico.name)}
            className="inline-flex min-h-[44px] items-center text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-grey-60 underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            {gallery.ctaLabel}
          </a>
        )}
      </figcaption>
    </figure>
  );
}

export function Gallery() {
  const { gallery } = siteConfig;
  const copy = siteConfig.sections.gallery;
  if (gallery.length === 0) return null;

  return (
    <section id="galeria" className="section-pad overflow-hidden bg-paper">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="mb-16 grid gap-8 md:grid-cols-12">
          <SectionLabel className="text-grey-60 md:col-span-3">{copy.label}</SectionLabel>
          <h2 className="text-display-sm max-w-[18ch] md:col-span-8 md:col-start-5">
            {copy.headline}
          </h2>
        </div>

        <div className="grid gap-x-6 gap-y-12 md:grid-cols-12 md:gap-x-8">
          {gallery.map((item, i) => (
            <Item
              key={item.id}
              item={item}
              span={SPANS[i % SPANS.length]}
              amount={PARALLAX[i % PARALLAX.length]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
