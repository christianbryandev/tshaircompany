import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SocialProof } from '../SocialProof';
import { siteConfig } from '@/config/siteConfig';

describe('SocialProof', () => {
  it('mostra a nota, o total e a origem', () => {
    render(<SocialProof />);
    expect(screen.getByText(siteConfig.socialProof.rating!)).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(String(siteConfig.socialProof.reviewCount))),
    ).toBeInTheDocument();
    expect(screen.getByText(siteConfig.socialProof.sourceLabel!)).toBeInTheDocument();
  });

  it('anuncia a nota para leitores de tela, já que o numeral é decorativo', () => {
    // O "5,0" gigante é aria-hidden: sem o rótulo nas estrelas, quem usa leitor
    // de tela não recebe a informação principal da seção.
    render(<SocialProof />);
    const estrelas = screen.getByRole('img', { name: /nota/i });
    expect(estrelas).toBeInTheDocument();
    expect(estrelas.querySelectorAll('[data-fill]')).toHaveLength(siteConfig.socialProof.ratingMax ?? 5);
  });

  it('não renderiza sem nota ou sem contagem', () => {
    // O que impede a seção existir vazia — ou pior, alguém preencher com número
    // inventado só para ela aparecer.
    const original = { ...siteConfig.socialProof };

    Object.assign(siteConfig.socialProof, { rating: undefined });
    expect(render(<SocialProof />).container.firstChild).toBeNull();

    Object.assign(siteConfig.socialProof, original, { reviewCount: undefined });
    expect(render(<SocialProof />).container.firstChild).toBeNull();

    Object.assign(siteConfig.socialProof, original);
  });

  it('declara quando os números foram conferidos na fonte', () => {
    // Contagem de avaliações sobe e nota oscila. Sem data, ninguém sabe se o
    // número é de hoje ou de dois anos atrás.
    expect(siteConfig.socialProof.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('preenche as estrelas de acordo com a nota 4,7', () => {
    // A primeira versão usava contorno, por coerência com as linhas de 1px do
    // site. O cliente leu como "zero de cinco", e ele estava certo: estrela
    // vazia é convenção universal de nota mínima. O preenchimento volta, e a
    // paleta se preserva pelo currentColor em vez do amarelo convencional.
    const { container } = render(<SocialProof />);
    const estrelas = container.querySelectorAll('[data-fill]');
    expect(estrelas).toHaveLength(5);
    expect(estrelas[3]).toHaveAttribute('data-fill', '1');
    expect(Number(estrelas[4].getAttribute('data-fill'))).toBeCloseTo(0.7);
    expect(container.querySelector('svg[fill="var(--color-star)"]')).toBeTruthy();
  });

  it('a cor das estrelas vem do token, não de um hex solto no componente', () => {
    // O amarelo é exceção aprovada, mas precisa passar por --color-star para
    // ficar num lugar só. Um hex escrito direto aqui espalharia a exceção.
    const { container } = render(<SocialProof />);
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,6}|gold|yellow|amber/i);
    expect(container.innerHTML).toContain('var(--color-star)');
  });
});
