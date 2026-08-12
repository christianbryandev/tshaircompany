export const PHOTO_WIDTHS = [640, 1080, 1600];

export const PHOTOS = Array.from({ length: 15 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0');
  return { src: `photos/ts-${number}.jpg`, id: `ts-${number}` };
}).concat({ src: 'photos/hero-ts.jpg', id: 'hero-ts' });

/** Pastas em media-source/novas/ varridas automaticamente quando têm arquivos. */
export const NEW_PHOTO_DIRS = [];

export const VIDEO_WIDTHS = [720];

/**
 * Durações reais dos fontes, medidas com ffprobe:
 * V2 23,264s · V3 26,538s · V5 13,906s · V6 19,666s · V8 17,995s · V10 12,329s
 *
 * `start + duration` NUNCA pode passar da duração do vídeo. O ffmpeg não falha
 * nesse caso — apenas entrega um clipe mais curto, e o hero (que troca a cada
 * 7s) passa a engasgar no fim do loop. O pipeline valida isso e aborta.
 */
export const CLIPS = [
  // A modelo permanece de costas neste trecho; o giro que revela o rosto
  // começa logo depois. O pequeno avanço tira o quadro imóvel da abertura.
  { id: 'hero-1', src: 'video/hero-1-source.mp4', start: 0.1, duration: 5.2 },
  { id: 'hero-2', src: 'video/hero-2-source.mp4', start: 0.5, duration: 7 },
  // Recorte indicado pelo cliente: usar somente do segundo 11 ao 14.
  { id: 'hero-3', src: 'video/hero-3-source.mp4', start: 11, duration: 3 },
];

// A seção de antes/depois saiu da página a pedido do cliente. Mantido vazio,
// e não apagado, para reativar a seção bastar repovoar esta lista.
export const BEFORE_AFTER = [];
