import type { Plugin } from 'vite';

// Leave Markdown imports and downloads in the guide's Vite pipeline.
export function docsServer(): Plugin {
  return {
    name: 'keids-docs',
    apply: 'serve',
    configureServer(server) {
      const start = async () => {
        const { createServer } = await import('vitepress');
        return createServer('docs', {
          middlewareMode: true,
          hmr: server.httpServer ? { server: server.httpServer } : false,
        });
      };
      let docs: ReturnType<typeof start> | undefined;
      server.middlewares.use((req, res, next) => {
        const [path, query] = (req.url ?? '').split('?', 2);
        if (path === '/docs') {
          res.writeHead(302, { Location: '/docs/' }).end();
          return;
        }
        if (!path.startsWith('/docs/')) return next();
        if (path.endsWith('.md') && (!query || /(?:^|&)(?:url|keids-[^&]+)(?:&|$)/.test(query))) return next();
        docs ??= start();
        docs.then(site => site.middlewares(req, res, next)).catch(next);
      });
      server.httpServer?.once('close', () => docs?.then(site => site.close()));
    },
  };
}
