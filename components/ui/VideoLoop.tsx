'use client';

import { useEffect, useRef, useState } from 'react';
import type { VideoAsset } from '@/config/types';
import { videoSources, videoPoster } from '@/lib/media';

interface VideoLoopProps {
  asset: VideoAsset;
  className?: string;
  /**
   * Carrega e toca desde o primeiro paint. Reservado ao primeiro clipe do
   * hero: qualquer outro vídeo com `priority` disputa banda com o LCP.
   */
  priority?: boolean;
  /** Pré-carrega sem tocar; usado pelos próximos clipes do hero. */
  eager?: boolean;
  /**
   * Quando false, o vídeo fica pausado e o arquivo não é buscado. O hero usa
   * isso para manter tocando apenas o clipe visível da sequência.
   */
  active?: boolean;
}

export function VideoLoop({
  asset,
  className,
  priority = false,
  eager = false,
  active = true,
}: VideoLoopProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(priority || eager);
  const decorative = asset.alt === '';

  // Sem isto, todo vídeo da página é buscado no load — nas seções abaixo da
  // dobra isso custa alguns MB que o visitante talvez nunca role até ver.
  useEffect(() => {
    if (priority || eager || inView) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setInView(true);
      },
      { rootMargin: '200px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [priority, eager, inView]);

  // `preload="none"` impede o autoplay nativo, então a reprodução é comandada
  // aqui: play() com preload none faz o browser buscar e tocar sob demanda.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!(inView && active)) {
      if (!el.paused) el.pause();
      return;
    }

    let cancelado = false;

    // Cada entrada começa no primeiro quadro. Sem isto, um clipe retomava do
    // ponto em que foi pausado na rotação anterior e a transição parecia travar.
    try { el.currentTime = 0; } catch { /* metadata ainda não disponível */ }

    const tentarTocar = () => {
      if (cancelado) return;
      const iniciado = el.play();
      if (iniciado && typeof iniciado.catch === 'function') {
        iniciado.catch(() => {
          // play() antes de haver quadro decodificado é rejeitado. Sem tentar
          // de novo, o clipe fica congelado no poster para sempre — era o que
          // acontecia com os clipes 2 e 3 do hero.
          if (!cancelado) el.addEventListener('canplay', tentarTocar, { once: true });
        });
      }
    };

    tentarTocar();

    // O browser pausa vídeo em aba oculta. Sem retomar ao voltar, quem troca
    // de aba e retorna encontra o clipe congelado no poster.
    const aoVoltarParaAba = () => {
      if (!document.hidden) tentarTocar();
    };
    document.addEventListener('visibilitychange', aoVoltarParaAba);

    return () => {
      cancelado = true;
      el.removeEventListener('canplay', tentarTocar);
      document.removeEventListener('visibilitychange', aoVoltarParaAba);
    };
  }, [inView, active]);

  return (
    <video
      ref={ref}
      className={className}
      // O browser baixa o `poster` mesmo com preload="none": sem adiar isto,
      // a página carrega a capa de todo vídeo abaixo da dobra no primeiro load.
      poster={inView ? videoPoster(asset.id) : undefined}
      width={asset.width}
      height={asset.height}
      autoPlay={priority}
      loop
      muted
      playsInline
      preload={priority || eager ? 'auto' : 'none'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : asset.alt}
    >
      {videoSources(asset.id).map((source) => (
        <source key={source.src} src={source.src} type={source.type} media={source.media} />
      ))}
    </video>
  );
}
