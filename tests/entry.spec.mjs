import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test as base } from '@playwright/test';
import { build } from 'vite';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const sourceMark = join(projectRoot, 'public', 'keids-mark.png');
const test = base.extend({
  isolatedSource: async ({}, use) => {
    const directory = await mkdtemp(join(tmpdir(), 'keids-entry-'));
    try {
      const source = join(directory, 'index.html');
      await copyFile(join(projectRoot, 'index.html'), source);
      await mkdir(join(directory, 'public'));
      await copyFile(sourceMark, join(directory, 'public', 'keids-mark.png'));
      await use({ directory, source: pathToFileURL(source) });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  },
});

async function expectOverview(page) {
  const main = page.getByRole('main');
  await expect(page).toHaveTitle('개요 · KEIDS Design System');
  await expect(main.getByRole('heading', { name: 'KEIDS Design System', level: 1 })).toBeVisible();
  const hero = main.locator('img.hero-art');
  await expect(hero).toBeVisible();
  await expect(hero).toHaveCSS('position', 'absolute');
  await expect.poll(() => hero.evaluate(image => image.naturalWidth)).toBe(1774);
}

async function expectLaunchInstructions(page, sourceFile, deepLink) {
  const runtimeErrors = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  const source = new URL(deepLink, sourceFile).href;
  await page.goto(source);
  await expect(page).toHaveURL(source);
  const launcher = page.getByRole('main');
  await expect(launcher.getByRole('heading', { name: 'KEIDS Design System', level: 1 })).toBeVisible();
  await expect(launcher.getByText('npm run dev', { exact: true })).toBeVisible();
  await expect(launcher.getByText('npm run build', { exact: true })).toBeVisible();
  await expect(launcher.getByRole('link', { name: 'Vite 가이드 열기' }))
    .toHaveAttribute('href', `http://127.0.0.1:5173/${deepLink}`);
  expect(runtimeErrors).toEqual([]);
}

test('Vite development mounts the TypeScript guide without React requests', async ({ page }) => {
  const scripts = new Set();
  page.on('request', request => {
    if (request.resourceType() === 'script') scripts.add(new URL(request.url()).pathname);
  });

  await page.goto('/#/');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'KEIDS Design System', level: 1 })).toBeVisible();
  await expect(page.locator('script[type="module"][src="/src/main.ts"]')).toHaveCount(1);
  await main.getByRole('link', { name: '컴포넌트 탐색' }).click();
  await expect(main.getByRole('heading', { name: '컴포넌트', exact: true, level: 1 })).toBeVisible();

  const reactModule = /(?:^|\/)(?:@react-refresh|lucide-react|react-dom|react)(?=$|[./_@-])/i;
  expect(scripts.has('/src/main.ts')).toBe(true);
  expect([...scripts].filter(path => reactModule.test(path))).toEqual([]);
});

test('the source file keeps its URL while loading the Vite build, which also opens directly', async ({ page, isolatedSource }) => {
  const output = join(isolatedSource.directory, 'dist');
  await build({
    root: projectRoot,
    configFile: join(projectRoot, 'vite.config.ts'),
    cacheDir: join(isolatedSource.directory, 'cache'),
    logLevel: 'silent',
    build: { outDir: output, emptyOutDir: true },
  });

  const runtimeErrors = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  await page.emulateMedia({ colorScheme: 'light' });
  const builtEntry = pathToFileURL(join(output, 'index.html'));
  const query = '?origin=source%20checkout';
  const sourceDeepLink = new URL(`${query}#/components/button`, isolatedSource.source).href;
  await page.goto(sourceDeepLink);
  await expect(page).toHaveTitle('버튼 · KEIDS Design System');
  await expect(page).toHaveURL(sourceDeepLink);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Button', level: 1 })).toBeVisible();
  const preview = main.getByRole('region', { name: '미리보기' });
  const save = preview.getByRole('button', { name: '변경사항 저장' });
  await expect(save).toHaveCSS('min-height', '48px');
  await save.click();
  await expect(preview.getByRole('status')).toHaveText('예제 작업이 완료됐어요.');

  await page.getByRole('link', { name: 'KEIDS 개요', exact: true }).click();
  await expect(page).toHaveURL(new URL(`${query}#/`, isolatedSource.source).href);
  await expectOverview(page);

  const direct = new URL('?origin=direct#/', builtEntry).href;
  await page.goto(direct);
  await expect(page).toHaveURL(direct);
  await expectOverview(page);
  await main.getByRole('button', { name: '추가', exact: true }).click();
  await expect(main.getByRole('button', { name: '추가됨', exact: true })).toBeVisible();

  const patternSource = await readFile(join(projectRoot, 'docs', 'design-system', 'patterns', 'filtered-list.md'), 'utf8');
  for (const entry of [isolatedSource.source, builtEntry]) {
    await page.goto(new URL('#/patterns/filtered-list', entry).href);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      main.getByRole('link', { name: '패턴 명세 내려받기' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('filtered-list.md');
    expect(await readFile(await download.path(), 'utf8')).toBe(patternSource);
  }
  expect(runtimeErrors).toEqual([]);
});

test('the source file without a build shows launch instructions and a deep Vite link', async ({ page, isolatedSource }) => {
  await expectLaunchInstructions(page, isolatedSource.source, '?origin=unbuilt#/foundations/color');
});

test('an isolated favicon in dist leaves the source launch instructions available', async ({ page, isolatedSource }) => {
  const output = join(isolatedSource.directory, 'dist');
  await mkdir(output);
  await copyFile(sourceMark, join(output, 'keids-mark.png'));
  await expectLaunchInstructions(page, isolatedSource.source, '?origin=stale-build#/foundations/color');
});
