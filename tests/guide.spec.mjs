import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const navigationName = '디자인 가이드';
const components = [
  ['button', '버튼', 'Button'],
  ['text-field', '텍스트 필드', 'Text Field'],
  ['switch', '스위치', 'Switch'],
  ['checkbox', '체크박스', 'Checkbox'],
  ['list-row', '리스트 행', 'List Row'],
  ['badge', '배지', 'Badge'],
  ['card', '카드', 'Card'],
  ['toast', '토스트', 'Toast'],
];
const guidePages = [
  ['/', '개요', 'KEIDS Design System'],
  ['/principles', '설계 원칙', '설계 원칙'],
  ['/foundations/color', '컬러', '컬러'],
  ['/foundations/typography', '타이포그래피', '타이포그래피'],
  ['/foundations/spacing', '간격과 형태', '간격과 형태'],
  ['/components', '전체 컴포넌트', '컴포넌트'],
  ...components.map(([slug, label, heading]) => [`/components/${slug}`, label, heading]),
  ['/patterns/filtered-list', '필터가 있는 목록', '필터가 있는 목록'],
  ['/examples/profile', '프로필 설정', '프로필 설정'],
  ['/lab/transactions', '거래내역 필터', '거래내역 필터'],
];

function pageHeading(page, name) {
  return page.getByRole('main').getByRole('heading', { level: 1, name, exact: true });
}

function preview(page) {
  return page.getByRole('region', { name: '미리보기' });
}

async function pausePageClock(page) {
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 60_000);
}

test('guide links open every page and mark its navigation entry', async ({ page }) => {
  await page.goto('/#/');
  const navigation = page.getByRole('navigation', { name: navigationName });

  for (const [path, label, heading] of guidePages) {
    await test.step(label, async () => {
      const link = navigation.getByRole('link', { name: label, exact: true });
      await expect(link).toHaveAttribute('href', `#${path}`);
      await link.click();
      await expect(page).toHaveURL(`/#${path}`);
      await expect(page).toHaveTitle(`${label} · KEIDS Design System`);
      await expect(link).toHaveAttribute('aria-current', 'page');
      await expect(pageHeading(page, heading)).toBeVisible();
    });
  }
});

test('overview links to the catalog and its filtered component guides', async ({ page }) => {
  await page.goto('/#/');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: /^컬러 브랜드 팔레트/ })).toHaveAttribute('href', '#/foundations/color');
  await expect(main.getByRole('link', { name: /^프로필 설정 예제/ })).toHaveAttribute('href', '#/examples/profile');
  await expect(main.getByRole('link', { name: /^거래내역 필터 실험/ })).toHaveAttribute('href', '#/lab/transactions');
  await main.getByRole('link', { name: '컴포넌트 탐색' }).click();
  await expect(pageHeading(page, '컴포넌트')).toBeVisible();

  const guides = main.getByRole('link', { name: / 가이드$/ });
  await expect(guides).toHaveCount(8);
  const filters = main.getByRole('group', { name: '컴포넌트 분류' });
  const input = filters.getByRole('button', { name: '입력·선택' });
  await input.click();
  await expect(input).toHaveAttribute('aria-pressed', 'true');
  await expect(guides).toHaveCount(3);
  await main.getByRole('link', { name: '텍스트 필드 가이드' }).click();
  await expect(page).toHaveURL('/#/components/text-field');
  await expect(pageHeading(page, 'Text Field')).toBeVisible();
});

test('search supports keyboard results, Escape, and browser Back', async ({ page }) => {
  await page.goto('/#/components');
  const trigger = page.getByRole('button', { name: '가이드 검색' });
  const dialog = page.getByRole('dialog', { name: '가이드 검색' });
  const query = dialog.getByRole('combobox', { name: '검색어' });

  await page.keyboard.press('ControlOrMeta+k');
  await expect(query).toBeFocused();
  await query.fill('keids-no-matching-guide');
  await expect(dialog.getByRole('status')).toHaveText('일치하는 가이드가 없습니다.');
  await expect(dialog.getByRole('option')).toHaveCount(0);

  await query.fill('조회 조건');
  await expect(dialog.getByRole('option')).toHaveCount(1);
  await expect(dialog.getByRole('option', { name: /^거래내역 필터/ })).toBeVisible();

  await query.fill('컴포넌트');
  const catalog = dialog.getByRole('option', { name: /^전체 컴포넌트/ });
  const button = dialog.getByRole('option', { name: /^버튼/ });
  await expect(catalog).toHaveAttribute('aria-selected', 'true');
  await query.press('ArrowDown');
  await expect(button).toHaveAttribute('aria-selected', 'true');
  await query.press('ArrowUp');
  await expect(catalog).toHaveAttribute('aria-selected', 'true');
  await query.press('ArrowDown');
  await query.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/#/components/button');
  await expect(pageHeading(page, 'Button')).toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();

  await page.goBack();
  await expect(page).toHaveURL('/#/components');
  await expect(page.getByRole('navigation', { name: navigationName })
    .getByRole('link', { name: '전체 컴포넌트', exact: true })).toHaveAttribute('aria-current', 'page');

  await trigger.click();
  await expect(query).toBeFocused();
  await query.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('keyboard focus on search remains outlined in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/#/');
  await page.keyboard.press('ControlOrMeta+k');
  const dialog = page.getByRole('dialog', { name: '가이드 검색' });
  const query = dialog.getByRole('combobox', { name: '검색어' });
  const close = dialog.getByRole('button', { name: '검색 닫기' });

  await expect(query).toBeFocused();
  await query.press('Tab');
  await expect(close).toBeFocused();
  await close.press('Shift+Tab');
  await expect(query).toBeFocused();
  expect(await query.evaluate((input) => {
    const hasOutline = (element) => {
      const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(element);
      return !['none', 'hidden'].includes(outlineStyle) && Number.parseFloat(outlineWidth) > 0
        && !['transparent', 'rgba(0, 0, 0, 0)'].includes(outlineColor);
    };
    return input.matches(':focus-visible') && [input, input.parentElement].some(hasOutline);
  })).toBe(true);
});

test('editing a scrolled search brings the first active result into view', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 500 });
  await page.goto('/#/');
  await page.keyboard.press('ControlOrMeta+k');
  const dialog = page.getByRole('dialog', { name: '가이드 검색' });
  const query = dialog.getByRole('combobox', { name: '검색어' });
  const first = dialog.getByRole('option', { name: /^전체 컴포넌트/ });
  const last = dialog.getByRole('option', { name: /^토스트/ });

  await query.fill('컴포넌트');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await query.press('ArrowUp');
  await expect(last).toHaveAttribute('aria-selected', 'true');
  await expect(last).toBeInViewport({ ratio: 0.9 });
  await expect(first).not.toBeInViewport();

  await query.press('Space');
  await expect(query).toHaveValue('컴포넌트 ');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(first).toBeInViewport({ ratio: 0.9 });
  await query.press('Enter');
  await expect(page).toHaveURL('/#/components');
});

test('appearance follows the system and persists a chosen mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/#/');
  const mode = page.getByRole('group', { name: '화면 모드' });
  const light = mode.getByRole('button', { name: '라이트 모드' });
  const dark = mode.getByRole('button', { name: '다크 모드' });
  const system = mode.getByRole('button', { name: '시스템 모드' });
  const documentElement = page.locator('html');

  await expect(system).toHaveAttribute('aria-pressed', 'true');
  await expect(documentElement).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(documentElement).toHaveAttribute('data-theme', 'dark');

  await light.click();
  await expect(documentElement).toHaveAttribute('data-theme', 'light');
  await expect(light).toHaveAttribute('aria-pressed', 'true');
  await dark.click();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  await expect(dark).toHaveAttribute('aria-pressed', 'true');
  await expect(documentElement).toHaveAttribute('data-theme', 'dark');
  await system.click();
  await expect(documentElement).toHaveAttribute('data-theme', 'light');
});

test('mobile navigation closes and representative pages fit a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/#/');
  const trigger = page.getByRole('button', { name: '내비게이션 열기' });
  const drawer = page.getByRole('dialog', { name: '내비게이션', exact: true });
  const navigation = drawer.getByRole('navigation', { name: navigationName });

  await trigger.click();
  await expect(navigation.getByRole('link', { name: '개요', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();

  for (const [label, path] of [
    ['전체 컴포넌트', '/components'],
    ['텍스트 필드', '/components/text-field'],
    ['프로필 설정', '/examples/profile'],
    ['개요', '/'],
  ]) {
    await test.step(label, async () => {
      await trigger.click();
      await navigation.getByRole('link', { name: label, exact: true }).click();
      await expect(drawer).toBeHidden();
      await expect(page).toHaveURL(`/#${path}`);
      await expect(pageHeading(page)).toBeVisible();
      await expect(page.getByRole('main')).toBeFocused();
      await expect.poll(() => page.evaluate(() => {
        const { clientWidth, scrollWidth } = document.documentElement;
        return Math.max(scrollWidth, document.body.scrollWidth) - clientWidth;
      })).toBeLessThanOrEqual(1);
    });
  }
});

test('Button exposes disabled and busy states and completes its action', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/components/button');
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
  await page.goto('/#/components/text-field');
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
    await page.goto(`/#/components/${role}`);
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
  await page.goto('/#/examples/profile');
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
  await expect(page.getByRole('status')).toHaveText('프로필 설정을 저장했어요.');
  expect(await page.evaluate(() => window.keidsTestProfileWrites)).toEqual([{ name: '이지우', notifications: false }]);

  await page.clock.resume();
  await page.reload();
  await expect(name).toHaveValue('이지우');
  await expect(notifications).not.toBeChecked();
  await expect(save).toBeEnabled();
});

test('profile requires two user-perceived characters across Unicode input', async ({ page }) => {
  await page.goto('/#/examples/profile');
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
  await expect(page.getByRole('status')).toHaveText('프로필 설정을 저장했어요.');
});

test('hidden library components and their field copy are rendered without being displayed', async ({ page }) => {
  await page.goto('/tests/fixtures/library.html');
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
  await page.goto('/tests/fixtures/library.html');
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

for (const theme of ['light', 'dark']) {
  for (const [path, label] of [['/', 'overview'], ['/examples/profile', 'profile']]) {
    test(`${label} passes the automated accessibility scan in ${theme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/#${path}`);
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
