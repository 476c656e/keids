import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { DefaultTheme } from 'vitepress';
import { componentIds } from '../../src/web/navigation';

const root = fileURLToPath(new URL('../', import.meta.url));
const sections = [
  { name: 'design-system', text: '디자인 시스템', first: ['introduction', 'principles', 'color', 'typography', 'spacing'] },
  { name: 'design-system/components', text: '컴포넌트', first: ['index', ...componentIds] },
  { name: 'examples', text: '예제', first: ['profile'] },
  { name: 'lab', text: '실험실', first: ['transactions'] },
  { name: 'engineering', text: '엔지니어링', first: ['vite', 'http-caching', 'ownership', 'cloudflare-pages'] },
  { name: 'projects', text: '프로젝트', first: ['architecture', 'changelog'] },
];

// A new Markdown file in a section is discoverable without editing the menu.
const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .map(path => path.replaceAll('\\', '/'))
  .filter(path => path.endsWith('.md') && !path.startsWith('public/') && !path.startsWith('.'));

const groups = sections.map(({ name, text, first }) => {
  const items = files.filter(path => path.startsWith(name + '/') &&
    !sections.some(section => section.name.startsWith(name + '/') && path.startsWith(section.name + '/')),
  ).map(path => {
    const source = readFileSync(root + path, 'utf8');
    const title = source.match(/^# (.+)$/m)?.[1];
    if (!title) throw new Error(`${path}에 문서 제목(#)을 추가하세요.`);
    const slug = path.slice(0, -3);
    const order = first.indexOf(slug.split('/').at(-1)!);
    return { text: title, link: '/' + slug.replace(/\/index$/, '/'), order: order < 0 ? first.length : order };
  });
  items.sort((a, b) => a.order - b.order || a.text.localeCompare(b.text, 'ko'));
  const link = '/#' + name.split('/').at(-1);
  if (name === 'examples' || name === 'lab') return { text, link, items };
  return { text, link, collapsed: name === 'design-system/components', items };
});

export const sidebar: DefaultTheme.SidebarItem[] = [{ text: '문서 홈', link: '/' }, ...groups];
