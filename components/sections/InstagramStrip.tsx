import { siteConfig } from '@/config/siteConfig';

export function InstagramStrip() {
  const { instagram } = siteConfig.contact;

  return (
    <section className="border-y border-line bg-paper py-16">
      <a
        href={`https://instagram.com/${instagram}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[44px] items-center justify-center px-6 text-center md:px-10"
      >
        {/*
          O @ do cliente é uma palavra só, sem espaço onde quebrar: na escala
          de `text-display-sm` ele estoura 375px e cria rolagem lateral na
          página inteira. Escala própria, com teto igual ao do display.
        */}
        <span className="max-w-full font-[family-name:var(--font-display)] text-[clamp(1.375rem,6.5vw,4.5rem)] leading-none transition-opacity duration-500 hover:opacity-50">
          @{instagram}
        </span>
      </a>
    </section>
  );
}
