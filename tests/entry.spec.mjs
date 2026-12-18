import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { preview } from 'vite';
import { build } from 'vitepress';

const bookmarks = [
  ['/#/', '/'],
  ['/#/principles', '/design-system/principles'],
  ['/#/foundations/color', '/design-system/foundations/color'],
  ['/#/foundations/typography', '/design-system/foundations/typography'],
  ['/#/foundations/spacing', '/design-system/foundations/spacing'],
  ['/#/components', '/design-system/components/'],
  ...['button', 'text-field', 'switch', 'checkbox', 'list-row', 'badge', 'card', 'toast']
    .map(id => [`/#/components/${id}`, `/design-system/components/${id}`]),
  ['/#/patterns/filtered-list', '/design-system/patterns/filtered-list'],
  ['/#/examples/profile', '/examples/profile'],
  ['/#/lab/transactions', '/lab/transactions'],
];

test('the only home page is KEIDS Docs and uses the VitePress navigation', async ({ page }) => {
  const scripts = [];
  page.on('request', request => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
  });
  await page.goto('/');
  await expect(page.locator('main h1')).toContainText('KEIDS Docs');
  await expect(page.getByRole('button', { name: '문서 검색' })).toBeVisible();
  await expect(page.locator('.VPNavBarTitle a')).toHaveAttribute('href', '/');
  await expect(page.locator('main a[href^="/#/"], main a[href^="/docs/"]')).toHaveCount(0);
  expect(scripts).not.toContain('/src/main.ts');
  expect(scripts.filter(path => /(?:^|\/)(?:react|react-dom)(?=$|[./_-])/i.test(path))).toEqual([]);
});

test('old guide bookmarks reach the corresponding clean URLs', async ({ page }) => {
  for (const [path, target] of bookmarks) {
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: 'commit' });
      await expect(page).toHaveURL(target);
      await expect(page.locator('main h1')).toBeVisible();
    });
  }
});

test('old Docs paths preserve query strings and section fragments', async ({ page }) => {
  await page.goto('/docs/');
  await expect(page).toHaveURL('/');
  await page.goto('/docs/design-system/components/button?source=docs#button');
  await expect(page).toHaveURL('/design-system/components/button?source=docs#button');
  await expect(page.locator('#button')).toBeVisible();
  await page.goto('/#components');
  await expect(page).toHaveURL('/#components');
  await expect(page.locator('#components')).toBeVisible();
});

test('the static site contains a single app, working compatibility links and real Markdown downloads', async ({ page }, testInfo) => {
  const output = testInfo.outputPath('pages');
  await build('docs', { outDir: output });
  const home = await readFile(join(output, 'index.html'), 'utf8');
  expect(home).toContain('KEIDS Docs');
  expect(home).toContain('docs-cover');
  const headers = await readFile(join(output, '_headers'), 'utf8');
  expect(headers).toBe(await readFile('docs/public/_headers', 'utf8'));
  const publicFiles = headers.split(/\r?\n\r?\n/).find(rule => rule.startsWith('/v1/*'));
  expect(publicFiles).toContain('Access-Control-Allow-Origin: *');
  expect(publicFiles).toContain('Cache-Control: public, no-cache');
  const deployGuide = 'engineering/infrastructure/cloudflare-pages';
  expect(home).toContain(`href="/${deployGuide}"`);
  expect(await readdir(join(output, 'assets'))).not.toContain('guide.js');
  const redirect = await readFile(join(output, 'docs', 'index.html'), 'utf8');
  expect(redirect).toContain('location.replace');
  expect(redirect).not.toContain('id="app"');

  const server = await preview({
    configFile: false,
    build: { outDir: output },
    preview: { host: '127.0.0.1', port: 0 },
  });
  try {
    const url = server.resolvedUrls.local[0];
    await page.goto(url + 'docs/' + deployGuide);
    await expect(page).toHaveURL(url + deployGuide);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toContainText('Cloudflare Pages');
    await expect(main.getByRole('link', { name: 'design.keikei.dev', exact: true })).toHaveAttribute('href', 'https://design.keikei.dev/');
    await expect(main.getByRole('link', { name: 'keids.pages.dev', exact: true })).toHaveAttribute('href', 'https://keids.pages.dev/');
    await expect(main).toContainText('npm run deploy');
    await page.goto(url + 'docs/design-system/components/button?source=test#button');
    await expect(page).toHaveURL(url + 'design-system/components/button?source=test#button');
    await expect(page.getByRole('group', { name: '버튼 미리보기' })).toBeVisible();
    await page.goto(url + '#/patterns/filtered-list');
    await expect(page).toHaveURL(url + 'design-system/patterns/filtered-list');
    await page.reload();
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: '패턴 명세 내려받기' }).click(),
    ]);
    expect(file.suggestedFilename()).toBe('filtered-list.md');
    expect(await readFile(await file.path(), 'utf8')).toBe(await readFile('docs/design-system/patterns/filtered-list.md', 'utf8'));
    await page.goto(url + 'lab/transactions');
    await page.getByRole('button', { name: '필터 설정' }).click();
    await expect(page.getByRole('button', { name: '6건 보기' })).toBeVisible();
  } finally {
    await server.close();
  }
});
