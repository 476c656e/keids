import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import type { Plugin } from 'vite';
import { componentIds } from '../src/web/navigation.ts';

export interface ComponentGuide {
  title: string;
  description: string;
  use: string;
  states: ReadonlyArray<readonly [string, string]>;
  code: string;
}

const markdown = new MarkdownIt({ html: false });
type Token = ReturnType<MarkdownIt['parse']>[number];

function inlineText(token: Token) {
  return (token.children?.map(child =>
    child.type === 'softbreak' || child.type === 'hardbreak' ? ' ' : child.content,
  ).join('') ?? token.content).trim();
}

function paragraph(tokens: Token[]) {
  if (tokens.length !== 3 || tokens[0].type !== 'paragraph_open') return '';
  return inlineText(tokens[1]);
}

function parseComponentGuide(file: string, source: string): ComponentGuide {
  const invalid = (detail: string): never => { throw new Error(`${file}: ${detail}`); };
  const tokens = markdown.parse(source, {});
  const headings = tokens.flatMap((token, index) =>
    token.type === 'heading_open' && token.level === 0 ? [index] : [],
  );
  const sections = headings.map((start, index) => ({
    level: tokens[start].tag,
    title: inlineText(tokens[start + 1]),
    body: tokens.slice(start + 3, headings[index + 1]),
  }));
  if (headings[0] !== 0 || sections.map(section => section.level).join() !== 'h1,h2,h2,h2' ||
      sections.slice(1).map(section => section.title).join() !== '미리보기,사용 가이드,코드 예제') {
    invalid('제목 뒤에 미리보기, 사용 가이드, 코드 예제 섹션이 필요합니다.');
  }

  const [intro, preview, usage, example] = sections;
  const description = paragraph(intro.body);
  if (!intro.title || !description) invalid('제목 아래 설명 문단이 필요합니다.');
  if (paragraph(preview.body) !== `<ComponentPreview name="${basename(file, '.md')}" />`) {
    invalid('미리보기 이름을 Markdown 파일 이름과 맞춰 주세요.');
  }

  const use = paragraph(usage.body.slice(0, 3));
  const table = usage.body.slice(3);
  if (!use || table.filter(token => token.level === 0).map(token => token.type).join() !== 'table_open,table_close') {
    invalid('사용 가이드는 사용법 문단과 상태 표로 구성해야 합니다.');
  }
  const rows = table.flatMap((token, index) => {
    if (token.type !== 'tr_open') return [];
    const end = table.findIndex((candidate, offset) => offset > index && candidate.type === 'tr_close');
    return [table.slice(index, end).filter(cell => cell.type === 'inline').map(inlineText)];
  });
  const [columns, ...body] = rows;
  if (columns?.join() !== '상태,설명' || body.length === 0) invalid('상태 표에 상태와 설명 열이 필요합니다.');
  const states = body.map(([name, detail, ...extra]) => {
    if (!name || !detail || extra.length) invalid('각 상태 행에 이름과 설명을 적어 주세요.');
    return [name, detail] as const;
  });

  const fences = example.body.filter(token => token.type === 'fence');
  const code = fences[0]?.content.trimEnd();
  if (fences.length !== 1 || fences[0].info.trim() !== 'ts' ||
      !code?.startsWith("import 'keids/styles.css';\n\n") || !/ from 'keids\/dom';/m.test(code)) {
    invalid('스타일과 keids/dom을 가져오는 TypeScript 예제 하나가 필요합니다.');
  }
  return { title: intro.title, description, use, states, code };
}

export function componentGuidePlugin(): Plugin {
  const moduleId = 'virtual:keids-component-guides';
  return {
    name: 'keids-component-guide',
    resolveId(id) {
      if (id === moduleId) return '\0' + moduleId;
    },
    load(id) {
      if (id !== '\0' + moduleId) return;
      // Only the catalog's registered components have a shared guide schema.
      const guides = Object.fromEntries(componentIds.map(name => {
        const file = fileURLToPath(new URL(`../docs/design-system/components/${name}.md`, import.meta.url));
        this.addWatchFile(file);
        return [name, parseComponentGuide(file, readFileSync(file, 'utf8'))];
      }));
      return `export default ${JSON.stringify(guides)};`;
    },
  };
}
