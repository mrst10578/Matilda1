import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));

// Independent-worktree bridge: reads sibling modules without copying or editing them.
// Local integrated modules always take precedence. Missing modules are honest fallbacks.
function workspaceModules() {
  const resolved = new Map();
  return {
    name: 'matilda-workspace-modules',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer?.endsWith('/src/main.js')) return;
      const name = /^\.\/(engine|learning)\.js$/.exec(source)?.[1];
      if (!name) return;
      const local = path.join(root, 'src', `${name}.js`);
      const sibling = path.join(root, '..', name, 'src', `${name}.js`);
      const target = existsSync(local) ? local : existsSync(sibling) ? sibling : null;
      resolved.set(name, target);
      if (target) return target;
      return `\0matilda-missing-${name}`;
    },
    load(id) {
      if (id === '\0matilda-missing-engine') return 'export const createEngine = null;';
      if (id === '\0matilda-missing-learning') return 'export const createLearning = null;';
    },
    buildEnd() {
      for (const [name, target] of resolved) {
        if (!target) this.warn(`${name}.js is not available: output displays the explicit development fallback.`);
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [workspaceModules(), ...(mode === 'standalone' ? [viteSingleFile()] : [])],
  resolve: { alias: [
    { find: /^three\/addons\//, replacement: `${path.join(root, 'node_modules/three/examples/jsm')}/` },
    { find: /^three$/, replacement: path.join(root, 'node_modules/three/build/three.module.js') },
  ] },
  server: { fs: { allow: [path.resolve(root, '..')] } },
  build: {
    outDir: mode === 'standalone' ? 'dist-standalone' : 'dist',
    assetsInlineLimit: 160000,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
}));
