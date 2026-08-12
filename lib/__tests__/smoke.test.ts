import { describe, it, expect } from 'vitest';

describe('ambiente de testes', () => {
  it('roda em jsdom com IntersectionObserver mockado', () => {
    expect(typeof window).toBe('object');
    expect(typeof IntersectionObserver).toBe('function');
  });

  it('tem matchMedia disponível', () => {
    expect(window.matchMedia('(min-width: 768px)').matches).toBe(false);
  });
});
