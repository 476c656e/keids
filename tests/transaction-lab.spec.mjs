import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { build } from 'vite';

const route = '/#/lab/transactions';
const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const transactions = ['동네 서점', '모임 정산', '원두 구독', '도서 환불', '주말 마켓', '전시 관람'];
const transactionName = new RegExp(`^(?:${transactions.join('|')})$`);

function results(page) {
  return page.locator('main').getByText(transactionName);
}

function labHeading(page) {
  return page.getByRole('heading', { name: '거래내역 필터', exact: true, level: 1 });
}

function radio(group, name) {
  return group.getByRole('radio', { name, exact: true });
}

function radioGroup(scope, name) {
  return scope.getByRole('radiogroup', { name, exact: true });
}

function action(scope, name) {
  return scope.getByRole('button', { name, exact: true });
}

async function openFilter(page) {
  const trigger = action(page, '필터 설정');
  const dialog = page.getByRole('dialog', { name: '조회 조건', exact: true });
  await trigger.click();
  await expect(dialog).toBeVisible();
  return { dialog, trigger };
}

async function clickBackdrop(page, dialog) {
  const { width, height } = page.viewportSize();
  const rect = await dialog.boundingBox();
  const clearPoint = [
    [8, 8], [width - 8, 8], [8, height - 8], [width - 8, height - 8],
  ].find(([x, y]) => x < rect.x || x > rect.x + rect.width || y < rect.y || y > rect.y + rect.height);
  expect(clearPoint, 'a real pointer position outside the modal bounds').toBeDefined();
  await page.mouse.move(rect.x + rect.width / 2, rect.y + 8);
  await page.mouse.down();
  await page.mouse.move(...clearPoint);
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await page.mouse.click(...clearPoint);
}

test('the transaction kind is a native radio group with immediate keyboard filtering', async ({ page }) => {
  await page.goto('/#/');
  const entry = page.getByRole('main').getByRole('link', { name: /^거래내역 필터 실험/ });
  await expect(entry).toHaveAttribute('href', '#/lab/transactions');
  await entry.click();
  await expect(page).toHaveURL(route);
  await expect(labHeading(page)).toBeVisible();
  const kind = radioGroup(page, '거래 종류');
  const all = radio(kind, '전체');
  const income = radio(kind, '입금');
  const expense = radio(kind, '출금');
  await expect(all).toHaveAttribute('type', 'radio');
  await expect(all).toBeChecked();
  await expect(results(page)).toHaveText(transactions);
  const dates = page.getByRole('list', { name: '조회 결과', exact: true }).locator('time');
  expect(await dates.evaluateAll(elements => elements.map(element => element.dateTime))).toEqual([
    '2026-12-04', '2026-12-03', '2026-12-01', '2026-11-28', '2026-11-17', '2026-10-23',
  ]);

  await all.press('ArrowRight');
  await expect(income).toBeFocused();
  await expect(income).toBeChecked();
  await expect(results(page)).toHaveText(['모임 정산', '도서 환불']);
  await income.press('ArrowRight');
  await expect(expense).toBeFocused();
  await expect(expense).toBeChecked();
  await expect(results(page)).toHaveText(['동네 서점', '원두 구독', '주말 마켓', '전시 관람']);
  await expense.press('ArrowRight');
  await expect(all).toBeFocused();
  await expect(all).toBeChecked();
  await expect(results(page)).toHaveText(transactions);
});

test('only applying the sheet commits month and sort; every dismissal discards the draft', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const { dialog, trigger } = await openFilter(page);
  const apply = dialog.getByRole('button', { name: /^\d+건 보기$/ });
  const cancel = action(dialog, '취소');
  const close = action(dialog, '닫기');
  const months = radioGroup(dialog, '조회 월');
  const sort = radioGroup(dialog, '정렬');
  const allMonths = radio(months, '전체 기간');
  const newest = radio(sort, '최신순');

  await expect(dialog.getByRole('heading', { name: '조회 조건', exact: true })).toBeFocused();
  await expect(allMonths).toBeChecked();
  await expect(newest).toBeChecked();
  await expect(apply).toHaveText('6건 보기');
  await expect(apply).toBeInViewport({ ratio: 0.99 });
  const sheet = await dialog.boundingBox();
  expect(sheet.x).toBeGreaterThan(0);
  expect(sheet.y).toBeGreaterThan(0);
  expect(sheet.x + sheet.width).toBeLessThan(1280);
  expect(sheet.y + sheet.height).toBeLessThan(800);

  for (const stop of [close, allMonths, newest, cancel, apply, close]) {
    await page.keyboard.press('Tab');
    await expect(stop).toBeFocused();
  }
  await page.keyboard.press('Shift+Tab');
  await expect(apply).toBeFocused();

  await radio(months, '11월').check();
  await radio(sort, '오래된순').check();
  await expect(apply).toHaveText('2건 보기');
  await expect(results(page)).toHaveText(transactions);
  await apply.click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  const applied = ['주말 마켓', '도서 환불'];
  await expect(results(page)).toHaveText(applied);

  for (const [label, dismiss] of [
    ['취소 버튼', () => cancel.click()],
    ['상단 닫기', () => close.click()],
    ['Escape', () => page.keyboard.press('Escape')],
    ['backdrop', () => clickBackdrop(page, dialog)],
  ]) {
    await test.step(label, async () => {
      await trigger.click();
      await expect(dialog).toBeVisible();
      await expect(radio(months, '11월')).toBeChecked();
      await expect(radio(sort, '오래된순')).toBeChecked();
      await radio(months, '12월').check();
      await newest.check();
      await expect(apply).toHaveText('3건 보기');
      await expect(results(page)).toHaveText(applied);
      await dismiss();
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(results(page)).toHaveText(applied);
    });
  }

  await trigger.click();
  await expect(radio(months, '11월')).toBeChecked();
  await expect(radio(sort, '오래된순')).toBeChecked();
  await expect(apply).toHaveText('2건 보기');
});

test('one modal owns focus and browser history restores a fresh transaction lab', async ({ page }) => {
  await page.goto('/#/');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: /^거래내역 필터 실험/ }).click();
  await expect(page).toHaveURL(route);
  const kind = radioGroup(page, '거래 종류');
  await radio(kind, '입금').check();
  await expect(results(page)).toHaveText(['모임 정산', '도서 환불']);

  const { dialog } = await openFilter(page);
  await radio(radioGroup(dialog, '조회 월'), '11월').check();
  await expect(action(dialog, '1건 보기')).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden');
  await page.keyboard.press('ControlOrMeta+k');
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('dialog', { name: '가이드 검색', exact: true })).toBeHidden();
  const modals = page.locator('dialog:modal');
  await expect(modals).toHaveCount(1);
  await expect(modals).toHaveAttribute('aria-label', '조회 조건');
  await expect(action(dialog, '1건 보기')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL('/#/');
  await expect(main.getByRole('heading', { name: 'KEIDS Design System', level: 1 })).toBeVisible();
  await expect(page.locator('dialog').filter({ hasText: '조회 조건' })).toHaveCount(0);
  await expect(modals).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden');
  await expect(page.locator('body')).not.toHaveCSS('overflow-y', 'hidden');
  await expect(main).toBeFocused();

  await page.goForward();
  await expect(page).toHaveURL(route);
  await expect(labHeading(page)).toBeVisible();
  await expect(dialog).toBeHidden();
  await expect(modals).toHaveCount(0);
  await expect(radio(kind, '전체')).toBeChecked();
  await expect(results(page)).toHaveText(transactions);
});

test('the 320px bottom sheet keeps its CTA visible and the empty state restores all records', async ({ page }) => {
  const height = 360;
  await page.setViewportSize({ width: 320, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const kind = radioGroup(page, '거래 종류');
  await radio(kind, '입금').check();
  const { dialog, trigger } = await openFilter(page);
  const apply = dialog.getByRole('button', { name: /^\d+건 보기$/ });
  const sheet = await dialog.boundingBox();
  expect(sheet.x).toBeGreaterThanOrEqual(-1);
  expect(sheet.x + sheet.width).toBeLessThanOrEqual(321);
  expect(Math.abs(sheet.y + sheet.height - height)).toBeLessThanOrEqual(1);
  await expect(apply).toBeInViewport({ ratio: 0.99 });
  await radio(radioGroup(dialog, '조회 월'), '10월').check();
  await radio(radioGroup(dialog, '정렬'), '최신순').scrollIntoViewIfNeeded();
  await expect(apply).toHaveText('0건 보기');
  await expect(apply).toBeInViewport({ ratio: 0.99 });
  await expect(results(page)).toHaveText(['모임 정산', '도서 환불']);
  await apply.click();
  await expect(trigger).toBeFocused();
  await expect(results(page)).toHaveCount(0);
  const reset = action(page, '전체 내역 보기');
  await expect(reset).toBeVisible();
  await reset.click();
  await expect(page.getByRole('heading', { name: '예시 거래내역', exact: true })).toBeFocused();
  await expect(radio(kind, '전체')).toBeChecked();
  await expect(results(page)).toHaveText(transactions);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
    .toBeLessThanOrEqual(1);
});

test('the transaction route remains interactive in source and dist file entries', async ({ page }) => {
  const directory = await mkdtemp(join(tmpdir(), 'keids-transaction-lab-'));
  try {
    const source = join(directory, 'index.html');
    const publicDir = join(directory, 'public');
    const output = join(directory, 'dist');
    await mkdir(publicDir);
    await copyFile(join(projectRoot, 'index.html'), source);
    await copyFile(join(projectRoot, 'public', 'keids-mark.png'), join(publicDir, 'keids-mark.png'));
    await build({
      root: projectRoot,
      configFile: join(projectRoot, 'vite.config.ts'),
      cacheDir: join(directory, 'cache'),
      logLevel: 'silent',
      build: { outDir: output, emptyOutDir: true },
    });

    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const entry of [source, join(output, 'index.html')]) {
      await test.step(entry === source ? 'source HTML' : 'dist HTML', async () => {
        const url = `${pathToFileURL(entry).href}?from=file#/lab/transactions`;
        await page.goto(url);
        await expect(page).toHaveURL(url);
        await expect(labHeading(page)).toBeVisible();
        await expect(results(page)).toHaveText(transactions);
        const { dialog, trigger } = await openFilter(page);
        await radio(radioGroup(dialog, '조회 월'), '12월').check();
        await action(dialog, '3건 보기').click();
        await expect(trigger).toBeFocused();
        await expect(results(page)).toHaveText(transactions.slice(0, 3));
      });
    }
    expect(errors).toEqual([]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('the transaction page and open sheet pass accessibility scans in both themes', async ({ page }) => {
  async function checkAccessibility() {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([]);
  }

  for (const theme of ['light', 'dark']) {
    await test.step(theme, async () => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(route);
      await expect(labHeading(page)).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await checkAccessibility();
      const { dialog } = await openFilter(page);
      await checkAccessibility();
      await action(dialog, '취소').click();
    });
  }
});
