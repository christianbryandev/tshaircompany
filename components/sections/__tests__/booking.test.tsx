import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Booking } from '../Booking';
import { siteConfig } from '@/config/siteConfig';

/**
 * `userEvent.type` em input[type=date] é instável no jsdom — ele digita
 * caractere a caractere num campo que espera valor completo. `fireEvent.change`
 * define o valor de uma vez, que é o que o browser real entrega ao React.
 */
function setDate(value: string) {
  fireEvent.change(screen.getByLabelText(/data/i), { target: { value } });
}

describe('atalhos de data', () => {
  it('só oferece dias em que o salão abre', () => {
    // O seletor nativo de data aceita qualquer dia, inclusive segunda e
    // domingo, quando o salão está fechado. Os atalhos existem para a
    // visitante não escolher às cegas — se um dia fechado aparecer aqui,
    // o atalho vira a mesma armadilha que veio corrigir.
    render(<Booking />);
    const fechados = [0, 1]; // domingo e segunda em businessHours
    const nomes = siteConfig.sections.weekdays;

    const botoes = screen
      .getAllByRole('button')
      .filter((b) => /^[A-Za-zÁ-ú]{3}\s\d{1,2}$/.test((b.textContent || '').trim()));

    expect(botoes.length).toBeGreaterThan(0);
    for (const b of botoes) {
      const abrev = (b.textContent || '').trim().slice(0, 3);
      for (const dia of fechados) {
        expect(
          nomes[dia].slice(0, 3),
          `atalho oferece ${nomes[dia]}, que é dia fechado`,
        ).not.toBe(abrev);
      }
    }
  });

  it('clicar num atalho preenche o campo de data', async () => {
    const user = userEvent.setup();
    render(<Booking />);
    const botoes = screen
      .getAllByRole('button')
      .filter((b) => /^[A-Za-zÁ-ú]{3}\s\d{1,2}$/.test((b.textContent || '').trim()));

    await user.click(botoes[1]);
    const data = screen.getByLabelText(/data/i) as HTMLInputElement;
    expect(data.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(botoes[1]).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Booking', () => {
  beforeEach(() => {
    vi.stubGlobal('open', vi.fn());
  });

  it('mostra o disclaimer de solicitação', () => {
    render(<Booking />);
    expect(screen.getByText(siteConfig.booking.disclaimer)).toBeInTheDocument();
  });

  it('não oferece campo de profissional sem lista oficial', () => {
    render(<Booking />);
    expect(screen.queryByLabelText(/profissional/i)).not.toBeInTheDocument();
  });

  it('lista os seis serviços no select', () => {
    render(<Booking />);
    const select = screen.getByLabelText(/serviço/i);
    expect(select.querySelectorAll('option')).toHaveLength(siteConfig.services.length + 1);
  });

  it('nunca afirma disponibilidade ou confirmação automática', () => {
    const { container } = render(<Booking />);
    const text = container.textContent ?? '';
    expect(text).not.toMatch(/disponív|vaga (livre|confirmada)|confirmaç(ão|ao) autom/i);
    expect(text).not.toMatch(/\b(agendado|reservado|garantido|confirmado)\b/i);
  });

  it('declara explicitamente que a confirmação é feita por uma pessoa', () => {
    // O guardrail positivo: não basta faltar a palavra errada, o texto precisa
    // dizer que alguém da equipe confirma. Sem integração com agenda, é isso
    // que impede o visitante achar que já tem horário marcado.
    render(<Booking />);
    expect(screen.getByText(siteConfig.booking.disclaimer)).toBeInTheDocument();
    expect(siteConfig.booking.disclaimer).toMatch(/equipe|profissional|whatsapp/i);
    expect(siteConfig.booking.disclaimer).toMatch(/pergunta|solicitaç|solicitar/i);
  });

  it('avisa quando a data cai em dia fechado', async () => {
    render(<Booking />);
    setDate('2026-08-10'); // segunda-feira
    expect(await screen.findByText(/fechado/i)).toBeInTheDocument();
  });

  it('zera os horários em dia fechado', () => {
    render(<Booking />);
    setDate('2026-08-10');
    const time = screen.getByLabelText(/horário/i) as HTMLSelectElement;
    expect(time.disabled).toBe(true);
    expect(time.querySelectorAll('option')).toHaveLength(1); // só o "Selecione"
  });

  it('oferece os 18 slots de 09:00 a 17:30 em dia aberto', () => {
    render(<Booking />);
    setDate('2026-08-11'); // terça
    const time = screen.getByLabelText(/horário/i);
    expect(time.querySelectorAll('option')).toHaveLength(19); // 18 + "Selecione"
    expect(screen.getByRole('option', { name: '09:00' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '17:30' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: '18:00' })).not.toBeInTheDocument();
  });

  it('abre o WhatsApp com a mensagem preenchida', async () => {
    const user = userEvent.setup();
    render(<Booking />);

    await user.selectOptions(screen.getByLabelText(/serviço/i), 'Cachos');
    setDate('2026-08-11'); // terça
    await user.selectOptions(screen.getByLabelText(/horário/i), '14:30');
    await user.type(screen.getByLabelText(/nome/i), 'Maria Silva');
    await user.click(screen.getByRole('button', { name: /solicitar agendamento/i }));

    expect(window.open).toHaveBeenCalledOnce();
    const url = (window.open as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
    const decoded = decodeURIComponent(url.split('?text=')[1]);

    expect(url).toContain(`https://wa.me/${siteConfig.contact.whatsapp}`);
    expect(decoded).toContain('Nome: Maria Silva');
    expect(decoded).toContain('Serviço: Cachos');
    expect(decoded).toContain('Data: 11/08/2026');
    expect(decoded).toContain('Horário: 14:30');
    expect(decoded).not.toContain('Profissional');
  });

  it('não abre o WhatsApp com campos faltando', async () => {
    const user = userEvent.setup();
    render(<Booking />);
    await user.click(screen.getByRole('button', { name: /solicitar agendamento/i }));
    expect(window.open).not.toHaveBeenCalled();
    expect(await screen.findByText(/preencha/i)).toBeInTheDocument();
  });

  it('limpa o erro assim que o usuário começa a corrigir o formulário', async () => {
    const user = userEvent.setup();
    render(<Booking />);
    await user.click(screen.getByRole('button', { name: /solicitar agendamento/i }));
    expect(await screen.findByText(/preencha/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/nome/i), 'Maria');
    expect(screen.queryByText(/preencha/i)).not.toBeInTheDocument();
  });

  it('não abre o WhatsApp com uma data anterior a hoje digitada manualmente', async () => {
    const user = userEvent.setup();
    render(<Booking />);

    await user.selectOptions(screen.getByLabelText(/serviço/i), 'Cachos');
    setDate('2020-01-07'); // terça, no passado
    await user.selectOptions(screen.getByLabelText(/horário/i), '14:30');
    await user.type(screen.getByLabelText(/nome/i), 'Maria Silva');
    await user.click(screen.getByRole('button', { name: /solicitar agendamento/i }));

    expect(window.open).not.toHaveBeenCalled();
    expect(await screen.findByText(/preencha/i)).toBeInTheDocument();
  });
});
