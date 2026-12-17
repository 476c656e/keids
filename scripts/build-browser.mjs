import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import distribution from '../src/web/distribution.json' with { type: 'json' };

const root = fileURLToPath(new URL('../', import.meta.url));
const library = join(root, 'dist-lib');
const channel = new URL(distribution.distributionUrl);
const output = join(root, 'dist', basename(channel.pathname));
mkdirSync(output, { recursive: true });

for (const file of ['styles.css', 'dom.js']) {
  copyFileSync(join(library, file), join(output, file));
}

// A URL import needs an ambient module. The wrapper already makes its members ambient.
const declarations = readFileSync(join(library, 'dom/index.d.ts'), 'utf8')
  .trimEnd()
  .replace(/^export declare /gm, 'export ')
  .replace(/^(.+)/gm, '  $1');
const moduleUrl = new URL('dom.js', channel);
writeFileSync(join(output, 'keids.d.ts'), `declare module '${moduleUrl}' {\n${declarations}\n}\n`);
