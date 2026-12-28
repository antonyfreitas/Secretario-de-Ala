import { mkdirSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Identificador desta versão do site (commit da Vercel; fora dela, a hora do build). */
const idBuild = (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 7) || Date.now().toString(36);

/** Grava dist/versao.json: o site consulta esse arquivo para saber se saiu uma versão nova. */
function versaoJson(): Plugin {
  return {
    name: 'versao-json',
    apply: 'build',
    closeBundle() {
      mkdirSync('dist', { recursive: true });
      writeFileSync('dist/versao.json', JSON.stringify({ id: idBuild }) + '\n');
    },
  };
}

export default defineConfig({
  plugins: [react(), versaoJson()],
  define: { __BUILD_ID__: JSON.stringify(idBuild) },
  build: { sourcemap: false, assetsInlineLimit: 0 },
});
