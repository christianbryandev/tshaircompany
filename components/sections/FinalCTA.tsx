import { siteConfig } from '@/config/siteConfig';
import { VideoLoop } from '@/components/ui/VideoLoop';
import { Picture } from '@/components/ui/Picture';

export function FinalCTA() {
  const { finalCta, sections } = siteConfig;

  return (
    <section className="relative h-[85svh] w-full overflow-hidden bg-ink">
      {finalCta.video ? (
        <VideoLoop
          asset={finalCta.video}
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
      ) : finalCta.image ? (
        <Picture
          asset={finalCta.image}
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" aria-hidden="true" />

      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-paper">
        <h2 className="text-display max-w-[12ch]">{finalCta.headline}</h2>
        <a
          href="#agendamento"
          className="mt-12 inline-flex min-h-[52px] items-center bg-paper px-10 text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-ink transition-colors duration-500 hover:bg-transparent hover:text-paper hover:outline hover:outline-1 hover:outline-paper"
        >
          {sections.ctaLabel}
        </a>
      </div>
    </section>
  );
}
