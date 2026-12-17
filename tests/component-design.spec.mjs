import { expect, test } from '@playwright/test';

const componentBase = '/design-system/components';
const catalog = componentBase + '/';
const toastMessage = '변경 사항을 저장했어요.';
const components = {
  button: 'Button', 'text-field': 'TextField', switch: 'Switch', checkbox: 'Checkbox',
  'list-row': 'ListRow', badge: 'Badge', card: 'Card', toast: 'Toast',
};

function tile(page, name) {
  return page.getByRole('main').getByRole('link', { name: `${name} 가이드`, exact: true })
    .locator('xpath=ancestor::article[1]');
}

function choiceMark(control) {
  return control.locator('xpath=ancestor::label[1]').locator('.k-choice__mark');
}

function pseudoStyle(locator, pseudo, property) {
  return locator.evaluate((element, { pseudo, property }) => getComputedStyle(element, pseudo).getPropertyValue(property), { pseudo, property });
}

test('all eight component pages present the preview, usage and code, with a pattern link in the catalog', async ({ page }) => {
  const main = page.getByRole('main');
  for (const component of Object.keys(components)) {
    await test.step(component, async () => {
      await page.goto(`${componentBase}/${component}`);
      await expect(main.locator('h2')).toHaveText([/^미리보기/, /^사용 가이드/, /^코드 예제/]);
      await expect(main.getByRole('group', { name: /미리보기$/ })).toBeVisible();
      await expect(main.getByRole('columnheader')).toHaveText(['상태', '설명']);
      await expect(main.getByRole('region', { name: '코드 예제' })).toBeVisible();
    });
  }

  await page.goto(catalog);
  await expect(main.locator('a[download]')).toHaveCount(0);
  await main.getByRole('link', { name: '필터가 있는 목록 패턴', exact: true }).click();
  await expect(page).toHaveURL('/design-system/patterns/filtered-list');
  await expect(main.getByRole('link', { name: '패턴 명세 내려받기' })).toBeVisible();
});

test('component examples switch between the public browser module and the local package', async ({ page }) => {
  const base = 'https://design.keikei.dev/v1/';
  const example = page.getByRole('region', { name: '코드 예제', exact: true });
  const source = example.locator('pre[aria-label="TypeScript 예제 코드"]');
  const types = example.getByRole('link', { name: 'keids.d.ts', exact: true });
  await page.setViewportSize({ width: 320, height: 740 });

  for (const [id, name] of Object.entries(components)) {
    await page.goto(`${componentBase}/${id}`);
    await expect(example.getByRole('radio', { name: 'GitHub Pages' })).toBeChecked();
    await expect(types).toHaveAttribute('href', base + 'keids.d.ts');
    await expect(example.getByText(`<link rel="stylesheet" href="${base}styles.css">`, { exact: true })).toBeVisible();
    await expect(source).toContainText(`create${name}`);
    await expect(source).toContainText(`from '${base}dom.js'`);
    await expect(source).not.toContainText('keids/styles.css');
    await expect(example.locator('pre code:visible')).toHaveCount(2);
    const remoteCode = await source.textContent();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    await example.getByRole('radio', { name: '로컬 패키지' }).check();
    await expect(types).toBeHidden();
    await expect(source).toContainText("import 'keids/styles.css'");
    await expect(source).toContainText("from 'keids/dom'");
    await expect(source).not.toContainText(base);
    await expect(example.locator('pre code:visible')).toHaveCount(1);
    await example.getByRole('radio', { name: 'GitHub Pages' }).check();
    await expect(source).toHaveText(remoteCode);
  }
});

test('the detail preview density and copy use the current VitePress example', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`${componentBase}/button`);

  const preview = page.getByRole('group', { name: '버튼 미리보기' });
  const density = page.getByRole('button', { name: '컴팩트 밀도' });
  const action = preview.getByRole('button', { name: '보조 버튼' });
  await expect(density).toHaveAttribute('aria-pressed', 'true');
  await expect(action).toHaveCSS('min-height', '36px');
  await density.press('Space');
  await expect(density).toHaveAttribute('aria-pressed', 'false');
  await expect(action).toHaveCSS('min-height', '44px');

  const example = page.getByRole('region', { name: '코드 예제' });
  const source = example.locator('pre[aria-label="TypeScript 예제 코드"]');
  for (const mode of ['GitHub Pages', '로컬 패키지']) {
    await example.getByRole('radio', { name: mode }).check();
    await example.getByRole('button', { name: '코드 복사' }).click();
    await expect(example.getByRole('button', { name: '복사 완료' })).toBeFocused();
    await expect(example.getByRole('status')).toHaveText('코드를 클립보드에 복사했어요.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  }
});

for (const theme of ['light', 'dark']) {
  test(`catalog shows badge, card, row and toast designs in ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto(catalog);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

    const badges = tile(page, '배지');
    for (const [label, tone] of [['초안', 'neutral'], ['진행 중', 'brand'], ['완료', 'success'], ['확인 필요', 'danger']]) {
      const badge = badges.getByText(label, { exact: true });
      await expect(badge).toBeVisible();
      await expect(badge).toHaveAttribute('data-tone', tone);
      expect(await badge.evaluate(element => {
        const radius = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius);
        return radius >= element.getBoundingClientRect().height / 2;
      })).toBe(true);
      const marker = await pseudoStyle(badge, '::before', 'content');
      expect(!['none', 'normal'].includes(marker)).toBe(tone !== 'neutral');
    }
    await expect(badges.getByRole('button')).toHaveCount(0);

    const card = tile(page, '카드').getByRole('group', { name: '저장한 컬렉션' });
    await expect(card.getByText('저장한 컬렉션', { exact: true })).toBeVisible();
    await expect(card.getByText('프로젝트 참고 자료 8개', { exact: true })).toBeVisible();
    const footer = card.getByText('마지막 편집 · 오늘 오전 9시', { exact: true });
    await expect(footer).toBeVisible();
    await expect(footer).toHaveCSS('border-top-style', 'solid');
    await expect(card.getByRole('button')).toHaveCount(0);
    await expect(card.getByRole('link')).toHaveCount(0);

    const list = tile(page, '리스트 행');
    await expect(list.getByText('가입 이메일', { exact: true })).toBeVisible();
    await expect(list.getByText('hello@example.com', { exact: true })).toBeVisible();
    const verified = list.getByText('인증 완료', { exact: true });
    await expect(verified).toBeVisible();
    const toggle = list.getByRole('switch', { name: '이메일 알림' });
    await expect(toggle).toBeChecked();
    const row = list.locator('.k-list-row').filter({ hasText: '새 활동을 알려드려요.' });
    await expect(row.getByText('새 활동을 알려드려요.', { exact: true })).toBeVisible();
    expect(await pseudoStyle(row, '::before', 'border-top-style')).toBe('solid');
    expect(await pseudoStyle(row, '::before', 'inset-inline-start')).not.toMatch(/^(?:auto|0(?:px|%)?)$/);
    const mark = choiceMark(toggle);
    const checkedWidth = Number.parseFloat(await pseudoStyle(mark, '::after', 'width'));
    await toggle.press('Space');
    await expect(toggle).not.toBeChecked();
    expect(Number.parseFloat(await pseudoStyle(mark, '::after', 'width'))).toBeLessThan(checkedWidth);
    await expect(verified).toBeVisible();

    const feedback = tile(page, '토스트');
    const status = feedback.getByRole('status');
    const dismiss = feedback.getByRole('button', { name: '알림 닫기' });
    const reopen = feedback.getByRole('button', { name: '알림 표시' });
    await expect(status).toHaveText(toastMessage);
    await expect(status).toBeVisible();
    await expect(reopen).toBeHidden();
    await expect(dismiss).toHaveCSS('width', '44px');
    await expect(dismiss).toHaveCSS('height', '44px');
    expect(await status.evaluate(element => {
      const toast = element.closest('.k-toast');
      const actual = getComputedStyle(toast);
      const sample = document.createElement('span');
      sample.style.backgroundColor = 'var(--k-toast-surface)';
      sample.style.color = 'var(--k-on-toast)';
      toast.append(sample);
      const expected = getComputedStyle(sample);
      const matches = actual.backgroundColor === expected.backgroundColor && actual.color === expected.color;
      sample.remove();
      return matches;
    })).toBe(true);

    await dismiss.press('Enter');
    await expect(status).toBeEmpty();
    await expect(dismiss).toBeHidden();
    await expect(reopen).toBeFocused();
    await reopen.press('Space');
    await expect(status).toHaveText(toastMessage);
    await expect(dismiss).toBeFocused();
  });
}

test('catalog input previews show pressed, focused and checked states', async ({ page }) => {
  await page.goto(catalog);

  const button = tile(page, '버튼').getByRole('button', { name: '추가', exact: true });
  await button.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'solid');
  await button.hover();
  const restingColor = await button.evaluate(element => getComputedStyle(element).backgroundColor);
  await page.mouse.down();
  await expect(button).not.toHaveCSS('background-color', restingColor);
  await page.mouse.up();

  const input = tile(page, '텍스트 필드').getByRole('textbox', { name: '이름' });
  await input.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS('outline-style', 'solid');
  await input.fill('김민서');
  await expect(input).toHaveValue('김민서');

  const checkbox = tile(page, '체크박스').getByRole('checkbox', { name: '선택 항목', exact: true });
  const mark = choiceMark(checkbox);
  await expect(checkbox).toBeChecked();
  expect(await pseudoStyle(mark, '::after', 'border-right-style')).toBe('solid');
  await checkbox.press('Space');
  expect(await pseudoStyle(mark, '::after', 'content')).toBe('none');
});

test('wide catalog uses four columns and shows independent checked and unchecked choices', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(catalog);
  const catalogPage = page.locator('.catalog-page');
  const cards = catalogPage.locator('.component-grid > article');
  await expect(cards).toHaveCount(8);

  const rowLengths = () => cards.evaluateAll(elements => {
    const rows = new Map();
    for (const card of elements) {
      const top = Math.round(card.getBoundingClientRect().top);
      rows.set(top, (rows.get(top) ?? 0) + 1);
    }
    return [...rows.values()];
  });
  await expect.poll(rowLengths).toEqual([4, 4]);

  for (const [title, role, checkedName, uncheckedName] of [
    ['스위치', 'switch', '알림 받기', '야간 알림'],
    ['체크박스', 'checkbox', '선택 항목', '업데이트 소식'],
  ]) {
    await test.step(title, async () => {
      const sample = tile(page, title);
      const checked = sample.getByRole(role, { name: checkedName, exact: true });
      const unchecked = sample.getByRole(role, { name: uncheckedName, exact: true });
      await expect(checked).toBeChecked();
      await expect(unchecked).not.toBeChecked();
      for (const control of [checked, unchecked]) {
        const label = control.locator('xpath=ancestor::label[1]');
        await expect(label).toBeVisible();
        expect(await label.evaluate(element => {
          const { width, height } = element.getBoundingClientRect();
          return width >= 44 && height >= 44;
        })).toBe(true);
      }
      await unchecked.press('Space');
      await expect(unchecked).toBeFocused();
      await expect(unchecked).toBeChecked();
      await checked.press('Space');
      await expect(checked).toBeFocused();
      await expect(checked).not.toBeChecked();
      await expect(unchecked).toBeChecked();
    });
  }

  await catalogPage.evaluate(element => { element.style.maxInlineSize = '60rem'; });
  await expect.poll(rowLengths).toEqual([3, 3, 2]);
});

test('all eight live cards fit inside the 320px catalog, including toast controls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const theme of ['light', 'dark']) {
    await test.step(theme, async () => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(catalog);
      const stages = page.locator('.catalog-page .component-grid > article .mini-stage');
      await expect(stages).toHaveCount(8);
      expect(await stages.evaluateAll(elements => elements.map(stage => stage.scrollWidth - stage.clientWidth)))
        .toEqual(Array(8).fill(0));

      const toast = tile(page, '토스트');
      const dismiss = toast.getByRole('button', { name: '알림 닫기' });
      await dismiss.scrollIntoViewIfNeeded();
      await expect(dismiss).toBeInViewport({ ratio: 0.99 });
      await expect(toast.getByText(toastMessage, { exact: true })).toBeInViewport({ ratio: 0.99 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
        .toBeLessThanOrEqual(1);
    });
  }
});
