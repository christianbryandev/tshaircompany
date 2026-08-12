'use client';

import { siteConfig } from '@/config/siteConfig';
import { anosCompletosDesde } from '@/lib/tempo';
import { Picture } from '@/components/ui/Picture';
import { Reveal } from '@/components/ui/Reveal';
import { Parallax } from '@/components/ui/Parallax';
import { SectionLabel } from '@/components/ui/SectionLabel';

export function Manifesto() {
  const { manifesto, brand } = siteConfig;
  if (manifesto.body.length === 0) return null;

  // Calculado no render, não escrito no config: assim o número acompanha a
  // virada do ano sem ninguém precisar lembrar de editar.
  const valorDoFato = (fact: (typeof manifesto.facts)[number]) => {
    if (fact.dynamic === 'anosDeCasa' && brand.foundedOn) {
      return `${anosCompletosDesde(brand.foundedOn)} anos`;
    }
    return fact.value;
  };

  return (
    <section id="sobre" className="section-pad bg-paper">
      <div className="mx-auto grid max-w-[1440px] gap-x-10 gap-y-14 px-6 md:grid-cols-12 md:px-10">
        <SectionLabel className="text-grey-60 md:col-span-12">
          {manifesto.eyebrow}
        </SectionLabel>

        {manifesto.media && (
          <div className="md:col-span-5 md:row-span-2">
            <Parallax amount={6}>
              <Picture
                asset={manifesto.media}
                sizes="(min-width: 768px) 40vw, 90vw"
                className="w-full"
              />
            </Parallax>
          </div>
        )}

        <div className={manifesto.media ? 'md:col-span-6 md:col-start-7' : 'md:col-span-8'}>
          {manifesto.body.map((line, i) => (
            <Reveal key={line} delay={i * 0.08} className="reveal-mask">
              <p className="text-display-sm mb-6 max-w-[22ch]">{line}</p>
            </Reveal>
          ))}
        </div>

        {/*
          Números com origem: cada um sai de uma avaliação real ou de um dado
          que o salão informou, guardado em `source`. Sem essa amarração é
          fácil um texto de marca virar afirmação que ninguém consegue provar.
        */}
        {manifesto.facts.length > 0 && (
          <dl className="md:col-span-6 md:col-start-7 grid gap-x-8 gap-y-8 sm:grid-cols-3">
            {manifesto.facts.map((fact) => (
              <div key={fact.label} className="border-t border-line pt-4">
                <dt className="font-[family-name:var(--font-display)] text-3xl leading-none md:text-4xl">
                  {valorDoFato(fact)}
                </dt>
                <dd className="mt-3 text-xs leading-relaxed text-grey-60">{fact.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
