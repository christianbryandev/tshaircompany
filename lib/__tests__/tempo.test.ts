import { describe, it, expect } from 'vitest';
import { anosCompletosDesde } from '../tempo';

// O proprietário informou: em 07/07/2023 o salão completou 10 anos.
const ABERTURA = '2013-07-07';

describe('anosCompletosDesde', () => {
  it('bate com a data que o proprietário informou', () => {
    expect(anosCompletosDesde(ABERTURA, new Date(2023, 6, 7))).toBe(10);
  });

  it('conta 13 anos hoje', () => {
    expect(anosCompletosDesde(ABERTURA, new Date(2026, 7, 9))).toBe(13);
  });

  it('só vira no dia do aniversário, não na virada do ano', () => {
    // Este é o motivo de guardar a data e não só o ano: contando por ano,
    // o site anunciaria 14 anos durante os seis meses anteriores à data.
    expect(anosCompletosDesde(ABERTURA, new Date(2027, 0, 1))).toBe(13);
    expect(anosCompletosDesde(ABERTURA, new Date(2027, 6, 6))).toBe(13);
    expect(anosCompletosDesde(ABERTURA, new Date(2027, 6, 7))).toBe(14);
  });

  it('acompanha os anos seguintes sem ninguém editar o config', () => {
    expect(anosCompletosDesde(ABERTURA, new Date(2030, 6, 7))).toBe(17);
  });

  it('não devolve número negativo antes da abertura', () => {
    expect(anosCompletosDesde(ABERTURA, new Date(2010, 0, 1))).toBe(0);
  });
});
