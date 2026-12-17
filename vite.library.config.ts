import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  oxc: { jsx: { runtime: 'automatic' } },
  plugins: [{
    name: 'keids-css-types',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'styles.d.ts', source: 'export {};\n' });
    },
  }],
  build: {
    outDir: 'dist-lib',
    cssCodeSplit: false,
    lib: {
      entry: { index: 'src/library.ts', dom: 'src/dom/index.ts' },
      formats: ['es'],
      fileName: (_, name) => name + '.js',
      cssFileName: 'styles',
    },
    rolldownOptions: {
      external: id => /^react(?:-dom)?(?:\/|$)/.test(id),
    },
  },
});
