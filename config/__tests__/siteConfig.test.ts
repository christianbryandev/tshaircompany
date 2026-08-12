import { describe, it, expect } from 'vitest';
import { siteConfig } from '../siteConfig';

/**
 * Invariantes do molde: valem para qualquer cliente e viajam junto com o
 * projeto quando ele e duplicado. Os fatos deste salao em especifico (telefone,
 * quantidade de servicos, horario) ficam em siteConfig.cliente.test.ts, que e o
 * unico arquivo de teste a reescrever numa troca de cliente.
 */
describe('siteConfig — invariantes do molde', () => {
  it('tem WhatsApp só com dígitos e DDI', () => {
    expect(siteConfig.contact.whatsapp).toMatch(/^\d{12,13}$/);
  });

  it('numera os serviços em sequência, a partir de 01', () => {
    expect(siteConfig.services.length).toBeGreaterThan(0);
    const esperado = siteConfig.services.map((_, i) => String(i + 1).padStart(2, '0'));
    expect(siteConfig.services.map((s) => s.number)).toEqual(esperado);
  });

  it('usa slugs de serviço únicos', () => {
    const slugs = siteConfig.services.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('destaca no máximo um serviço', () => {
    // Dois destaques competem entre si e o layout perde a hierarquia.
    expect(siteConfig.services.filter((s) => s.featured).length).toBeLessThanOrEqual(1);
  });

  it('abre em pelo menos um dia, sempre com fechamento depois da abertura', () => {
    const dias = [0, 1, 2, 3, 4, 5, 6] as const;
    const abertos = dias.filter((d) => siteConfig.businessHours[d] !== null);
    expect(abertos.length).toBeGreaterThan(0);
    for (const dia of abertos) {
      const horario = siteConfig.businessHours[dia]!;
      expect(horario.open).toMatch(/^\d{2}:\d{2}$/);
      expect(horario.close).toMatch(/^\d{2}:\d{2}$/);
      expect(horario.close > horario.open, `dia ${dia} fecha antes de abrir`).toBe(true);
    }
  });

  it('usa ids de avaliação únicos', () => {
    const ids = siteConfig.reviews.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('aponta citações contextuais para avaliações existentes', () => {
    const ids = new Set(siteConfig.reviews.map((r) => r.id));
    for (const service of siteConfig.services) {
      if (service.quoteReviewId) expect(ids.has(service.quoteReviewId)).toBe(true);
    }
    const transformationsQuote = siteConfig.sections.transformations.quoteReviewId;
    if (transformationsQuote) expect(ids.has(transformationsQuote)).toBe(true);
  });

  it('aponta cada item da galeria para um serviço existente', () => {
    const slugs = new Set(siteConfig.services.map((s) => s.slug));
    for (const item of siteConfig.gallery) {
      if (item.serviceSlug) {
        expect(slugs.has(item.serviceSlug), `galeria aponta para serviço inexistente: ${item.id}`).toBe(true);
      }
    }
  });

  it('tem um rótulo de menu para cada item de navegação', () => {
    expect(siteConfig.sections.nav.length).toBeGreaterThan(0);
    for (const item of siteConfig.sections.nav) {
      expect(item.href.startsWith('#')).toBe(true);
      expect(item.label.length).toBeGreaterThan(0);
    }
  });

  it('tem sete nomes de dia da semana começando no domingo', () => {
    // A ordem espelha `businessHours`, indexado por Date#getDay.
    expect(siteConfig.sections.weekdays).toHaveLength(7);
    expect(siteConfig.sections.weekdays.every((d) => d.trim().length > 0)).toBe(true);
  });

  it('tem template de mensagem com todos os placeholders', () => {
    const t = siteConfig.booking.messageTemplate;
    for (const p of ['{nome}', '{servico}', '{data}', '{horario}', '{profissional}']) {
      expect(t).toContain(p);
    }
  });

  it('tem pelo menos um clipe no hero', () => {
    expect(siteConfig.heroClips.length).toBeGreaterThan(0);
  });

  it('não exibe preço em nenhum serviço', () => {
    for (const s of siteConfig.services) {
      expect(JSON.stringify(s)).not.toMatch(/R\$|preç/i);
    }
  });

  it('não promete horário confirmado no agendamento', () => {
    // Nao existe integracao com agenda: a pagina pergunta, nao reserva. Se a
    // copy passar a afirmar, o site promete o que nao pode cumprir.
    const texto = [
      siteConfig.booking.disclaimer,
      siteConfig.booking.messageTemplate,
      siteConfig.sections.booking.submitLabel,
      siteConfig.sections.booking.headline,
    ].join(' ');
    expect(texto).not.toMatch(/horário confirmado|confirmado na hora|reserva garantida|garantimos/i);
  });

  it('não usa travessão em nenhum texto', () => {
    expect(JSON.stringify(siteConfig)).not.toMatch(/[—–]/);
  });

  it('todo número do manifesto declara de onde saiu', () => {
    // Um texto anterior afirmava "há dezoito anos" a partir de uma avaliação que
    // falava em acompanhar o trabalho da profissional há 18 anos — inferência,
    // não fato. Exigir a fonte torna esse deslize visível na hora de escrever,
    // não meses depois no ar.
    expect(siteConfig.manifesto.facts.length).toBeGreaterThan(0);
    for (const fact of siteConfig.manifesto.facts) {
      expect(
        Boolean(fact.value.trim()) || Boolean(fact.dynamic),
        `fato sem valor nem regra de cálculo: ${fact.label}`,
      ).toBe(true);
      expect(fact.label.trim(), `fato sem descrição: ${fact.value}`).toBeTruthy();
      expect(fact.source.trim().length, `fato sem fonte: ${fact.value}`).toBeGreaterThan(10);
    }
  });

  it('só exibe tempo de casa quando há data de fundação verificada', () => {
    const dinamico = siteConfig.manifesto.facts.find((f) => f.dynamic === 'anosDeCasa');
    if (siteConfig.brand.foundedOn) {
      expect(siteConfig.brand.foundedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(dinamico).toBeDefined();
      expect(dinamico!.value).toBe('');
    } else {
      expect(dinamico).toBeUndefined();
    }
  });

  it('declara quando os números da reputação foram conferidos', () => {
    expect(siteConfig.socialProof.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // `sourceLabel` é opcional no tipo, mas um número sem origem declarada é
    // exatamente o que este projeto já publicou errado.
    expect(siteConfig.socialProof.sourceLabel?.trim()).toBeTruthy();
  });

  it('reproduz as avaliações exatamente como o material bruto do cliente', async () => {
    // Os textos são avaliações reais de pessoas reais. Uma edição silenciosa
    // (typo "corrigido", frase encurtada) passaria despercebida sem esta checagem.
    const { readFile } = await import('node:fs/promises');
    const raw = await readFile('content/reviews-raw.md', 'utf8');
    for (const review of siteConfig.reviews) {
      expect(raw, `avaliação ausente ou alterada: ${review.id}`).toContain(review.text);
      expect(raw, `autor ausente: ${review.id}`).toContain(review.author);
    }
  });

  it('nunca anuncia largura maior que a intrínseca (evita 404 no srcSet)', () => {
    const assets = [
      ...siteConfig.gallery.flatMap((g) => (g.image ? [g.image] : [])),
      ...siteConfig.services.flatMap((s) => (s.image ? [s.image] : [])),
      ...siteConfig.transformations.flatMap((t) => [t.before, t.after]),
    ];
    expect(assets.length).toBeGreaterThan(0);
    for (const a of assets) {
      expect(a.widths.length).toBeGreaterThan(0);
      for (const w of a.widths) {
        expect(w).toBeLessThanOrEqual(a.width);
      }
    }
  });
});
