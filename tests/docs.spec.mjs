import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('the guide and Docs share navigation, theme and searchable pattern content', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/#/patterns/filtered-list');
  const example = '11월 · 오래된순 → 2건';
  await expect(page.getByText(example, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '다크 모드', exact: true }).click();
  const menu = page.getByRole('navigation', { name: '사이트 메뉴' });
  await menu.getByRole('link', { name: 'Docs' }).click();
  await expect(page).toHaveURL('/docs/');
  await expect(page.getByRole('heading', { level: 1, name: /KEIDS Docs/ })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: '문서 검색', exact: true }).click();
  await page.locator('#localsearch-input').fill('필터가 있는 목록');
  await page.locator('.VPLocalSearchBox').getByRole('link', { name: /필터가 있는 목록/ }).first().click();
  await expect(page).toHaveURL(/\/docs\/design-system\/patterns\/filtered-list(?:#.*)?$/);
  await expect(page.getByText(example, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('입금 + 10월 → 0건', { exact: true })).toBeVisible();

  await page.getByRole('switch', { name: '라이트 모드로 전환' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Components', exact: true }).click();
  await expect(page).toHaveURL('/#/components');
  await expect(page.getByRole('heading', { name: '컴포넌트', level: 1 })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('Markdown previews use the live KEIDS component and link back to its guide', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/docs/design-system/components/button');
  const preview = page.getByRole('group', { name: '버튼 미리보기' });
  const save = preview.getByRole('button', { name: '변경사항 저장' });
  await expect(save).toHaveCSS('background-color', 'rgb(33, 34, 37)');
  await save.click();
  await expect(save).toBeDisabled();
  await expect(preview.getByRole('status')).toHaveText('예제 작업이 완료됐어요.');
  await expect(save).toBeEnabled();

  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(result.violations.map(v => [v.id, v.nodes[0].target])).toEqual([]);
  await page.getByRole('link', { name: '버튼 가이드에서 상태와 코드 확인하기' }).click();
  await expect(page).toHaveURL('/#/components/button');
  await expect(page.getByRole('region', { name: '코드 예제' })).toBeVisible();
});

test('mobile navigation opens technical notes under the docs base path', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/#/');
  await page.getByRole('button', { name: '내비게이션 열기' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Docs' }).click();
  await page.getByRole('link', { name: 'Rust 소유권' }).click();
  await expect(page).toHaveURL('/docs/engineering/rust/ownership');
  await expect(page.getByRole('heading', { level: 1, name: /소유권과 빌림/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
