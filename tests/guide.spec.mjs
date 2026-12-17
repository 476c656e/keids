import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const catalog = '/design-system/components/';

function pageHeading(page, name) {
  return page.getByRole('main').getByRole('heading', { level: 1, name });
}

function preview(page) {
  return page.getByRole('main').getByRole('group', { name: /미리보기$/ });
}

async function pausePageClock(page) {
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 60_000);
}

test('top navigation and home links lead to pages in the same VitePress site', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('.VPNavBarMenu');
  const destinations = [
    ['Design System', '/design-system/introduction', '디자인 시스템 시작하기'],
    ['Components', catalog, '컴포넌트'],
    ['Engineering', '/engineering/frontend/vite', 'Vite 앱에 KEIDS 연결하기'],
    ['Lab', '/lab/transactions', '거래내역 필터'],
  ];
  for (const [name, path, title] of destinations) {
    const link = nav.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', path);
    await link.click();
    await expect(page).toHaveURL(path);
    await expect(pageHeading(page, title)).toBeVisible();
    await expect(link).toHaveClass(/\bactive\b/);
  }
  await page.getByRole('link', { name: 'Keids.', exact: true }).click();
  await expect(page).toHaveURL('/');
  await expect(pageHeading(page, 'KEIDS Docs')).toBeVisible();
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: '컬러', exact: true })).toHaveJSProperty('pathname', '/design-system/foundations/color');
  await expect(main.getByRole('link', { name: '프로필 설정' })).toHaveJSProperty('pathname', '/examples/profile');
  await expect(main.getByRole('link', { name: '거래내역 필터' })).toHaveJSProperty('pathname', '/lab/transactions');
});

test('the home catalog filters eight live samples and opens component documentation', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: /컴포넌트 카탈로그/ }).click();
  await expect(page).toHaveURL(catalog);
  const guides = main.getByRole('link', { name: / 가이드$/ });
  await expect(guides).toHaveCount(8);
  const filters = main.getByRole('group', { name: '컴포넌트 분류' });
  const input = filters.getByRole('button', { name: '입력·선택' });
  await input.click();
  await expect(input).toHaveAttribute('aria-pressed', 'true');
  await expect(guides).toHaveCount(3);
  await main.getByRole('link', { name: '텍스트 필드 가이드' }).click();
  await expect(page).toHaveURL(catalog + 'text-field');
  await expect(pageHeading(page, 'Text Field')).toBeVisible();
  await expect(page.locator('.VPSidebarItem.is-active').getByRole('link', { name: 'Text Field' })).toBeVisible();
});

test('document search supports keyboard results, Escape, and browser Back', async ({ page }) => {
  await page.goto(catalog);
  const trigger = page.getByRole('button', { name: '문서 검색', exact: true });
  await expect(trigger).toBeVisible();
  await page.keyboard.press('ControlOrMeta+k');
  const dialog = page.locator('.VPLocalSearchBox');
  const query = dialog.getByRole('searchbox');
  await expect(query).toBeFocused();
  await query.fill('xzzqnomatchingguide');
  await expect(dialog.locator('.no-results')).toContainText('일치하는 문서가 없습니다.');
  await expect(dialog.getByRole('option')).toHaveCount(0);
  await query.fill('거래내역 필터');
  await expect(dialog.getByRole('link', { name: /거래내역/ }).first()).toBeVisible();

  await query.fill('Rust');
  const options = dialog.getByRole('option');
  await expect(options.first()).toContainText('소유권과 빌림');
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await query.press('ArrowDown');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await query.press('ArrowUp');
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await query.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(url => url.pathname === '/engineering/rust/ownership');
  await expect(pageHeading(page, 'Rust의 소유권과 빌림')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(catalog);
  await expect(pageHeading(page, '컴포넌트')).toBeVisible();

  await trigger.click();
  await expect(query).toBeFocused();
  await query.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('keyboard focus on search remains outlined in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: '문서 검색' })).toBeVisible();
  await page.keyboard.press('ControlOrMeta+k');
  const query = page.locator('#localsearch-input');
  await expect(query).toBeFocused();
  await query.press('Tab');
  await expect(page.getByRole('button', { name: '상세 내용 표시' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(query).toBeFocused();
  expect(await query.evaluate(input => {
    const style = getComputedStyle(input);
    return input.matches(':focus-visible') && !['none', 'hidden'].includes(style.outlineStyle)
      && Number.parseFloat(style.outlineWidth) > 0 && style.outlineColor !== 'transparent';
  })).toBe(true);
});

test('editing a scrolled document search brings the first active result into view', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 500 });
  await page.goto('/');
  await page.getByRole('button', { name: '문서 검색' }).click();
  const query = page.locator('#localsearch-input');
  const options = page.locator('.VPLocalSearchBox').getByRole('option');
  await query.fill('컴포넌트');
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await query.press('ArrowUp');
  await expect(options.last()).toHaveAttribute('aria-selected', 'true');
  await expect(options.last()).toBeInViewport({ ratio: 0.9 });
  await expect(options.first()).not.toBeInViewport();
  await query.fill('소유권');
  await expect(options.first()).toContainText('소유권과 빌림');
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await expect(options.first()).toBeInViewport({ ratio: 0.9 });
  await query.press('Enter');
  await expect(page).toHaveURL(url => url.pathname === '/engineering/rust/ownership');
});

test('appearance follows the system and persists a chosen mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('switch', { name: '라이트 모드로 전환' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('switch', { name: '다크 모드로 전환' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('mobile document navigation closes and narrow pages fit', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: '문서 목록' });
  const sidebar = page.locator('.VPSidebar');
  await trigger.click();
  await expect(sidebar).toHaveClass(/\bopen\b/);
  await page.keyboard.press('Escape');
  await expect(sidebar).not.toHaveClass(/\bopen\b/);
  await expect(trigger).toBeFocused();
  for (const [label, path] of [
    ['컬러', '/design-system/foundations/color'],
    ['프로필 설정', '/examples/profile'],
    ['거래내역 필터', '/lab/transactions'],
    ['문서 홈', '/'],
  ]) {
    await trigger.click();
    await sidebar.getByRole('link', { name: label, exact: true }).click();
    await expect(sidebar).not.toHaveClass(/\bopen\b/);
    await expect(page).toHaveURL(path);
    await expect(pageHeading(page)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test('Button exposes disabled and busy states and completes its action', async ({ page }) => {
  await page.clock.install();
  await page.goto('/design-system/components/button');
  const example = preview(page);
  const disabled = example.getByRole('button', { name: '비활성 버튼' });
  const save = example.getByRole('button', { name: '변경사항 저장' });
  const status = example.getByRole('status');

  await expect(disabled).toBeDisabled();
  await disabled.evaluate((button) => button.click());
  await expect(status).toHaveText('');
  await pausePageClock(page);
  await save.focus();
  await save.press('Enter');
  await expect(save).toHaveAttribute('aria-busy', 'true');
  await expect(save).toBeDisabled();
  await expect(status).toHaveText('저장 중이에요.');
  await page.clock.runFor(1_000);
  await expect(save).toBeEnabled();
  await expect(save).not.toHaveAttribute('aria-busy', 'true');
  await expect(status).toHaveText('예제 작업이 완료됐어요.');
});

test('Text Field associates validation and clears it when the name is restored', async ({ page }) => {
  await page.goto('/design-system/components/text-field');
  const example = preview(page);
  const name = example.getByRole('textbox', { name: '이름', exact: true });
  const email = example.getByRole('textbox', { name: '가입 이메일' });

  await expect(email).toBeDisabled();
  await expect(name).toHaveAccessibleDescription('프로필에 표시되는 이름이에요.');
  await name.fill('');
  await name.press('Tab');
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription(/이름을 입력해 주세요/);
  await expect(example.getByText('이름을 입력해 주세요.', { exact: true })).toBeVisible();
  await name.fill('이지우');
  await expect(name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription('프로필에 표시되는 이름이에요.');
});

for (const [role, label, disabledLabel] of [
  ['switch', '댓글 알림', '관리자가 제한한 알림'],
  ['checkbox', '이메일 소식', '신청이 마감된 소식'],
]) {
  test(`${role} toggles with Space and exposes disabled choices`, async ({ page }) => {
    await page.goto(`/design-system/components/${role}`);
    const example = preview(page);
    const choice = example.getByRole(role, { name: label, exact: true });

    await expect(example.getByRole(role, { name: disabledLabel })).toBeDisabled();
    await expect(choice).toBeChecked();
    await choice.focus();
    await expect(choice).toBeFocused();
    await page.keyboard.press('Space');
    await expect(choice).not.toBeChecked();
    await page.keyboard.press('Space');
    await expect(choice).toBeChecked();
  });
}

test('profile validates, saves once during concurrent submits, and restores settings after reload', async ({ page }) => {
  await page.clock.install();
  await page.goto('/examples/profile');
  const form = page.getByRole('form', { name: '내 프로필' });
  const name = form.getByRole('textbox', { name: '표시 이름' });
  const notifications = form.getByRole('switch', { name: '이메일 알림' });
  const save = form.getByRole('button', { name: '변경사항 저장' });
  const pending = form.getByRole('button', { name: '저장 중' });

  await name.fill('이');
  await save.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription(/표시 이름을 두 글자 이상 입력해 주세요/);

  await name.fill('  이지우  ');
  await expect(notifications).toBeChecked();
  await notifications.focus();
  await page.keyboard.press('Space');
  await expect(notifications).not.toBeChecked();
  await pausePageClock(page);
  await page.evaluate(() => {
    const writes = [];
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      setItem.call(this, key, value);
      if (this === localStorage && key === 'keids-example-profile') writes.push(JSON.parse(value));
    };
    window.keidsTestProfileWrites = writes;
  });
  await form.evaluate((element) => {
    element.requestSubmit();
    element.requestSubmit();
  });

  await expect(pending).toBeDisabled();
  await expect(pending).toHaveAttribute('aria-busy', 'true');
  await expect(name).toBeDisabled();
  await expect(notifications).toBeDisabled();
  await page.clock.runFor(1_000);
  await expect(page.getByRole('main').getByRole('status')).toHaveText('프로필 설정을 저장했어요.');
  expect(await page.evaluate(() => window.keidsTestProfileWrites)).toEqual([{ name: '이지우', notifications: false }]);

  await page.clock.resume();
  await page.reload();
  await expect(name).toHaveValue('이지우');
  await expect(notifications).not.toBeChecked();
  await expect(save).toBeEnabled();
});

test('profile requires two user-perceived characters across Unicode input', async ({ page }) => {
  await page.goto('/examples/profile');
  const form = page.getByRole('form', { name: '내 프로필' });
  const name = form.getByRole('textbox', { name: '표시 이름' });
  const save = form.getByRole('button', { name: '변경사항 저장' });

  for (const [label, value] of [
    ['decomposed Hangul', '\u1100\u1175\u11b7'],
    ['letter with a combining mark', 'e\u0301'],
    ['emoji joined with a zero-width joiner', '👩‍💻'],
  ]) {
    await test.step(label, async () => {
      await name.fill('이지우');
      await expect(name).not.toHaveAttribute('aria-invalid', 'true');
      await name.fill(value);
      await save.click();
      await expect(name).toBeFocused();
      await expect(name).toHaveAttribute('aria-invalid', 'true');
      await expect(name).toHaveAccessibleDescription(/표시 이름을 두 글자 이상 입력해 주세요/);
    });
  }

  await name.fill('  \u1100\u1175\u11b7e\u0301  ');
  await save.click();
  await expect(name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('main').getByRole('status')).toHaveText('프로필 설정을 저장했어요.');
});

for (const theme of ['light', 'dark']) {
  for (const [path, label] of [['/', 'Docs home'], ['/examples/profile', 'profile']]) {
    test(`${label} passes the automated accessibility scan in ${theme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(path);
      await expect(pageHeading(page)).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      expect(violations.map(({ id, nodes }) => ({
        id,
        elements: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      }))).toEqual([]);
    });
  }
}
