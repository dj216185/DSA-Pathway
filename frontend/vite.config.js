import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Bundle ALL mermaid code into one static chunk.
          // Without this, Vite splits mermaid into dozens of tiny lazy chunks
          // (flowDiagram-xxx.js, chunk-xxx.js, channel-xxx.js …) whose
          // content-hash filenames change every build.  If the old index.js
          // is cached by Vercel's CDN but the new chunk files are already
          // deployed (or vice-versa), every chunk request returns 404 and
          // mermaid crashes with "error loading dynamically imported module".
          if (id.includes('mermaid') || id.includes('@mermaid-js')) {
            return 'mermaid-bundle';
          }
        },
      },
    },
    // Raise the warning threshold so the mermaid bundle doesn't spam CI logs
    chunkSizeWarningLimit: 2500,
  },
})
