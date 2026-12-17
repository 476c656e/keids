import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const slug = '/patterns/filtered-list';
const route = `/#${slug}`;
const patternName = '필터가 있는 목록';
const exampleNames = ['컴포넌트 카탈로그 예제 열기', '거래내역 필터 예제 열기'];
const brand = '#212225';
const brandRgb = 'rgb(33, 34, 37)';
const darkAccent = '#D6D7DB';
const darkAccentRgb = 'rgb(214, 215, 219)';

function heading(page) {
  return page.getByRole('main').getByRole('heading', { name: patternName, exact: true, level: 1 });
}

function luminance(rgb) {
  const channels = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

test('the filtered-list guide opens from its sidebar group and guide search', async ({ page }) => {
  await page.goto('/#/');
  const navigation = page.getByRole('navigation', { name: '디자인 가이드' });
  const group = navigation.getByText('화면 패턴', { exact: true }).locator('..');
  const pattern = group.getByRole('link', { name: patternName, exact: true });
  await expect(pattern).toHaveAttribute('href', `#${slug}`);
  await pattern.click();
  await expect(page).toHaveURL(route);
  await expect(heading(page)).toBeVisible();
  await expect(pattern).toHaveAttribute('aria-current', 'page');

  await page.goto('/#/');
  await page.getByRole('button', { name: '가이드 검색', exact: true }).click();
  const search = page.getByRole('dialog', { name: '가이드 검색', exact: true });
  const query = search.getByRole('combobox', { name: '검색어' });
  await query.fill(patternName);
  await expect(search.getByRole('option', { name: /^필터가 있는 목록\s*화면 패턴$/ })).toBeVisible();
  await query.press('Enter');
  await expect(search).toBeHidden();
  await expect(page).toHaveURL(route);
  await expect(page).toHaveTitle(`${patternName} · KEIDS Design System`);
  await expect(heading(page)).toBeVisible();
});

test('pattern guidance leads to both live examples and downloads the Markdown guide', async ({ page }) => {
  await page.goto(route);
  await expect(heading(page)).toBeVisible();
  const main = page.getByRole('main');
  const timing = main.getByRole('region', { name: '상황에 따라 적용 시점 선택', exact: true });
  await expect(timing.locator('dt')).toHaveText(['즉시 반영', '확인 후 반영']);
  const immediate = timing.getByText('즉시 반영', { exact: true }).locator('..');
  const confirmed = timing.getByText('확인 후 반영', { exact: true }).locator('..');
  await expect(immediate).toContainText(/선택과 함께[^.]*목록[^.]*갱신/);
  await expect(confirmed).toContainText(/편집 중[^.]*목록[^.]*건수[^.]*유지/);
  await expect(confirmed).toContainText(/건수[^.]*N건 보기[^.]*적용[^.]*확정/);
  await expect(confirmed.getByText('11월 · 오래된순 → 2건', { exact: true })).toBeVisible();
  const cancellation = main.getByRole('region', { name: '취소와 재열기', exact: true });
  await expect(cancellation).toContainText(/취소[^.]*편집값[^.]*(폐기|버려)/);
  await expect(cancellation).toContainText(/목록[^.]*적용 조건[^.]*정렬[^.]*유지[^.]*포커스[^.]*시트를 연 버튼/);
  await expect(cancellation).toContainText(/다시 열[^.]*마지막으로 적용/);
  const empty = main.getByRole('region', { name: '결과가 0건일 때', exact: true });
  await expect(empty).toContainText('입금 + 10월 → 0건');
  await expect(empty).toContainText(/0건 보기[^.]*확정/);
  await expect(empty).toContainText(/전체 내역 보기[^.]*6건[^.]*복구/);

  const guide = main.getByRole('link', { name: '패턴 명세 내려받기', exact: true });
  await expect(guide).toHaveAttribute('download', 'filtered-list.md');
  const [download] = await Promise.all([page.waitForEvent('download'), guide.click()]);
  expect(download.suggestedFilename()).toBe('filtered-list.md');
  const markdown = await readFile(await download.path(), 'utf8');
  expect(markdown).toMatch(/^# .*필터가 있는 목록/m);
  for (const term of ['즉시 반영', '확인 후 반영', '취소와 재열기', '0건 보기', '전체 내역 보기']) {
    expect(markdown).toContain(term);
  }
  expect(markdown).toContain('/#/components');
  expect(markdown).toContain('/#/lab/transactions');

  const catalog = immediate.getByRole('link', { name: exampleNames[0], exact: true });
  const lab = confirmed.getByRole('link', { name: exampleNames[1], exact: true });
  await expect(catalog).toHaveAttribute('href', '#/components');
  await expect(lab).toHaveAttribute('href', '#/lab/transactions');
  await catalog.click();
  await expect(page).toHaveURL('/#/components');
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
  await expect(page).toHaveURL('/#/lab/transactions');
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
  const colorsRoute = '/#/foundations/color';
  await page.goto(colorsRoute);
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin });
  const main = page.getByRole('main');

  for (const [theme, mode, accent, accentRgb] of [
    ['light', '라이트 모드', brand, brandRgb],
    ['dark', '다크 모드', darkAccent, darkAccentRgb],
  ]) {
    await test.step(theme, async () => {
      await page.goto(colorsRoute);
      await page.getByRole('group', { name: '화면 모드' }).getByRole('button', { name: mode, exact: true }).click();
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

      await page.goto('/#/components/button');
      await page.mouse.move(0, 0);
      const preview = main.getByRole('region', { name: '미리보기' });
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
