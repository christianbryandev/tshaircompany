export const PHOTO_WIDTHS = [640, 1080, 1600] as const;
export const VIDEO_WIDTHS = [720] as const;

export function photoSrc(id: string, width: number, ext: string): string {
  return `/media/photos/${id}-${width}.${ext}`;
}

/**
 * `widths` é obrigatório e deve vir de `asset.widths` — a lista do que o
 * pipeline realmente gerou. Anunciar uma largura que não existe faz o browser
 * baixar um 404 e a imagem some.
 */
export function photoSrcSet(
  id: string,
  ext: 'avif' | 'webp' | 'jpg',
  widths: readonly number[],
): string {
  return widths.map((w) => `${photoSrc(id, w, ext)} ${w}w`).join(', ');
}

/** Maior largura gerada — vira o `src` de fallback do <img>. */
export function fallbackWidth(widths: readonly number[]): number {
  return widths[widths.length - 1];
}

export interface VideoSource {
  src: string;
  type: string;
  media?: string;
}

// Muda quando os clipes são reprocessados para impedir cache do arquivo antigo.
const VIDEO_REVISION = '60fps-v2';

/**
 * MP4 primeiro: H.264 tem aceleração de hardware mais consistente em celulares
 * e evita engasgos em cenas com muito movimento. WebM permanece como fallback.
 */
export function videoSources(id: string): VideoSource[] {
  return [
    { src: `/media/video/${id}-720.mp4?v=${VIDEO_REVISION}`, type: 'video/mp4' },
    { src: `/media/video/${id}-720.webm?v=${VIDEO_REVISION}`, type: 'video/webm' },
  ];
}

export function videoPoster(id: string): string {
  return `/media/video/${id}-poster.jpg?v=${VIDEO_REVISION}`;
}
