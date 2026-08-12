'use client';

import { useCallback, useRef, useState } from 'react';
import type { BeforeAfterPair } from '@/config/types';
import { siteConfig } from '@/config/siteConfig';
import { Picture } from './Picture';

const STEP = 2;

export function BeforeAfter({ pair }: { pair: BeforeAfterPair }) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const clamp = (n: number) => Math.min(100, Math.max(0, n));

  const setFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPosition(clamp(((clientX - rect.left) / rect.width) * 100));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    target.setPointerCapture?.(e.pointerId);
    setFromClientX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.buttons !== 1) return;
    setFromClientX(e.clientX);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, number | 'min' | 'max'> = {
      ArrowRight: STEP,
      ArrowLeft: -STEP,
      Home: 'min',
      End: 'max',
    };
    const move = moves[e.key];
    if (move === undefined) return;
    e.preventDefault();
    if (move === 'min') setPosition(0);
    else if (move === 'max') setPosition(100);
    else setPosition((p) => clamp(p + move));
  };

  return (
    <div
      ref={containerRef}
      className="relative select-none overflow-hidden"
      style={{ aspectRatio: `${pair.after.width} / ${pair.after.height}` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
    >
      <Picture
        asset={pair.after}
        sizes="(min-width: 768px) 45vw, 90vw"
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Picture
          asset={pair.before}
          sizes="(min-width: 768px) 45vw, 90vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label={`${siteConfig.sections.transformations.compareLabelPrefix}: ${pair.label}`}
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        onKeyDown={onKeyDown}
        className="group absolute inset-y-0 z-10 w-11 -translate-x-1/2 cursor-ew-resize focus:outline-none"
        style={{ left: `${position}%` }}
      >
        {/* Alça puramente linear: nenhum raio, coerente com o resto do site,
            que usa a linha de 1px como único elemento gráfico. */}
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-paper" />
        <span className="absolute left-1/2 top-1/2 w-6 -translate-x-1/2 -translate-y-[5px] border-t border-paper" />
        <span className="absolute left-1/2 top-1/2 w-6 -translate-x-1/2 translate-y-[5px] border-t border-paper" />
        <span className="absolute inset-0 opacity-0 outline outline-1 outline-offset-2 outline-paper transition-opacity group-focus-visible:opacity-100" />
      </div>

      <span className="pointer-events-none absolute bottom-4 left-4 text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-paper">
        {siteConfig.sections.transformations.beforeLabel}
      </span>
      <span className="pointer-events-none absolute bottom-4 right-4 text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-paper">
        {siteConfig.sections.transformations.afterLabel}
      </span>
    </div>
  );
}
