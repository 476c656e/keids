import { expect, test } from '@playwright/test';
import { createServer } from 'vite';

let server;
let fixtureUrl;

test.beforeAll(async () => {
  server = await createServer({
    configFile: false,
    server: { host: '127.0.0.1', port: 0, hmr: false },
    optimizeDeps: { entries: ['tests/fixtures/library.html'] },
  });
  await server.listen();
  fixtureUrl = new URL('tests/fixtures/library.html', server.resolvedUrls.local[0]).href;
});

test.afterAll(async () => {
  await server?.close();
});

test('hidden library components and their field copy are rendered without being displayed', async ({ page }) => {
  await page.goto(fixtureUrl);
  for (const element of [
    page.getByText('숨겨진 버튼', { exact: true }),
    page.getByText('숨겨진 카드 내용', { exact: true }),
    page.locator('input[name="hidden-field"]'),
    page.getByText('숨겨진 필드 레이블', { exact: true }),
    page.getByText('숨겨진 필드 도움말', { exact: true }),
  ]) {
    await expect(element).toHaveCount(1);
    await expect(element).toBeHidden();
  }
});

test('ListRow keeps the title and a long trailing action inside a 320px parent', async ({ page }) => {
  await page.goto(fixtureUrl);
  const container = page.getByRole('region', { name: '좁은 목록 행' });
  const title = container.getByRole('heading', { name: '알림 이력' });
  const action = container.getByRole('button', { name: 'ExportAccountPreferencesAndNotificationHistoryAsAnArchive' });
  await expect(title).toBeVisible();
  await expect(action).toBeVisible();

  const layout = await container.evaluate((region) => {
    const parent = region.getBoundingClientRect();
    const fitsHorizontally = (bounds) => bounds.width > 0 && bounds.left >= parent.left - 1 && bounds.right <= parent.right + 1;
    const textFits = (element) => {
      const text = document.createRange();
      text.selectNodeContents(element);
      return fitsHorizontally(text.getBoundingClientRect());
    };
    const button = region.querySelector('button');
    return {
      width: region.clientWidth,
      overflow: region.scrollWidth - region.clientWidth,
      titleFits: textFits(region.querySelector('h2')),
      actionFits: fitsHorizontally(button.getBoundingClientRect()) && textFits(button),
    };
  });
  expect(layout.width).toBe(320);
  expect(layout.overflow).toBeLessThanOrEqual(1);
  expect(layout.titleFits).toBe(true);
  expect(layout.actionFits).toBe(true);
  await action.click();
  await expect(page.getByRole('status')).toHaveText('알림 이력을 준비했어요.');
});
