import { readFileSync } from 'node:fs';
import MarkdownIt from 'markdown-it';
import type { Plugin } from 'vite';

const markdown = new MarkdownIt({ html: false });
type Tokens = ReturnType<MarkdownIt['parse']>;

function sections(tokens: Tokens, tag: 'h2' | 'h3') {
  const starts = tokens.flatMap((token, index) =>
    token.type === 'heading_open' && token.tag === tag && token.level === 0 ? [index] : [],
  );
  return {
    intro: tokens.slice(0, starts[0]),
    items: starts.map((start, index) => ({
      title: tokens[start + 1].content,
      body: tokens.slice(start + 3, starts[index + 1]),
    })),
  };
}

function renderPattern(source: string): string {
  const environment = {};
  const render = (tokens: Tokens) => markdown.renderer.render(tokens, markdown.options, environment);
  const pattern = sections(markdown.parse(source, environment), 'h2');
  const ids = ['timing', 'layout', 'cancellation', 'empty'];
  const content = pattern.items.map(({ title, body }, index) => {
    const id = `filtered-list-${ids[index] ?? index + 1}`;
    const children = sections(body, 'h3');
    const groups = children.items.map(item =>
      `<div><dt>${markdown.renderInline(item.title, environment)}</dt><dd>${render(item.body)}</dd></div>`,
    );
    const definitionList = groups.length
      ? `<dl class="${index === 0 ? 'kf-comparison' : 'kf-layout'}">${groups.join('')}</dl>`
      : '';
    return `<section class="kf-section" aria-labelledby="${id}">
      <h2 id="${id}">${markdown.renderInline(title, environment)}</h2>
      ${render(children.intro)}${definitionList}
    </section>`;
  });
  return `<header class="page-intro">${render(pattern.intro)}</header>${content.join('')}`;
}

export function filteredListPlugin(): Plugin {
  return {
    name: 'keids-filtered-list',
    enforce: 'pre',
    load(id) {
      const [file, query] = id.split('?', 2);
      if (!file.endsWith('.md') || !new URLSearchParams(query).has('keids-filtered-list')) return;
      this.addWatchFile(file);
      return `export default ${JSON.stringify(renderPattern(readFileSync(file, 'utf8')))};`;
    },
  };
}
