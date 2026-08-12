import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Picture } from '../Picture';
import { VideoLoop } from '../VideoLoop';
import { Logo } from '../Logo';
import { Button } from '../Button';

const asset = {
  id: 'F2-loira-longa-ondulada',
  alt: 'Cabelo loiro longo',
  width: 3024,
  height: 4032,
  widths: [640, 1080, 1600],
};

const smallAsset = {
  id: 'F3-morena-mechas-caramelo',
  alt: 'Mechas caramelo',
  width: 828,
  height: 1104,
  widths: [640, 828],
};

describe('Picture', () => {
  it('renderiza a imagem com o alt do asset', () => {
    render(<Picture asset={asset} sizes="100vw" />);
    expect(screen.getByAltText('Cabelo loiro longo')).toBeInTheDocument();
  });

  it('declara width e height para evitar layout shift', () => {
    render(<Picture asset={asset} sizes="100vw" />);
    const img = screen.getByAltText('Cabelo loiro longo');
    expect(img).toHaveAttribute('width', '3024');
    expect(img).toHaveAttribute('height', '4032');
  });

  it('nunca anuncia largura que o pipeline não gerou', () => {
    render(<Picture asset={smallAsset} sizes="100vw" />);
    const img = screen.getByAltText('Mechas caramelo');
    expect(img.getAttribute('srcset')).toBe(
      '/media/photos/F3-morena-mechas-caramelo-640.jpg 640w, ' +
      '/media/photos/F3-morena-mechas-caramelo-828.jpg 828w',
    );
    expect(img.getAttribute('srcset')).not.toContain('1080');
    expect(img.getAttribute('src')).toContain('-828.jpg');
  });

  it('usa lazy loading por padrão e eager quando priority', () => {
    const { rerender } = render(<Picture asset={asset} sizes="100vw" />);
    expect(screen.getByAltText('Cabelo loiro longo')).toHaveAttribute('loading', 'lazy');
    rerender(<Picture asset={asset} sizes="100vw" priority />);
    expect(screen.getByAltText('Cabelo loiro longo')).toHaveAttribute('loading', 'eager');
  });
});

describe('VideoLoop', () => {
  it('é mudo, em loop e inline — requisitos de autoplay em iOS', () => {
    const { container } = render(
      <VideoLoop asset={{ id: 'hero-1', alt: '', width: 720, height: 1280 }} />,
    );
    const video = container.querySelector('video')!;
    expect(video).toHaveAttribute('loop');
    expect(video).toHaveAttribute('playsinline');
    expect(video.muted).toBe(true);
  });

  it('só o vídeo priority é buscado no load; os demais ficam em preload none', () => {
    const clip = { id: 'hero-1', alt: '', width: 720, height: 1280 };
    const { container, rerender } = render(<VideoLoop asset={clip} priority />);
    expect(container.querySelector('video')).toHaveAttribute('preload', 'auto');

    rerender(<VideoLoop asset={clip} />);
    expect(container.querySelector('video')).toHaveAttribute('preload', 'none');
  });

  it('toca quando fica ativo e pausa quando deixa de estar', async () => {
    // Sem isto o hero mostra o primeiro clipe em movimento e os outros dois
    // congelados no poster: `preload="none"` desliga o autoplay nativo, então
    // a reprodução precisa ser comandada quando o clipe entra em cena.
    const clip = { id: 'hero-2', alt: '', width: 720, height: 1280 };
    const play = vi.spyOn(window.HTMLMediaElement.prototype, 'play');
    const pause = vi.spyOn(window.HTMLMediaElement.prototype, 'pause');
    play.mockClear();
    pause.mockClear();

    const { container, rerender } = render(<VideoLoop asset={clip} active={false} />);
    const video = container.querySelector('video')!;
    Object.defineProperty(video, 'paused', { value: false, configurable: true });
    expect(play).not.toHaveBeenCalled();

    rerender(<VideoLoop asset={clip} active />);
    expect(play).toHaveBeenCalled();

    rerender(<VideoLoop asset={clip} active={false} />);
    expect(pause).toHaveBeenCalled();
  });

  it('marca vídeo sem alt como decorativo', () => {
    const { container } = render(
      <VideoLoop asset={{ id: 'hero-1', alt: '', width: 720, height: 1280 }} />,
    );
    expect(container.querySelector('video')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Logo', () => {
  it('usa a imagem original, nunca texto', () => {
    const { container } = render(<Logo variant="white" />);
    const img = container.querySelector('img')!;
    expect(img.getAttribute('src')).toContain('logo-white.png');
  });
});

describe('Button', () => {
  it('renderiza como link com o href recebido', () => {
    render(<Button href="#agendar">AGENDAR HORÁRIO</Button>);
    expect(screen.getByRole('link', { name: 'AGENDAR HORÁRIO' })).toHaveAttribute('href', '#agendar');
  });
});
