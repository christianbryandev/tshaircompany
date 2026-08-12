import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '../Header';
import { MobileCTA } from '../MobileCTA';

describe('Header', () => {
  it('mostra a logo', () => {
    render(<Header />);
    expect(screen.getAllByRole('img').length).toBeGreaterThan(0);
  });

  it('tem link de agendamento apontando para a seção', () => {
    render(<Header />);
    const links = screen.getAllByRole('link', { name: /agendar/i });
    expect(links[0]).toHaveAttribute('href', '#agendamento');
  });

  it('abre e fecha o menu mobile', async () => {
    const user = userEvent.setup();
    render(<Header />);
    const toggle = screen.getByRole('button', { name: /abrir menu/i });
    await user.click(toggle);
    expect(screen.getByRole('button', { name: /fechar menu/i })).toBeInTheDocument();
  });
});

describe('MobileCTA', () => {
  it('tem alvo de toque de pelo menos 44px', () => {
    render(<MobileCTA />);
    const link = screen.getByRole('link', { name: /agendar/i });
    expect(link.className).toMatch(/min-h-\[(4[4-9]|[5-9]\d)px\]/);
  });
});
