import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['**/__tests__/**/*.test.{ts,tsx}'],
    // Fixa o fuso para que os testes de data sejam determinísticos em qualquer
    // máquina. Sem isso, um runner em UTC não detecta o bug de parse UTC vs local.
    env: { TZ: 'America/Sao_Paulo' },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
      // next/font/google só funciona sob o compilador do Next (SWC/webpack);
      // em vitest ele resolve para um módulo vazio. Substituímos por um mock.
      'next/font/google': path.resolve(__dirname, './vitest.mocks/next-font-google.ts'),
    },
  },
});
