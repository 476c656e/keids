import patternMarkup from '../../docs/design-system/patterns/filtered-list.md?keids-filtered-list';
import patternUrl from '../../docs/design-system/patterns/filtered-list.md?url&inline';
import { distributionUrl } from './distribution.json';
import { el } from './elements';
import { catalog, transactionLab } from './navigation';

export function renderFilteredListPattern(): HTMLElement {
  const article = el('article', 'kf-guide');
  const template = el('template');
  // The build renders this Markdown with raw HTML disabled.
  template.innerHTML = patternMarkup;
  article.append(template.content);

  const download = el('a', 'kf-link kf-download', '패턴 명세 내려받기');
  download.href = patternUrl;
  download.download = 'filtered-list.md';
  article.querySelector('header')!.append(download);

  const origin = new URL(distributionUrl).origin;
  const routes = [catalog.path, transactionLab.path];
  for (const link of article.querySelectorAll('a')) {
    const address = new URL(link.href);
    if (address.origin === origin && address.pathname === '/' && routes.includes(address.hash.slice(1))) {
      link.href = address.hash;
      link.classList.add('kf-link');
    }
  }

  return article;
}
