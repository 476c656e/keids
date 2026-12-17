import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { componentGuidePlugin } from './scripts/component-guide.ts';
import { filteredListPlugin } from './scripts/filtered-list.ts';
import { docsServer } from './scripts/docs-server.ts';

const template = new URL('./index.html', import.meta.url);
const launchBlock = /<!-- guide-entry -->[\s\S]*?<!-- \/guide-entry -->/;
const guideScript = 'assets/guide.js';
const guideStyles = 'assets/guide.css';

function withEntry(html: string, entry: string) {
  if (!launchBlock.test(html)) throw new Error('index.html에 guide-entry 위치가 필요합니다.');
  return html.replace(launchBlock, entry);
}

// A source checkout can be opened directly. Vite replaces its launcher with
// either the dev module or the same build's relative, file-compatible assets.
const guideHtml: Plugin = {
  name: 'keids-guide-html',
  enforce: 'post',
  buildStart() {
    this.addWatchFile(fileURLToPath(template));
  },
  transformIndexHtml: {
    order: 'pre',
    handler(html, context) {
      if (!context.server || !launchBlock.test(html)) return html;
      return withEntry(html, '<link rel="icon" href="/keids-mark.png"><script type="module" src="/src/main.ts"></script>');
    },
  },
  generateBundle(_, bundle) {
    if (!bundle[guideScript] || !bundle[guideStyles]) this.error('가이드의 JavaScript 또는 CSS 산출물이 없습니다.');
    const entry = [
      '<link rel="icon" href="./keids-mark.png">',
      '<link rel="stylesheet" href="./' + guideStyles + '">',
      '<script defer src="./' + guideScript + '"></script>',
    ].join('\n    ');
    this.emitFile({ type: 'asset', fileName: 'index.html', source: withEntry(readFileSync(template, 'utf8'), entry) });
  },
};

export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4186 },
  plugins: [guideHtml, componentGuidePlugin(), filteredListPlugin(), docsServer()],
  build: {
    license: { fileName: 'third-party-licenses.txt' },
    modulePreload: false,
    cssCodeSplit: false,
    rolldownOptions: {
      input: fileURLToPath(new URL('./src/main.ts', import.meta.url)),
      output: {
        format: 'iife',
        codeSplitting: false,
        entryFileNames: guideScript,
        assetFileNames: asset => asset.names.some(name => name.endsWith('.css')) ? guideStyles : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
