import { siteConfig } from '@/config/siteConfig';
import { Estrela } from '@/components/ui/Estrela';
import { Reveal } from '@/components/ui/Reveal';
import { SectionLabel } from '@/components/ui/SectionLabel';

/**
 * Prova social entre o Sobre e os Serviços: o visitante já sabe quem é a casa
 * e recebe a validação de terceiros antes de qualquer afirmação comercial.
 *
 * A primeira versão espalhava nota, estrelas e total em blocos distantes e
 * ficava sem força. Aqui os três compartilham uma linha de base e uma régua
 * horizontal: a nota e o total se apoiam um no outro em vez de flutuarem
 * sozinhos, que é o que dá densidade à composição.
 */
export function SocialProof() {
  const { socialProof: dados } = siteConfig;
  const copy = siteConfig.sections.socialProof;

  // Sem nota ou sem contagem não há o que provar — a seção some inteira em vez
  // de exibir moldura vazia ou número inventado.
  if (!dados.rating || !dados.reviewCount) return null;

  const max = dados.ratingMax ?? 5;
  const ratingNumber = Number.parseFloat(dados.rating.replace(',', '.'));
  const totalFormatado = dados.reviewCount.toLocaleString('pt-BR');
  const rotuloNota = copy.ratingLabel
    .replace('{nota}', dados.rating)
    .replace('{max}', String(max));

  return (
    <section id="reputacao" className="section-pad bg-ink text-paper">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-baseline md:justify-between">
          <SectionLabel className="text-grey-20">{copy.label}</SectionLabel>
          <Reveal className="reveal-mask">
            <h2 className="text-display-sm max-w-[16ch] md:text-right">{copy.headline}</h2>
          </Reveal>
        </div>

        {/*
          Nota e total dividem a mesma linha de base no desktop. É o que
          transforma dois números soltos numa afirmação só: "cinco de cinco,
          trezentas vezes".
        */}
        <div className="mt-14 border-t border-paper/20 pt-10 md:mt-20 md:pt-12">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between md:gap-16">
            <div className="flex items-end gap-6 md:gap-10">
              <p
                className="font-[family-name:var(--font-display)] text-[clamp(7rem,26vw,18rem)] leading-[0.74] tracking-[-0.04em]"
                aria-hidden="true"
              >
                {dados.rating}
              </p>

              <div className="pb-3 md:pb-6">
                <div
                  className="flex items-center gap-1.5 md:gap-2"
                  role="img"
                  aria-label={rotuloNota}
                >
                  {Array.from({ length: max }, (_, i) => (
                    <Estrela
                      key={i}
                      className="h-4 w-4 md:h-6 md:w-6"
                      fill={ratingNumber - i}
                    />
                  ))}
                </div>

                {dados.sourceLabel && (
                  <p className="mt-3 text-[0.65rem] uppercase tracking-[var(--tracking-label)] text-grey-20">
                    {dados.sourceLabel}
                  </p>
                )}
              </div>
            </div>

            <div className="md:pb-6 md:text-right">
              <p className="text-[0.65rem] uppercase tracking-[var(--tracking-label)] text-grey-20">
                {copy.countPrefix}
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.9] tracking-[-0.02em]">
                {totalFormatado}
              </p>
              <p className="mt-1 text-[0.65rem] uppercase tracking-[var(--tracking-label)]">
                {copy.countLabel}
              </p>
            </div>
          </div>

          <p className="mt-12 max-w-[46ch] text-sm leading-relaxed text-grey-20 md:mt-16">
            {copy.support}
          </p>
        </div>
      </div>
    </section>
  );
}
