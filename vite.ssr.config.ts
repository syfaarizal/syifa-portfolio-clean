import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Separate from vite.config.ts on purpose: the client config's manualChunks
// (which includes 'react') conflicts with an SSR build, where react is external.
export default defineConfig({
  plugins: [react()],
  build: {
    ssr: 'scripts/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
    minify: false,
    cssCodeSplit: false,
    rollupOptions: {
      external: ['react', 'react-dom', 'react-dom/server'],
      output: {
        inlineDynamicImports: true,
      },
    },
  },
})
