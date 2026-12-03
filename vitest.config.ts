import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@engine': path.resolve(__dirname, './engine'),
      '@data': path.resolve(__dirname, './data'),
      '@content': path.resolve(__dirname, './content'),
    },
  },
  test: {
    include: ['engine/**/*.test.ts', 'engine/**/*.test.tsx', 'src/**/*.test.ts', 'src/**/*.test.tsx'],
    environment: 'node',
    environmentMatchGlobs: [
      ['src/**', 'jsdom'],
      ['engine/**/*.test.tsx', 'jsdom'],
    ],
  },
});
