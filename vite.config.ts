import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Aumenta o limite para silenciar o aviso de "chunk size" (padrão 500kb)
    // O SDK do Google GenAI e o React juntos podem passar desse limite
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        // Divide o código em pedaços menores (chunks) para melhor performance
        // Separa bibliotecas de terceiros (vendor) do código da aplicação
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
      },
    },
  },
});