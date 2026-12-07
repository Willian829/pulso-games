import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** Bibliotecas grandes e estáveis em arquivos próprios: ficam em cache entre versões do site. */
const VENDOR_GROUPS: [name: string, test: RegExp][] = [
  ['react', /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/],
  ['router', /[\\/]node_modules[\\/](react-router|react-router-dom|cookie|set-cookie-parser)[\\/]/],
  ['motion', /[\\/]node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/],
  ['icons', /[\\/]node_modules[\\/]lucide-react[\\/]/],
]

// base relativo: funciona em https://<usuario>.github.io/<repositorio>/ sem configuração extra
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          for (const [name, test] of VENDOR_GROUPS) if (test.test(id)) return name
        },
      },
    },
  },
})
