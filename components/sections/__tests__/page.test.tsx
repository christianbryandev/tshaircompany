import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Page from '@/app/page';
import { siteConfig } from '@/config/siteConfig';

// Cada caso monta a página inteira — todas as seções, vídeos e imagens. Sob a
// carga da suíte completa isso passa dos 5s padrão do Vitest e falha por
// timeout, embora passe sozinho. O limite maior reflete o peso real do render,
// não uma lentidão a investigar.
describe('página', { timeout: 30_000 }, () => {
  it('renderiza as seções âncora na ordem prevista', () => {
    const { container } = render(<Page />);
    const ids = Array.from(container.querySelectorAll('section[id]')).map((s) => s.id);
    expect(ids).toEqual(['top', 'sobre', 'reputacao', 'servicos', 'agendamento', 'galeria', 'localizacao']);
  });

  it('todo item do menu aponta para uma seção que existe na página', () => {
    // Uma seção removida do page.tsx deixa o menu com link morto: o clique não
    // faz nada e a visitante conclui que o site está quebrado. Este teste liga
    // a navegação do config ao que a página realmente renderiza.
    const { container } = render(<Page />);
    const idsNaPagina = new Set(
      Array.from(container.querySelectorAll('[id]')).map((el) => el.id),
    );

    for (const item of siteConfig.sections.nav) {
      const alvo = item.href.replace('#', '');
      expect(idsNaPagina.has(alvo), `menu aponta para "#${alvo}", que não existe na página`).toBe(true);
    }
  });

  it('o caminho até o agendamento passa por poucas seções', () => {
    // A página existe para gerar solicitação de horário. Se o formulário for
    // empurrado para o fim por seções de portfólio, a conversão cai.
    //
    // O limite subiu de 3 para 4 quando a prova social entrou antes dos
    // serviços. Foi decisão, não acomodação: prova social trabalha A FAVOR da
    // conversão — ver "5,0 e 300 avaliações" antes de escolher o serviço é o
    // que dá confiança para agendar. Galeria e portfólio seguem depois do
    // formulário, e é isso que este teste continua protegendo.
    const { container } = render(<Page />);
    const ids = Array.from(container.querySelectorAll('section[id]')).map((s) => s.id);
    const posicao = ids.indexOf('agendamento');
    expect(posicao).toBeGreaterThan(-1);
    expect(posicao, 'agendamento ficou longe demais do topo').toBeLessThanOrEqual(4);
  });

  it('tem exatamente um h1', () => {
    const { container } = render(<Page />);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
  });

  it('tem landmark main', () => {
    const { container } = render(<Page />);
    expect(container.querySelector('main')).toBeInTheDocument();
  });
});
