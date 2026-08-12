import { describe, it, expect } from 'vitest';
import { theme, themeToCssVars } from '../theme';

describe('theme', () => {
  it('expõe os cinco tokens da paleta mais a exceção das estrelas', () => {
    // `star` é a única cor fora do preto e branco, adicionada por decisão do
    // cliente para as estrelas da nota. A lista fechada existe para uma sexta
    // cor não entrar sem que alguém precise justificar aqui.
    expect(Object.keys(theme.colors).sort()).toEqual(
      ['grey20', 'grey60', 'ink', 'line', 'paper', 'star'].sort(),
    );
  });

  it('mantém a exceção restrita às estrelas', () => {
    expect(theme.colors.star).toBe('#E0B44A');
  });

  it('usa os valores hexadecimais exatos do spec', () => {
    expect(theme.colors.ink).toBe('#0A0A0A');
    expect(theme.colors.paper).toBe('#FAF9F7');
    expect(theme.colors.grey60).toBe('#6B6B6B');
    expect(theme.colors.grey20).toBe('#C9C7C4');
    expect(theme.colors.line).toBe('#E8E6E3');
  });

  it('converte tokens em CSS custom properties', () => {
    const vars = themeToCssVars(theme);
    expect(vars['--color-ink']).toBe('#0A0A0A');
    expect(vars['--color-grey-60']).toBe('#6B6B6B');
    expect(vars['--tracking-label']).toBe('0.18em');
  });
});
