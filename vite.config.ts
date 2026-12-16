import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative, so the same build works at the root on Vercel and under /portfolio/ on GitHub Pages.
  base: './',
  plugins: [react()],
});
