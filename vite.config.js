import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/go10ngon/',
  plugins: [svelte(), tailwindcss()],
  server: { port: 5190, strictPort: true },
  preview: { port: 4190, strictPort: true },
  test: { include: ['src/**/*.test.js'], environment: 'node' },
});
