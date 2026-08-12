import { siteConfig } from '@/config/siteConfig';
import { Picture } from '@/components/ui/Picture';

export function Hero() {
  const { heroImage, brand, sections } = siteConfig;

  return (
    <section id="top" className="relative h-[100svh] w-full overflow-hidden bg-ink">
      {/*
        Os clipes são 9:16. Em tela cheia no desktop o object-cover descarta
        ~70% da altura e sobra um detalhe sem contexto. No mobile a tela já é
        vertical, então o vídeo ocupa tudo; a partir de md ele fica numa faixa
        própria à direita, onde o enquadramento original é preservado.
      */}
      <div className="absolute inset-0 md:left-auto md:w-[46%]">
        {heroImage && (
          <Picture
            asset={heroImage}
            sizes="(min-width: 768px) 46vw, 100vw"
            priority
            className="h-full w-full object-cover object-[50%_34%] md:object-[50%_42%]"
          />
        )}

        {/* Emenda o vídeo no fundo escuro do desktop sem cortar a imagem. */}
        <div
          className="absolute inset-y-0 left-0 hidden w-32 bg-gradient-to-r from-ink to-transparent md:block"
          aria-hidden="true"
        />
      </div>

      {/* No mobile o texto fica sobre o vídeo e precisa do gradiente de base. */}
      <div
        className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink via-ink/60 to-transparent md:hidden"
        aria-hidden="true"
      />

      <div className="relative flex h-full flex-col justify-between px-6 pb-10 pt-24 text-paper md:w-[58%] md:px-10 md:pb-16 md:pt-32">
        {/* A marca ja aparece no header fixo; repetir aqui empilha duas logos
            quase coladas no mobile e rouba altura do titulo. */}
        <span aria-hidden="true" />

        <div>
          <h1 className="max-w-[14ch] font-[family-name:var(--font-display)] text-[clamp(2.5rem,min(8vw,11vh),8rem)] leading-[0.95] tracking-[-0.02em]">
            {brand.heroLines.map((line, i) => (
              <span key={line} className="reveal-mask">
                <span
                  className="block"
                  style={i === 1 ? { fontStyle: 'italic', fontSize: '0.62em' } : undefined}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="mt-6 max-w-[34ch] text-sm leading-relaxed text-grey-20">
            {sections.heroSupport}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a
              href="#agendamento"
              className="inline-flex min-h-[56px] items-center bg-paper px-10 text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-ink transition-colors duration-500 hover:bg-transparent hover:text-paper hover:outline hover:outline-1 hover:outline-paper"
            >
              {sections.ctaLabel}
            </a>

            <a
              href={`https://wa.me/${siteConfig.contact.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center border-b border-paper/40 text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-paper transition-colors hover:border-paper"
            >
              {sections.heroSecondaryCta}
            </a>
          </div>

        </div>
      </div>
    </section>
  );
}
