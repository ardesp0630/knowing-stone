import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Stamped into the footer so anyone can tell whether the page in front of them
// is the build we just shipped or a cached copy.
const buildLabel = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
}).format(new Date())

export default defineConfig({
  // Relative base keeps assets working at any sub-path (GitHub Pages project site included).
  base: './',
  define: { __BUILD_LABEL__: JSON.stringify(buildLabel) },
  plugins: [react()],
  server: { port: 5188, strictPort: true, watch: { ignored: ['**/*.tmpdir/**', '**/*.tmp', '**/research/**', '**/tests/**', '**/.cache/**'] } },
  preview: { allowedHosts: ['tours-instruction-belt-differ.trycloudflare.com'] },
  build: { chunkSizeWarningLimit: 800 },
})
