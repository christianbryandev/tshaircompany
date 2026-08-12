import { describe, it, expect } from 'vitest';
import { photoSrcSet, fallbackWidth, videoSources } from '../media';

describe('photoSrcSet', () => {
  it('monta srcset a partir das larguras informadas', () => {
    expect(photoSrcSet('F2-loira-longa-ondulada', 'avif', [640, 1080, 1600])).toBe(
      '/media/photos/F2-loira-longa-ondulada-640.avif 640w, ' +
      '/media/photos/F2-loira-longa-ondulada-1080.avif 1080w, ' +
      '/media/photos/F2-loira-longa-ondulada-1600.avif 1600w',
    );
  });

  it('respeita larguras não padrão de imagens pequenas', () => {
    expect(photoSrcSet('F3-morena-mechas-caramelo', 'webp', [640, 828])).toBe(
      '/media/photos/F3-morena-mechas-caramelo-640.webp 640w, ' +
      '/media/photos/F3-morena-mechas-caramelo-828.webp 828w',
    );
  });
});

describe('fallbackWidth', () => {
  it('usa a maior largura gerada como src do <img>', () => {
    expect(fallbackWidth([640, 828])).toBe(828);
    expect(fallbackWidth([640, 1080, 1600])).toBe(1600);
  });
});

describe('videoSources', () => {
  it('lista mp4 antes de webm para priorizar H.264 com aceleração de hardware', () => {
    const sources = videoSources('hero-1');
    expect(sources[0].type).toBe('video/mp4');
    expect(sources.at(-1)!.type).toBe('video/webm');
  });

  it('aponta para o poster do clipe', () => {
    expect(videoSources('hero-1')[0].src).toContain('/media/video/hero-1-');
  });
});
