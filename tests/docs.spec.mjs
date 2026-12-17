import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('search, navigation and examples use the same theme on the root site', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('switch', { name: '다크 모드로 전환' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: '문서 검색', exact: true }).click();
  await page.locator('#localsearch-input').fill('필터가 있는 목록');
  await page.locator('.VPLocalSearchBox').getByRole('link', { name: /필터가 있는 목록/ }).first().click();
  await expect(page).toHaveURL(/\/design-system\/patterns\/filtered-list(?:#.*)?$/);
  await expect(page.getByText('11월 · 오래된순 → 2건', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByText('입금 + 10월 → 0건', { exact: true })).toBeVisible();
  await page.getByRole('switch', { name: '라이트 모드로 전환' }).click();
  await page.getByRole('link', { name: 'Components', exact: true }).click();
  await expect(page).toHaveURL('/design-system/components/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('a component document contains its live preview, usage and code in one place', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/design-system/components/button');
  const preview = page.getByRole('group', { name: '버튼 미리보기' });
  const save = preview.getByRole('button', { name: '변경사항 저장' });
  await expect(save).toHaveCSS('background-color', 'rgb(33, 34, 37)');
  await save.click();
  await expect(save).toBeDisabled();
  await expect(preview.getByRole('status')).toHaveText('예제 작업이 완료됐어요.');
  await expect(save).toBeEnabled();
  await expect(page.getByRole('main').getByRole('heading', { name: /사용 가이드/, level: 2 })).toBeVisible();
  await expect(page.getByRole('region', { name: '코드 예제' })).toContainText('createButton');
  await expect(page.locator('main a[href^="/#/"]')).toHaveCount(0);
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(result.violations.map(v => [v.id, v.nodes[0].target])).toEqual([]);
});

test('mobile navigation opens technical notes from the home page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await page.getByRole('button', { name: 'mobile navigation' }).click();
  await page.getByRole('link', { name: 'Engineering', exact: true }).click();
  await expect(page).toHaveURL('/engineering/frontend/vite');
  await page.getByRole('button', { name: '문서 목록' }).click();
  await page.locator('.VPSidebar').getByRole('link', { name: 'Rust의 소유권과 빌림' }).click();
  await expect(page).toHaveURL('/engineering/rust/ownership');
  await expect(page.getByRole('heading', { level: 1, name: /소유권과 빌림/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('the typography article updates all six samples as text and scale change', async ({ page }) => {
  await page.goto('/design-system/foundations/typography');
  const sample = page.getByLabel('견본 문구');
  const rows = page.locator('.type-scale-row > span');
  await sample.fill('설정 화면');
  await expect(rows).toHaveText(Array(6).fill('설정 화면'));
  await expect(rows.first()).toHaveCSS('font-size', '56px');
  await page.getByLabel('미리보기 배율').selectOption('135');
  await expect(rows.first()).toHaveCSS('font-size', '75.6px');
});
