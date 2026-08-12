import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from '../Hero';
import { siteConfig } from '@/config/siteConfig';

describe('Hero', () => {
  it('renderiza cada linha do display', () => {
    render(<Hero />);
    for (const line of siteConfig.brand.heroLines) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
  });

  it('usa 100svh e não 100vh', () => {
    const { container } = render(<Hero />);
    const section = container.querySelector('section')!;
    expect(section.className).toContain('svh');
    expect(section.className).not.toMatch(/h-\[100vh\]/);
  });

  it('renderiza a foto principal sem vídeos', () => {
    const { container } = render(<Hero />);
    expect(container.querySelectorAll('video')).toHaveLength(0);
    expect(screen.getByAltText(siteConfig.heroImage!.alt)).toBeInTheDocument();
  });

  it('tem CTA de agendamento', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: /agendar horário/i })).toHaveAttribute('href', '#agendamento');
  });

  it('prioriza o carregamento da foto principal', () => {
    const { container } = render(<Hero />);
    expect(container.querySelector('img')).toHaveAttribute('fetchpriority', 'high');
  });
});
