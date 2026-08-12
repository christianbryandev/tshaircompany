import { describe, it, expect } from 'vitest';
import {
  isOpenOn, generateTimeSlots, slotsForDate, nextOpenDate,
  toDateInputValue, parseDateInputValue, formatDateBR, nextOpenDates,
} from '../schedule';
import type { BusinessHours } from '@/config/types';

const hours: BusinessHours = {
  0: null,
  1: null,
  2: { open: '08:00', close: '18:00' },
  3: { open: '08:00', close: '18:00' },
  4: { open: '08:00', close: '18:00' },
  5: { open: '08:00', close: '18:00' },
  6: { open: '08:00', close: '18:00' },
};

// 2026-08-10 é uma segunda-feira.
const segunda = new Date(2026, 7, 10);
const terca = new Date(2026, 7, 11);
const domingo = new Date(2026, 7, 16);

describe('isOpenOn', () => {
  it('fecha na segunda', () => expect(isOpenOn(segunda, hours)).toBe(false));
  it('fecha no domingo', () => expect(isOpenOn(domingo, hours)).toBe(false));
  it('abre na terça', () => expect(isOpenOn(terca, hours)).toBe(true));
});

describe('generateTimeSlots', () => {
  it('gera slots de 30min de 08:00 até 17:30', () => {
    const slots = generateTimeSlots({ open: '08:00', close: '18:00' }, 30);
    expect(slots[0]).toBe('08:00');
    expect(slots[1]).toBe('08:30');
    expect(slots.at(-1)).toBe('17:30');
    expect(slots).toHaveLength(20);
  });

  it('não inclui o horário de fechamento', () => {
    const slots = generateTimeSlots({ open: '08:00', close: '18:00' }, 30);
    expect(slots).not.toContain('18:00');
  });

  it('aceita passo de 60 minutos', () => {
    const slots = generateTimeSlots({ open: '08:00', close: '12:00' }, 60);
    expect(slots).toEqual(['08:00', '09:00', '10:00', '11:00']);
  });
});

describe('slotsForDate', () => {
  it('retorna vazio em dia fechado', () => {
    expect(slotsForDate(segunda, hours, 30)).toEqual([]);
  });
  it('retorna os slots do dia aberto', () => {
    expect(slotsForDate(terca, hours, 30)).toHaveLength(20);
  });
});

describe('nextOpenDate', () => {
  it('pula a segunda e cai na terça', () => {
    expect(nextOpenDate(segunda, hours).getDay()).toBe(2);
  });
  it('devolve o próprio dia quando já está aberto', () => {
    expect(nextOpenDate(terca, hours).getDate()).toBe(11);
  });
  it('do domingo vai para a terça', () => {
    const next = nextOpenDate(domingo, hours);
    expect(next.getDay()).toBe(2);
    expect(next.getDate()).toBe(18);
  });
  it('termina mesmo quando a semana inteira está fechada', () => {
    const sempreFechado: BusinessHours = {};
    const result = nextOpenDate(terca, sempreFechado);
    expect(result).toBeInstanceOf(Date);
  });
});

describe('conversão de datas', () => {
  it('serializa para o formato do input date', () => {
    expect(toDateInputValue(new Date(2026, 7, 11))).toBe('2026-08-11');
  });

  it('faz round-trip sem deslocar por fuso horário', () => {
    const parsed = parseDateInputValue('2026-08-11');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(7);
    expect(parsed.getDate()).toBe(11);
  });

  it('formata em pt-BR', () => {
    expect(formatDateBR(parseDateInputValue('2026-08-11'))).toBe('11/08/2026');
  });
});

describe('nextOpenDates', () => {
  it('lista só dias abertos, em ordem', () => {
    const dias = nextOpenDates(segunda, hours, 4);
    expect(dias).toHaveLength(4);
    // Segunda é fechado, então começa na terça e pula o domingo seguinte
    expect(dias.map((d) => d.getDay())).toEqual([2, 3, 4, 5]);
    for (const d of dias) expect(isOpenOn(d, hours)).toBe(true);
  });

  it('inclui o próprio dia quando ele está aberto', () => {
    expect(nextOpenDates(terca, hours, 1)[0].getDate()).toBe(11);
  });

  it('pula o domingo ao virar a semana', () => {
    const dias = nextOpenDates(new Date(2026, 7, 15), hours, 2); // sábado
    expect(dias.map((d) => d.getDay())).toEqual([6, 2]);
  });

  it('termina sem travar quando nenhum dia abre', () => {
    expect(nextOpenDates(terca, {}, 3)).toEqual([]);
  });
});
