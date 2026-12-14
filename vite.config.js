import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const browser = mode === 'browser';
  return {
    root: fileURLToPath(new URL('.', import.meta.url)),
    plugins: [vue()],
    define: browser ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {},
    build: {
      outDir: browser ? 'dist/browser' : 'dist',
      lib: {
        entry: fileURLToPath(new URL(browser ? './src/browser.js' : './src/index.js', import.meta.url)),
        name: 'BambooPandaBrowser',
        fileName: browser ? () => 'bamboo-panda.js' : 'index',
        cssFileName: 'style',
        formats: browser ? ['iife'] : ['es'],
      },
      rollupOptions: { external: browser ? [] : ['vue'] },
    },
  };
});
