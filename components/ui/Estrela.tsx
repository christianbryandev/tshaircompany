/**
 * Estrela sólida da nota de avaliação.
 *
 * Duas correções: a primeira versão era em contorno e lia como nota zero, já
 * que estrela vazia é convenção universal de nota mínima. E a cor passou a ser
 * o amarelo de `--color-star`, por decisão do cliente: é a única cor fora da
 * paleta de cinco tons do site, e existe apenas aqui.
 */
export function Estrela({
  className = '',
  fill = 1,
}: {
  className?: string;
  /** Fração preenchida entre 0 e 1. */
  fill?: number;
}) {
  const percentage = Math.max(0, Math.min(1, fill)) * 100;

  return (
    <span className={`relative inline-block ${className}`} aria-hidden="true" data-fill={percentage / 100}>
      <svg viewBox="0 0 24 24" fill="currentColor" className="absolute inset-0 h-full w-full text-paper/25">
        <path d="M12 2.6l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.62l-5.88 3.09 1.12-6.55L2.48 9.52l6.58-.96L12 2.6z" />
      </svg>
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${percentage}%` }}>
        <svg
          viewBox="0 0 24 24"
          fill="var(--color-star)"
          className="h-full max-w-none"
          style={{ width: percentage > 0 ? `${10000 / percentage}%` : '0' }}
        >
          <path d="M12 2.6l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.62l-5.88 3.09 1.12-6.55L2.48 9.52l6.58-.96L12 2.6z" />
        </svg>
      </span>
    </span>
  );
}
