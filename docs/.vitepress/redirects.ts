import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { UserConfig } from 'vitepress';
import { catalog, componentLinks, filteredListPattern } from '../../src/web/navigation';

const previousRoutes: Record<string, string> = {
  '/': '/',
  '/principles': '/design-system/principles',
  '/foundations/color': '/design-system/foundations/color',
  '/foundations/typography': '/design-system/foundations/typography',
  '/foundations/spacing': '/design-system/foundations/spacing',
  '/components': catalog.path,
  '/patterns/filtered-list': filteredListPattern.path,
  '/examples/profile': '/examples/profile',
  '/lab/transactions': '/lab/transactions',
  ...Object.fromEntries(componentLinks.map(({ id, link }) => ['/components/' + id, link.path])),
};

// A fragment is only visible to the browser. Keep normal heading anchors intact.
export const legacyHashRedirect = `(() => {
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  const routes = ${JSON.stringify(previousRoutes)};
  const redirect = () => {
    if (!location.hash.startsWith('#/')) return;
    const path = location.hash.slice(1).replace(/\\/$/, '') || '/';
    const target = routes[path];
    if (target === '/') history.replaceState(history.state, '', '/' + location.search);
    else if (target) location.replace(target + location.search);
  };
  redirect();
  addEventListener('hashchange', redirect);
})();`;

// GitHub Pages serves static files, so old /docs/ bookmarks need a small redirect.
export const legacyPaths: Pick<UserConfig, 'vite' | 'buildEnd'> = {
  vite: {
    plugins: [{
      name: 'keids-docs-redirect',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url ?? '';
          if (url === '/favicon.ico') {
            res.writeHead(302, { Location: '/keids-mark.png' }).end();
            return;
          }
          const { pathname, search } = new URL(url, 'http://localhost');
          if (pathname !== '/docs' && !pathname.startsWith('/docs/')) return next();
          const target = pathname.slice('/docs'.length).replace(/^\/+/, '');
          res.writeHead(302, { Location: '/' + target + search }).end();
        });
      },
    }],
  },
  buildEnd({ outDir, pages }) {
    for (const page of pages) {
      const target = '/' + page.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
      const file = join(outDir, 'docs', page.replace(/\.md$/, '.html'));
      const url = encodeURI(target);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, `<!doctype html><html lang="ko"><meta charset="utf-8">
<meta name="robots" content="noindex"><link rel="canonical" href="${url}">
<title>KEIDS Docs</title><script>location.replace("${url}" + location.search + location.hash)</script>
<a href="${url}">이동한 문서 열기</a></html>\n`);
    }
  },
};
