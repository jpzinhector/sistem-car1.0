import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // A inicialização completa do AppModule é mais lenta que testes unitários.
    hookTimeout: 60_000,
    testTimeout: 30_000,
  },
});
