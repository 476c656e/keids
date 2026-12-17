import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/design-system/patterns/filtered-list';
const catalogRoute = '/design-system/components/';
const labRoute = '/lab/transactions';
const patternName = '필터가 있는 목록';
const exampleNames = ['컴포넌트 카탈로그 예제 열기', '거래내역 필터 예제 열기'];
const brand = '#212225';
const brandRgb = 'rgb(33, 34, 37)';
const darkAccent = '#D6D7DB';
const darkAccentRgb = 'rgb(214, 215, 219)';

function heading(page) {
  return page.getByRole('main').getByRole('heading', { name: /^필터가 있는 목록/, level: 1 });
}

function luminance(rgb) {
  const channels = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

test('the filtered-list guide opens from its sidebar group and guide search', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/design-system/introduction');
  const pattern = page.locator('.VPSidebar').getByRole('link', { name: patternName, exact: true });
  await expect(pattern).toHaveAttribute('href', route);
  await pattern.click();
  await expect(page).toHaveURL(route);
  await expect(heading(page)).toBeVisible();
  await expect(pattern.locator('xpath=ancestor::*[contains(@class,"VPSidebarItem")][1]')).toHaveClass(/\bis-active\b/);

  await page.goto('/');
  await page.getByRole('button', { name: '문서 검색', exact: true }).click();
  const search = page.locator('.VPLocalSearchBox');
  const query = search.getByRole('searchbox');
  await query.fill(patternName);
  const result = search.getByRole('link', { name: patternName, exact: true });
  await expect(result).toHaveAttribute('href', new RegExp(`^${route}(?:#|$)`));
  await expect(result).toBeVisible();
  await result.press('Enter');
  await expect(search).toBeHidden();
  await expect(page).toHaveURL(url => url.pathname === route);
  await expect(page).toHaveTitle(/^필터가 있는 목록/);
  await expect(heading(page)).toBeVisible();
});

test('pattern guidance leads to both live examples and downloads the Markdown guide', async ({ page }) => {
  await page.goto(route);
  await expect(heading(page)).toBeVisible();
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: '상황에 따라 적용 시점 선택', level: 2 })).toBeVisible();
  for (const name of [/^즉시 반영/, /^확인 후 반영/]) {
    await expect(main.getByRole('heading', { name, level: 3 })).toBeVisible();
  }
  for (const name of [/^취소와 재열기/, /^결과가 0건일 때/]) {
    await expect(main.getByRole('heading', { name, level: 2 })).toBeVisible();
  }
  for (const text of [
    /선택과 함께[^.]*목록[^.]*갱신/,
    /편집 중[^.]*목록[^.]*건수[^.]*유지/,
    /건수[^.]*N건 보기[^.]*적용[^.]*확정/,
    /취소[^.]*편집값[^.]*(폐기|버려)/,
    /목록[^.]*적용 조건[^.]*정렬[^.]*유지[^.]*포커스[^.]*시트를 연 버튼/,
    /다시 열[^.]*마지막으로 적용/,
    /0건 보기[^.]*확정/,
    /전체 내역 보기[^.]*6건[^.]*복구/,
  ]) {
    await expect(main).toContainText(text);
  }
  await expect(main.getByText('11월 · 오래된순 → 2건', { exact: true })).toBeVisible();
  await expect(main.getByText('입금 + 10월 → 0건', { exact: true })).toBeVisible();

  const guide = main.getByRole('link', { name: '패턴 명세 내려받기', exact: true });
  await expect(guide).toHaveAttribute('download', 'filtered-list.md');
  const [download] = await Promise.all([page.waitForEvent('download'), guide.click()]);
  expect(download.suggestedFilename()).toBe('filtered-list.md');
  const markdown = await readFile(await download.path(), 'utf8');
  const source = new URL('../docs/design-system/patterns/filtered-list.md', import.meta.url);
  expect(markdown).toBe(await readFile(source, 'utf8'));

  const catalog = main.getByRole('link', { name: exampleNames[0], exact: true });
  const lab = main.getByRole('link', { name: exampleNames[1], exact: true });
  await expect(catalog).toHaveJSProperty('href', new URL(catalogRoute, page.url()).href);
  await expect(lab).toHaveJSProperty('href', new URL(labRoute, page.url()).href);
  await catalog.click();
  await expect(page).toHaveURL(catalogRoute);
  const categories = main.getByRole('group', { name: '컴포넌트 분류' });
  const catalogCount = main.getByRole('status').filter({ hasText: /^\d+개 컴포넌트$/ });
  await expect(catalogCount).toHaveText('8개 컴포넌트');
  await expect(catalogCount).toBeVisible();
  await categories.getByRole('button', { name: '입력·선택', exact: true }).click();
  await expect(catalogCount).toHaveText('3개 컴포넌트');
  await expect(catalogCount).toBeVisible();
  await expect(catalogCount).toBeInViewport();
  expect((await catalogCount.boundingBox()).height).toBeGreaterThan(1);

  await page.goto(route);
  await lab.click();
  await expect(page).toHaveURL(labRoute);
  await expect(main.getByRole('radiogroup', { name: '거래 종류' })).toBeVisible();
  await main.getByRole('button', { name: '필터 설정', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: '조회 조건', exact: true });
  await expect(sheet.getByRole('button', { name: '6건 보기', exact: true })).toBeVisible();
  await expect(sheet.getByRole('button', { name: '취소', exact: true })).toBeVisible();
  await sheet.getByRole('radio', { name: '11월', exact: true }).check();
  await sheet.getByRole('radio', { name: '오래된순', exact: true }).check();
  await expect(page.locator('main').getByText('결과 6건', { exact: true })).toBeVisible();
  await sheet.getByRole('button', { name: '2건 보기', exact: true }).click();
  const rows = main.getByRole('list', { name: '조회 결과', exact: true }).getByRole('listitem');
  await expect(rows).toHaveText([/^주말 마켓/, /^도서 환불/]);
});

test('the pattern remains readable and passes accessibility scans at 320px in both modes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const theme of ['light', 'dark']) {
    await test.step(theme, async () => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(route);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(heading(page)).toBeVisible();
      const main = page.getByRole('main');
      for (const name of exampleNames) {
        const example = main.getByRole('link', { name, exact: true });
        await example.scrollIntoViewIfNeeded();
        await expect(example).toBeInViewport({ ratio: 0.99 });
      }
      expect(await page.evaluate(() => {
        const { clientWidth, scrollWidth } = document.documentElement;
        return Math.max(scrollWidth, document.body.scrollWidth) - clientWidth;
      })).toBeLessThanOrEqual(1);

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([]);
    });
  }
});

test('brand swatches copy the active palette and primary buttons use its computed colors', async ({ page, context }) => {
  const colorsRoute = '/design-system/foundations/color';
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(colorsRoute);
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin });
  const main = page.getByRole('main');

  for (const [theme, mode, accent, accentRgb] of [
    ['light', '라이트 모드로 전환', brand, brandRgb],
    ['dark', '다크 모드로 전환', darkAccent, darkAccentRgb],
  ]) {
    await test.step(theme, async () => {
      await page.goto(colorsRoute);
      await page.getByRole('switch', { name: mode, exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', /^#212225$/i);
      const token = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--k-brand').trim());
      expect(token.toUpperCase()).toBe(brand);
      const swatch = main.locator('.brand-color-sample');
      await expect(swatch).toContainText(brand);
      await expect(swatch).toHaveCSS('background-color', brandRgb);

      const brandCopy = main.getByRole('button', { name: '브랜드 기준색 색상 복사', exact: true });
      await expect(brandCopy).toContainText(brand);
      const accentCopy = main.getByRole('button', { name: '주요 행동 색상 복사', exact: true });
      await expect(accentCopy).toContainText(accent);
      if (theme === 'dark') {
        const foreground = main.getByRole('button', { name: '주요 행동 위의 글자 색상 복사', exact: true });
        await expect(foreground).toContainText(brand);
      }
      await (theme === 'light' ? brandCopy : accentCopy).click();
      await expect(main.getByRole('status')).toHaveText(`${accent} 색상값을 복사했습니다.`);
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(accent);

      await page.goto('/design-system/components/button');
      await page.mouse.move(0, 0);
      const preview = main.getByRole('group', { name: '버튼 미리보기' });
      const primary = preview.getByRole('button', { name: '변경사항 저장', exact: true });
      await expect(primary).toHaveCSS('background-color', accentRgb);
      if (theme === 'dark') {
        await expect(primary).toHaveCSS('color', brandRgb);
        const colors = await primary.evaluate(element => {
          const style = getComputedStyle(element);
          return [style.backgroundColor, style.color];
        });
        const [dark, light] = colors.map(luminance).sort((first, second) => first - second);
        expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});
