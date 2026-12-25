import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  // Allow the GitHub Codespaces preview address
  server: { allowedHosts: ['.app.github.dev'] },
});
