import { expect, test } from '@playwright/test';

const profileRoute = '/examples/profile';
const hintText = '프로필에 표시할 이름을 두 글자 이상 입력해 주세요.';

function choiceParts(input) {
  const label = input.locator('xpath=ancestor::label[1]');
  return { label, mark: label.locator('.k-choice__mark') };
}

function profileControls(page) {
  const form = page.getByRole('form', { name: '내 프로필' });
  const notifications = form.getByRole('switch', { name: '이메일 알림' });
  return {
    notifications,
    switchParts: choiceParts(notifications),
    announcement: form.getByText('내 계정에 관한 소식을 이메일로 받아요.', { exact: true }),
    input: form.getByRole('textbox', { name: '표시 이름' }),
    label: form.getByText('표시 이름', { exact: true }),
    hint: form.getByText(hintText, { exact: true }),
    save: form.getByRole('button', { name: '변경사항 저장' }),
  };
}

async function bounds(locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box;
}

function horizontallyBefore(left, right) {
  expect(left.x + left.width).toBeLessThanOrEqual(right.x + 1);
}

function overlapsVertically(first, second) {
  expect(first.y).toBeLessThan(second.y + second.height);
  expect(second.y).toBeLessThan(first.y + first.height);
}

async function expectStackedName({ input, label }) {
  const [field, name] = await Promise.all([bounds(input), bounds(label)]);
  expect(field.y).toBeGreaterThanOrEqual(name.y + name.height - 1);
  expect(Math.abs(field.x - name.x)).toBeLessThanOrEqual(1);
}

function densityScope(control) {
  return control.locator('xpath=ancestor::*[@data-k-density="compact"][1]');
}

async function expectProfileSizes({ input, save, switchParts }, height, trackWidth, trackHeight) {
  for (const control of [input, save]) {
    const box = await bounds(control);
    expect(Math.abs(box.height - height)).toBeLessThanOrEqual(1);
  }

  const [track, target] = await Promise.all([bounds(switchParts.mark), bounds(switchParts.label)]);
  expect({ width: track.width, height: track.height }).toEqual({ width: trackWidth, height: trackHeight });
  expect(target.width).toBeGreaterThanOrEqual(44);
  expect(target.height).toBeGreaterThanOrEqual(44);
  return { track, target };
}

function mediaConditions(page) {
  return page.evaluate(() => ({
    wide: matchMedia('(min-width: 48rem)').matches,
    fine: matchMedia('(pointer: fine)').matches,
    hover: matchMedia('(hover: hover)').matches,
  }));
}

test('desktop compact settings keep aligned rows and a full-sized switch hit area', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(profileRoute);
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(/^프로필 설정/);
  expect(await mediaConditions(page)).toEqual({ wide: true, fine: true, hover: true });
  const settings = profileControls(page);
  const container = densityScope(settings.input);
  await expect(container).toHaveCount(1);
  const { track, target } = await expectProfileSizes(settings, 36, 40, 20);

  const [input, label, hint, announcement] = await Promise.all([
    bounds(settings.input), bounds(settings.label), bounds(settings.hint), bounds(settings.announcement),
  ]);
  horizontallyBefore(label, input);
  horizontallyBefore(hint, input);
  expect(input.y).toBeLessThan(hint.y + hint.height);
  expect(input.y + input.height).toBeGreaterThan(label.y);
  horizontallyBefore(announcement, target);
  overlapsVertically(announcement, target);
  expect(Math.abs(input.x + input.width - (target.x + target.width))).toBeLessThanOrEqual(1);

  await expect(settings.notifications).toBeChecked();
  const hit = { x: target.width / 2, y: 2 };
  expect(target.y + hit.y).toBeLessThan(track.y);
  await settings.switchParts.label.click({ position: hit });
  await expect(settings.notifications).not.toBeChecked();

  await test.step('a narrow card stacks labels within the same desktop viewport', async () => {
    await container.evaluate(element => { element.style.maxInlineSize = '320px'; });
    await expectStackedName(settings);
    await expectProfileSizes(settings, 36, 40, 20);
  });

  await test.step('controls return to their default size without the compact opt-in', async () => {
    await container.evaluate(element => element.removeAttribute('data-k-density'));
    await expectProfileSizes(settings, 44, 44, 24);
  });

  await page.goto('/design-system/components/switch');
  const switchPreview = page.getByRole('group', { name: '스위치 미리보기' });
  const switchControl = switchPreview.getByRole('switch', { name: '댓글 알림' });
  await expect(densityScope(switchControl)).toHaveCount(1);
  const switchMark = await bounds(choiceParts(switchControl).mark);
  expect({ width: switchMark.width, height: switchMark.height }).toEqual({ width: 40, height: 20 });

  await page.goto('/design-system/components/checkbox');
  const preview = page.getByRole('group', { name: '체크박스 미리보기' });
  const checkbox = preview.getByRole('checkbox', { name: '이메일 소식' });
  await expect(densityScope(checkbox)).toHaveCount(1);
  const mark = await bounds(choiceParts(checkbox).mark);
  expect({ width: mark.width, height: mark.height }).toEqual({ width: 16, height: 16 });
});

test('320px settings stack the name field and keep the default control sizes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(profileRoute);
  expect(await mediaConditions(page)).toEqual({ wide: false, fine: true, hover: true });
  const settings = profileControls(page);
  await expect(densityScope(settings.input)).toHaveCount(1);
  await expectStackedName(settings);
  await expectProfileSizes(settings, 44, 44, 24);
});

test.describe('touch profile settings', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 1120, height: 900 } });

  test('a wide touch viewport still uses regular control and hit-area sizes', async ({ page }) => {
    await page.goto(profileRoute);
    expect(await mediaConditions(page)).toEqual({ wide: true, fine: false, hover: false });
    const settings = profileControls(page);
    await expect(densityScope(settings.input)).toHaveCount(1);
    await expectProfileSizes(settings, 44, 44, 24);
    await expect(settings.notifications).toBeChecked();
    await settings.switchParts.label.tap();
    await expect(settings.notifications).not.toBeChecked();
  });
});
