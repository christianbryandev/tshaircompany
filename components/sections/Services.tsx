'use client';

import { siteConfig } from '@/config/siteConfig';
import type { Service } from '@/config/types';
import { Picture } from '@/components/ui/Picture';
import { VideoLoop } from '@/components/ui/VideoLoop';
import { Reveal } from '@/components/ui/Reveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { anunciarServicoSelecionado } from '@/lib/servicoSelecionado';

/**
 * Sem isto a lista de serviços é só vitrine: a visitante vê o trabalho, se
 * interessa, e precisa rolar de volta procurando onde agendar.
 *
 * A moldura preenche da esquerda para a direita no hover e o texto inverte —
 * o mesmo gesto do botão do hero, para os dois lerem como a mesma marca.
 */
function ServiceCta({ service, tone = 'ink' }: { service: Service; tone?: 'ink' | 'paper' }) {
  const escuro = tone === 'ink';

  return (
    <a
      href="#agendamento"
      onClick={() => anunciarServicoSelecionado(service.name)}
      className={`group relative mt-8 inline-flex min-h-[56px] items-center gap-6 overflow-hidden border px-8 text-[0.65rem] uppercase tracking-[var(--tracking-label)] transition-colors duration-500 ${
        escuro
          ? 'border-ink text-ink hover:text-paper'
          : 'border-paper text-paper hover:text-ink'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 ${
          escuro ? 'bg-ink' : 'bg-paper'
        }`}
      />
      <span className="relative">{siteConfig.sections.services.serviceCtaLabel}</span>
      <span
        aria-hidden="true"
        className="relative block h-px w-8 bg-current transition-all duration-500 group-hover:w-12"
      />
    </a>
  );
}

function ServiceQuote({ service }: { service: Service }) {
  const review = siteConfig.reviews.find((r) => r.id === service.quoteReviewId);
  if (!review) return null;

  return (
    <figure className="mt-8 border-t border-line pt-6">
      <blockquote className="max-w-[34ch] font-[family-name:var(--font-display)] text-lg italic leading-snug">
        {review.text}
      </blockquote>
      <figcaption className="mt-3 text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-grey-60">
        {review.author}
      </figcaption>
    </figure>
  );
}

function FeaturedService({ service }: { service: Service }) {
  const hasMedia = Boolean(service.image || service.video);

  return (
    <div data-service={service.slug} className="grid gap-10 border-t border-line pt-12 md:grid-cols-12">
      {hasMedia && (
        <div className="md:col-span-5">
          {service.image ? (
            <Picture
              asset={service.image}
              sizes="(min-width: 768px) 40vw, 90vw"
              className="w-full transition-transform duration-[1200ms] hover:scale-[1.03]"
            />
          ) : (
            service.video && (
              <VideoLoop asset={service.video} className="w-full" />
            )
          )}
        </div>
      )}

      <div className={hasMedia ? 'md:col-span-6 md:col-start-7' : 'md:col-span-9'}>
        <span className="text-[0.65rem] uppercase tracking-[var(--tracking-label)] text-grey-60">
          {service.number}
        </span>
        <Reveal className="reveal-mask">
          <h3 className="text-display mt-4">{service.name}</h3>
        </Reveal>
        <p className="mt-6 max-w-[38ch] text-sm leading-relaxed text-grey-60">
          {service.description}
        </p>
        <ServiceQuote service={service} />
        <ServiceCta service={service} />
      </div>
    </div>
  );
}

function StandardService({ service, index }: { service: Service; index: number }) {
  const hasMedia = Boolean(service.image || service.video);
  const offset = index % 2 === 1;

  return (
    <div
      data-service={service.slug}
      className={`grid gap-8 border-t border-line pt-10 md:grid-cols-12 ${
        offset ? 'md:pl-[8%]' : ''
      }`}
    >
      <div className="md:col-span-1">
        <span className="text-[0.65rem] uppercase tracking-[var(--tracking-label)] text-grey-60">
          {service.number}
        </span>
      </div>

      <div className={hasMedia ? 'md:col-span-5' : 'md:col-span-8'}>
        <Reveal className="reveal-mask">
          <h3 className={hasMedia ? 'text-display-sm' : 'text-display'}>{service.name}</h3>
        </Reveal>
        <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-grey-60">
          {service.description}
        </p>
        <ServiceQuote service={service} />
        <ServiceCta service={service} />
      </div>

      {hasMedia && (
        <div className="md:col-span-5 md:col-start-8">
          {service.image ? (
            <Picture
              asset={service.image}
              sizes="(min-width: 768px) 40vw, 90vw"
              className="w-full transition-transform duration-[1200ms] hover:scale-[1.03]"
            />
          ) : (
            service.video && (
              <VideoLoop asset={service.video} className="w-full" />
            )
          )}
        </div>
      )}
    </div>
  );
}

export function Services() {
  const { services } = siteConfig;
  if (services.length === 0) return null;

  const copy = siteConfig.sections.services;
  const featured = services.filter((s) => s.featured);
  const rest = services.filter((s) => !s.featured);

  return (
    <section id="servicos" className="section-pad bg-paper">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="mb-16 grid gap-8 md:grid-cols-12">
          <SectionLabel className="text-grey-60 md:col-span-3">{copy.label}</SectionLabel>
          <h2 className="text-display-sm max-w-[16ch] md:col-span-8 md:col-start-5">
            {copy.headline}
          </h2>
        </div>

        <div className="space-y-16">
          {featured.map((s) => (
            <FeaturedService key={s.slug} service={s} />
          ))}
          {rest.map((s, i) => (
            <StandardService key={s.slug} service={s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
