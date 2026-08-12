import { describe, it, expect } from 'vitest';
import { buildBookingMessage, buildWhatsAppUrl } from '../whatsapp';
import { siteConfig } from '@/config/siteConfig';

const template = siteConfig.booking.messageTemplate;

// Saudacao e despedida saem do template, nao escritas aqui: o teste protege o
// comportamento de montagem da mensagem, que nao muda de cliente para cliente.
const linhas = template.split('\n');
const saudacao = linhas[0];
const despedida = linhas[linhas.length - 1];

// Telefone ficticio: `buildWhatsAppUrl` so concatena, e o numero real do cliente
// nao acrescenta nada ao que esta sendo verificado.
const TELEFONE = '5511999999999';

const base = {
  name: 'Maria Silva',
  service: 'Cortes Curtos',
  date: '11/08/2026',
  time: '14:30',
};

describe('buildBookingMessage', () => {
  it('preenche todos os campos', () => {
    const msg = buildBookingMessage(base, template);
    expect(msg).toContain('Nome: Maria Silva');
    expect(msg).toContain('Serviço: Cortes Curtos');
    expect(msg).toContain('Data: 11/08/2026');
    expect(msg).toContain('Horário: 14:30');
  });

  it('remove a linha de profissional inteira quando não há profissional', () => {
    const msg = buildBookingMessage(base, template);
    expect(msg).not.toContain('Profissional');
    expect(msg).not.toContain('{profissional}');
  });

  it('inclui a linha de profissional quando há um selecionado', () => {
    const msg = buildBookingMessage({ ...base, professional: 'Marcilene' }, template);
    expect(msg).toContain('Profissional: Marcilene');
  });

  it('trata string vazia de profissional como ausente', () => {
    const msg = buildBookingMessage({ ...base, professional: '   ' }, template);
    expect(msg).not.toContain('Profissional');
  });

  it('preserva a saudação e a despedida com emoji', () => {
    const msg = buildBookingMessage(base, template);
    expect(msg.startsWith(saudacao)).toBe(true);
    expect(msg.trimEnd().endsWith(despedida)).toBe(true);
    // A despedida do template tem emoji; perder isso silenciosamente esvazia o teste.
    expect(despedida).toMatch(/\p{Extended_Pictographic}/u);
  });

  it('não deixa nenhum placeholder por substituir', () => {
    const msg = buildBookingMessage({ ...base, professional: 'Ma' }, template);
    expect(msg).not.toMatch(/\{[a-z]+\}/);
  });

  it('não colapsa nem duplica as linhas em branco intencionais ao remover a de profissional', () => {
    // O template tem linhas em branco de propósito (separando saudação, campos
    // e despedida). Remover a linha de profissional não pode transformar uma
    // dessas em linha dupla, nem deixar uma linha em branco extra no lugar dela.
    const msg = buildBookingMessage(base, template);
    expect(msg).not.toContain('\n\n\n');
  });

  it('produz a mensagem exata quando não há profissional selecionado', () => {
    const msg = buildBookingMessage(base, template);
    // O esperado e montado a partir do template por um caminho independente do
    // codigo sob teste: remove a linha do profissional e substitui o resto.
    const esperado = linhas
      .filter((linha) => !linha.includes('{profissional}'))
      .map((linha) =>
        linha
          .replace('{nome}', base.name)
          .replace('{servico}', base.service)
          .replace('{data}', base.date)
          .replace('{horario}', base.time),
      )
      .join('\n');
    expect(msg).toBe(esperado);
  });

  it('não reinterpreta um valor que parece um placeholder', () => {
    // Nome digitado como "{servico}" não pode virar o nome do serviço.
    const msg = buildBookingMessage({ ...base, name: '{servico}' }, template);
    expect(msg).toContain('Nome: {servico}');
    expect(msg).toContain('Serviço: Cortes Curtos');
  });

  it('preserva cifrões no valor', () => {
    // `$&` e `$1` são padrões especiais de String.replace; não podem expandir.
    const msg = buildBookingMessage({ ...base, name: 'R$ 50 $& $1' }, template);
    expect(msg).toContain('Nome: R$ 50 $& $1');
  });
});

describe('buildWhatsAppUrl', () => {
  it('monta a URL do wa.me com o telefone', () => {
    const url = buildWhatsAppUrl(TELEFONE, 'oi');
    expect(url.startsWith(`https://wa.me/${TELEFONE}?text=`)).toBe(true);
  });

  it('codifica quebras de linha como %0A', () => {
    expect(buildWhatsAppUrl(TELEFONE, 'a\nb')).toContain('a%0Ab');
  });

  it('codifica emoji e acentos', () => {
    const url = buildWhatsAppUrl(TELEFONE, 'Olá ✨');
    expect(url).toContain('Ol%C3%A1');
    expect(url).toContain('%E2%9C%A8');
  });

  it('faz round-trip da mensagem completa sem perda', () => {
    const msg = buildBookingMessage(base, template);
    const url = buildWhatsAppUrl(TELEFONE, msg);
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toBe(msg);
  });
});
