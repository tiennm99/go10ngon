import { expect, test } from '@playwright/test';
import { getLesson, pressCodes, typeKeys, typeNumpad, typePart } from './typing.js';

test('types a VNI lesson to the end and keeps the progress after a reload', async ({ page }) => {
  // Hundreds of real key presses take a while on a busy machine.
  test.slow();
  const id = 'vni-marks-1-2';
  const { exercises, title } = getLesson('vni', id);
  await page.goto('./');
  await page.locator(`[data-lesson="${id}"]`).click();
  for (const index of exercises.keys()) await typePart(page, exercises, index, 'vni');

  await expect(page).toHaveURL(/#\/ket-qua$/);
  await expect(page.getByRole('heading', { name: title })).toBeFocused();
  await expect(page.getByTestId('result-accuracy')).toHaveText('100%');
  await expect(page.getByTestId('result-errors')).toContainText('0');
  await expect(page.getByText('Không gõ nhầm phím nào.')).toBeVisible();
  await expect(page.getByRole('link', { name: /Bài tiếp/ })).toHaveAttribute('href', '#/bai/vni-marks-3-4-5');

  await page.getByRole('link', { name: 'Về danh sách bài' }).click();
  await page.reload();
  await expect(page.locator(`[data-lesson="${id}"]`)).toContainText(/✓.*từ\/phút · 100%/);
  await expect(page.getByText('Đã xong 1/41 bài với VNI')).toBeVisible();
  await expect(page.getByTestId('continue')).toHaveText(/Tiếp tục: Hỏi, ngã, nặng/);

  await page.getByRole('radio', { name: 'Telex' }).check();
  await expect(page.getByText('Đã xong 0/42 bài với Telex')).toBeVisible();
});

test('types a Telex lesson to the end', async ({ page }) => {
  // Hundreds of real key presses take a while on a busy machine.
  test.slow();
  const { exercises } = getLesson('telex', 'telex-marks-dd');
  await page.goto('./');
  await page.getByRole('radio', { name: 'Telex' }).check();
  await page.locator('[data-lesson="telex-marks-dd"]').click();
  for (const index of exercises.keys()) await typePart(page, exercises, index, 'telex');
  await expect(page.getByTestId('result-accuracy')).toHaveText('100%');
  await expect(page.getByText('Đã ghi vào tiến độ của bạn.')).toBeVisible();
});

test('types shortcuts without triggering the browser', async ({ page }) => {
  const { exercises } = getLesson('vni', 'special-keys-copy-cut-paste');
  await page.goto('#/bai/special-keys-copy-cut-paste');
  await expect(page.getByTestId('next-key')).toContainText('ngón út trái');
  await expect(page.getByTestId('next-key')).toContainText('ngón giữa trái');

  // C without Ctrl is a mistake, and the shortcut stays expected.
  await typeKeys(page, 'c');
  await expect(page.getByTestId('errors')).toHaveText('1');
  await expect(page.locator('.key.expected')).toHaveCount(2);

  for (const index of exercises.keys()) await typePart(page, exercises, index, 'vni');
  await expect(page.getByTestId('weak-key')).toContainText('Ctrl+C');
  await expect(page.getByTestId('weak-key')).toContainText('ngón giữa trái');
});

test('takes Tab as an exercise key only where it is practised', async ({ page }) => {
  await page.goto('#/bai/special-keys-enter-backspace-tab');
  await page.getByRole('button', { name: 'Bỏ qua phần này' }).click();
  for (const code of ['Tab', 'Enter', 'Tab']) await pressCodes(page, [code]);
  await expect(page.locator('.chord.done')).toHaveCount(3);
  await expect(page.getByTestId('errors')).toHaveText('0');
  await expect(page.locator(':focus')).toHaveAttribute('aria-label', 'Chữ mẫu cần gõ');

  await page.goto('#/bai/home-row-g-h');
  await expect(page.getByRole('heading', { name: 'G và H' })).toBeVisible();
  await pressCodes(page, ['Tab']);
  await expect(page.getByTestId('errors')).toHaveText('0');
  await expect(page.getByRole('group', { name: 'Chữ mẫu cần gõ' })).not.toBeFocused();
});

test('restarts a part, and does not count a lesson with a skipped part', async ({ page }) => {
  const { exercises } = getLesson('vni', 'vni-marks-0');
  await page.goto('#/bai/vni-marks-0');
  await typeKeys(page, exercises[0].text.slice(0, 5));
  await expect(page.locator('.unit.done')).toHaveCount(5);
  await page.getByRole('button', { name: 'Gõ lại' }).click();
  await expect(page.locator('.unit.done')).toHaveCount(0);

  await page.getByRole('button', { name: 'Bỏ qua phần này' }).click();
  await typePart(page, exercises, 1, 'vni');
  await expect(page.getByText('Bạn đã bỏ qua một phần')).toBeVisible();
  await page.getByRole('link', { name: 'Về danh sách bài' }).click();
  await expect(page.getByText('Đã xong 0/41 bài với VNI')).toBeVisible();
  await expect(page.getByTestId('continue')).toHaveAttribute('href', '#/bai/vni-marks-0');
});

test('asks for Num Lock when the numpad moves the cursor', async ({ page }) => {
  await page.goto('#/bai/numpad-digits');
  await expect(page.locator('.key.expected')).toHaveAttribute('data-code', 'Numpad4');
  // Playwright's numpad has Num Lock off.
  await page.keyboard.press('Numpad4');
  await expect(page.getByRole('alert')).toContainText('Num Lock đang tắt');
  await expect(page.getByTestId('errors')).toHaveText('0');
  await typeNumpad(page, '4');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('.unit.done')).toHaveCount(1);
});

test('takes numpad drills from the numpad only', async ({ page }) => {
  const { exercises } = getLesson('vni', 'numpad-digits');
  await page.goto('#/bai/numpad-digits');
  await typeKeys(page, '4');
  await expect(page.locator('.key.wrong')).toHaveAttribute('data-code', 'Digit4');
  await expect(page.getByTestId('errors')).toHaveText('1');
  await expect(page.locator('.unit.done')).toHaveCount(0);
  await expect(page.locator('.key.expected')).toHaveAttribute('data-code', 'Numpad4');

  await typeNumpad(page, '456');
  await pressCodes(page, ['Enter']);
  await expect(page.getByTestId('errors')).toHaveText('2');
  await typeNumpad(page, exercises[0].text.slice(3));
  await expect(page.getByText('Phần 2/3')).toBeVisible();
});

test('refuses the numpad in a drill of the number row', async ({ page }) => {
  await page.goto('#/bai/vni-marks-1-2');
  await typeKeys(page, 'aq');
  await typeNumpad(page, '1');
  await expect(page.getByTestId('errors')).toHaveText('1');
  await expect(page.locator('.key.expected')).toHaveAttribute('data-code', 'Digit1');
});
