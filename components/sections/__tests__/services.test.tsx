import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Services } from '../Services';
import { Gallery } from '../Gallery';
import { siteConfig } from '@/config/siteConfig';

describe('Services', () => {
  it('lista os seis serviços com seus números', () => {
    render(<Services />);
    for (const s of siteConfig.services) {
      expect(screen.getByText(s.name)).toBeInTheDocument();
      expect(screen.getByText(s.number)).toBeInTheDocument();
    }
  });

  it('destaca Cachos com a foto fornecida', () => {
    const { container } = render(<Services />);
    const featured = container.querySelector('[data-service="cachos"]');
    expect(featured?.querySelector('picture')).not.toBeNull();
  });

  it('renderiza serviço sem mídia sem nenhum elemento de imagem ou vídeo', () => {
    // Hoje todo serviço tem mídia, mas a regra é o que impede um cliente futuro,
    // ou um serviço novo do cliente atual, ganhar foto de banco de imagens. O teste
    // cria a condição em vez de depender de o config calhar de ter um caso.
    const alvo = siteConfig.services[0];
    const original = { image: alvo.image, video: alvo.video };
    Object.assign(alvo, { image: undefined, video: undefined });

    try {
      const { container } = render(<Services />);
      const card = container.querySelector(`[data-service="${alvo.slug}"]`);
      expect(card, `card ausente: ${alvo.slug}`).not.toBeNull();
      expect(card!.querySelector('img'), 'img indevida').toBeNull();
      expect(card!.querySelector('video'), 'video indevido').toBeNull();
      expect(card!.querySelector('picture'), 'picture indevida').toBeNull();
      // O nome continua visível: a ausência vira tratamento tipográfico, não buraco.
      expect(screen.getAllByText(alvo.name).length).toBeGreaterThan(0);
    } finally {
      Object.assign(alvo, original);
    }
  });

  it('mostra a citação de cada serviço que tem uma, e só dessas', () => {
    // Derivado do config: um serviço que perde a citação não quebra o teste,
    // e um que ganhar passa a ser coberto sem ninguém lembrar de editar aqui.
    render(<Services />);
    const comCitacao = siteConfig.services.filter((s) => s.quoteReviewId);

    for (const service of comCitacao) {
      const review = siteConfig.reviews.find((r) => r.id === service.quoteReviewId);
      expect(review, `citação inexistente em ${service.slug}`).toBeDefined();
      expect(screen.getByText(review!.text)).toBeInTheDocument();
    }

    const semCitacao = siteConfig.services.filter((s) => !s.quoteReviewId);
    for (const service of semCitacao) {
      const card = document.querySelector(`[data-service="${service.slug}"]`);
      expect(card?.querySelector('blockquote'), `${service.slug} não deveria ter citação`).toBeNull();
    }
  });
});

describe('Gallery — legenda e CTA', () => {
  it('todo item tem legenda', () => {
    // Midia sem legenda vira enfeite: a visitante nao sabe o que esta vendo
    // nem como pedir aquilo. Foi o que o cliente apontou na primeira versao.
    for (const item of siteConfig.gallery) {
      expect(item.caption?.trim(), `item sem legenda: ${item.id}`).toBeTruthy();
    }
  });

  it('todo serviceSlug aponta para um serviço existente', () => {
    const slugs = new Set(siteConfig.services.map((s) => s.slug));
    for (const item of siteConfig.gallery) {
      if (item.serviceSlug) {
        expect(slugs.has(item.serviceSlug), `slug inválido em ${item.id}`).toBe(true);
      }
    }
  });

  it('todo item tem exatamente uma mídia', () => {
    for (const item of siteConfig.gallery) {
      const midias = [item.image, item.video].filter(Boolean).length;
      expect(midias, `${item.id} deveria ter 1 mídia, tem ${midias}`).toBe(1);
    }
  });

  it('renderiza as legendas e um CTA por item com serviço', () => {
    render(<Gallery />);
    for (const item of siteConfig.gallery) {
      expect(screen.getByText(item.caption)).toBeInTheDocument();
    }
    const comServico = siteConfig.gallery.filter((i) => i.serviceSlug).length;
    expect(screen.getAllByText(siteConfig.sections.gallery.ctaLabel)).toHaveLength(comServico);
  });
});

describe('Gallery', () => {
  it('renderiza uma mídia para cada item', () => {
    const { container } = render(<Gallery />);
    const fotos = siteConfig.gallery.filter((i) => i.image).length;
    const videos = siteConfig.gallery.filter((i) => i.video).length;
    expect(container.querySelectorAll('picture')).toHaveLength(fotos);
    expect(container.querySelectorAll('video')).toHaveLength(videos);
  });

  it('não renderiza nada quando a galeria está vazia', () => {
    const original = siteConfig.gallery;
    (siteConfig as { gallery: typeof original }).gallery = [];
    const { container } = render(<Gallery />);
    expect(container.firstChild).toBeNull();
    (siteConfig as { gallery: typeof original }).gallery = original;
  });
});
