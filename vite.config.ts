import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  // Relative base keeps assets working at any sub-path (GitHub Pages project site included).
  base: './',
  plugins: [react()],
  server: { port: 5188, strictPort: true, watch: { ignored: ['**/*.tmpdir/**', '**/*.tmp', '**/research/**', '**/tests/**', '**/.cache/**'] } },
  preview: { allowedHosts: ['tours-instruction-belt-differ.trycloudflare.com'] },
  build: { chunkSizeWarningLimit: 800 },
})
