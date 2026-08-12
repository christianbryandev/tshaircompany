// next/font/google depende do transform SWC do Next.js em build/dev; fora
// desse pipeline (Vite/vitest) o pacote real resolve para um módulo vazio.
// Este mock replica a forma do retorno (className/variable/style) o
// suficiente para os testes que importam componentes/layouts que usam essas
// fontes.
type FontOptions = { variable?: string };

function mockFontLoader(options: FontOptions = {}) {
  const variable = options.variable ?? '--font-mock';
  return {
    className: 'font-mock',
    variable,
    style: { fontFamily: 'mock' },
  };
}

export const Bodoni_Moda = mockFontLoader;
export const Inter_Tight = mockFontLoader;
