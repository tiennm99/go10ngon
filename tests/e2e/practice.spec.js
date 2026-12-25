import { devices, expect, test } from '@playwright/test';
import { sendKey, startCustomText, typeKeys } from './typing.js';

const current = '.unit.current';

test('lights the next key and its finger, and takes marks in either place', async ({ page }) => {
  await startCustomText(page, 'Tiếng Việt');
  await expect(page.locator('.key.expected')).toHaveCount(2);
  await expect(page.locator('.key.expected').first()).toHaveAttribute('data-code', 'KeyT');
  await expect(page.locator('[data-active]')).toHaveCount(2);
  await expect(page.getByTestId('next-key')).toContainText('ngón út phải');

  await typeKeys(page, 'Tieng');
  await expect(page.locator('.key.expected')).toHaveAttribute('data-code', 'Digit6');
  await expect(page.locator('[data-finger="right-index"][data-active]')).toBeVisible();
  await typeKeys(page, '61 Vie65t');
  await expect(page.getByTestId('result-accuracy')).toHaveText('100%');
  await expect(page.getByText('không tính vào tiến độ')).toBeVisible();
});

test('refuses a wrong key, flashes it and lists it in the results', async ({ page }) => {
  await startCustomText(page, 'ga');
  await typeKeys(page, 'h');
  await expect(page.locator('.key.wrong')).toHaveAttribute('data-code', 'KeyH');
  await expect(page.getByTestId('errors')).toHaveText('1');
  await expect(page.locator('.key.expected')).toHaveAttribute('data-code', 'KeyG');
  await expect(page.locator(`${current} .ink`)).toHaveCount(0);
  await expect(page.locator('.key.wrong')).toHaveCount(0);
  await typeKeys(page, 'ga');
  await expect(page.getByTestId('result-accuracy')).toHaveText('66%');
  await expect(page.getByTestId('weak-key')).toHaveCount(1);
  await expect(page.getByTestId('weak-key')).toContainText('ngón trỏ trái');
});

test('undoes the last key with Backspace, which is never an error', async ({ page }) => {
  await startCustomText(page, 'cá nhà');
  await typeKeys(page, 'ca1');
  await expect(page.locator(`${current} .ink`)).toHaveText('cá');
  await page.keyboard.press('Backspace');
  await expect(page.locator(`${current} .ink`)).toHaveText('ca');
  await expect(page.locator('.key.expected')).toHaveAttribute('data-code', 'Digit1');
  await expect(page.getByTestId('errors')).toHaveText('0');
});

test('warns about a system input method until it is dismissed', async ({ page }) => {
  await startCustomText(page, 'tiếng');
  await sendKey(page, { key: 'ế', code: '' });
  const warning = page.getByRole('alert');
  await expect(warning).toContainText('Unikey, EVKey, fcitx hoặc ibus sang tiếng Anh');
  await expect(page.getByTestId('errors')).toHaveText('0');
  await warning.getByRole('button', { name: 'Đã tắt' }).click();
  await expect(warning).toHaveCount(0);
  await typeKeys(page, 'tieng61');
  await expect(page.getByTestId('result-accuracy')).toHaveText('100%');
});

test('warns about Caps Lock', async ({ page }) => {
  await startCustomText(page, 'an');
  await sendKey(page, { key: 'A', code: 'KeyA', modifierCapsLock: true });
  await expect(page.getByRole('alert')).toContainText('Caps Lock đang bật');
  await typeKeys(page, 'a');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('leaves browser keys alone and stops page scrolling and quick find', async ({ page }) => {
  await startCustomText(page, 'an an');
  for (const init of [
    { key: '/', code: 'Slash' },
    { key: "'", code: 'Quote' },
    { key: ' ', code: 'Space' },
  ]) expect(await sendKey(page, init)).toBe(true);
  for (const init of [
    { key: 'F5', code: 'F5' },
    { key: 'c', code: 'KeyC', ctrlKey: true },
    { key: 'PageDown', code: 'PageDown' },
    { key: 'Tab', code: 'Tab' },
  ]) expect(await sendKey(page, init)).toBe(false);

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/tu-do$/);
  expect(await sendKey(page, { key: '/', code: 'Slash' })).toBe(false);
});

test('lets go of held keys when the window loses focus', async ({ page }) => {
  await startCustomText(page, 'an');
  await page.keyboard.down('ShiftLeft');
  await expect(page.locator('.key.pressed')).toHaveAttribute('data-code', 'ShiftLeft');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('.key.pressed')).toHaveCount(0);
});

test('keeps Enter and Space working on a focused button', async ({ page }) => {
  await startCustomText(page, 'an an');
  await typeKeys(page, 'an');
  await page.getByRole('button', { name: 'Gõ lại' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.unit.done, .ink')).toHaveCount(0);
  await expect(page.getByTestId('errors')).toHaveText('0');
});

test('keeps the label of a wrong key readable from the start of the flash', async ({ page }) => {
  await startCustomText(page, 'ga');
  await typeKeys(page, 'h');
  const fills = await page.locator('.key.wrong').evaluate((key) => {
    for (const animation of key.getAnimations({ subtree: true })) {
      animation.pause();
      animation.currentTime = 0;
    }
    const fillOf = (/** @type {string} */ selector) => getComputedStyle(key.querySelector(selector)).fill;
    return { face: fillOf('.face'), side: fillOf('.side'), legend: fillOf('.legend') };
  });
  expect(fills.face).toBe(fills.side);
  expect(fills.legend).toBe('rgb(255, 255, 255)');
  expect(fills.face).not.toBe(fills.legend);
});

test('goes on typing after the settings are closed', async ({ page }) => {
  await startCustomText(page, 'an an an');
  await typeKeys(page, 'an');
  const settings = page.getByRole('button', { name: 'Cài đặt' });
  const menu = page.getByRole('dialog', { name: 'Cài đặt' });
  const sheet = page.getByRole('group', { name: 'Chữ mẫu cần gõ' });

  await settings.click();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeFocused();
  await typeKeys(page, ' ');
  await expect(menu).toBeHidden();
  await expect(page.locator('.unit.done')).toHaveCount(2);

  await settings.click();
  await expect(menu).toBeVisible();
  await settings.click();
  await expect(sheet).toBeFocused();
  await typeKeys(page, 'an an');
  await expect(page.getByTestId('result-accuracy')).toHaveText('100%');
});

test('cleans up pasted text and reports what cannot be typed', async ({ page }) => {
  await page.goto('#/tu-do');
  const field = page.getByLabel('Dán hoặc soạn văn bản tiếng Việt');
  await page.getByRole('button', { name: 'Gõ văn bản này' }).click();
  await expect(page.getByText('Chưa có chữ nào để gõ')).toBeVisible();

  await field.fill('“Ừ”…😀'.normalize('NFD'));
  await expect(page.getByText('sẽ được bỏ ra')).toContainText('😀');
  await page.getByRole('button', { name: 'Gõ văn bản này' }).click();
  await page.getByTestId('next-key').waitFor();
  await typeKeys(page, '"U72"...');
  await expect(page.getByTestId('result-accuracy')).toHaveText('100%');

  await page.getByRole('link', { name: 'Chọn đoạn khác' }).click();
  await page.reload();
  await expect(field).toHaveValue(/😀/u);
});

test('survives a reload in the middle of the learner’s own text', async ({ page }) => {
  await startCustomText(page, 'một hai');
  await page.reload();
  await expect(page.locator(current)).toContainText('một');
});

for (const [width, height] of [[1366, 768], [1366, 640], [1920, 1080]]) {
  test(`fits a ${width}x${height} window without scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('#/bai/vni-numbers-symbols');
    await expect(page.locator('.keyboard')).toBeVisible();
    const overflow = await page.evaluate(() => {
      const { scrollHeight, clientHeight, scrollWidth, clientWidth } = document.documentElement;
      const board = document.querySelector('.keyboard').getBoundingClientRect();
      const sheet = document.querySelector('.sheet').getBoundingClientRect();
      return { y: scrollHeight - clientHeight, x: scrollWidth - clientWidth, board: board.bottom - innerHeight, sheet: sheet.bottom - board.top };
    });
    expect(overflow.y).toBeLessThanOrEqual(0);
    expect(overflow.x).toBeLessThanOrEqual(0);
    expect(overflow.board).toBeLessThanOrEqual(0);
    expect(overflow.sheet).toBeLessThanOrEqual(0);
  });
}

test('keeps the current line in view in a long text', async ({ page }) => {
  // Hundreds of real key presses take a while on a busy machine.
  test.slow();
  await startCustomText(page, 'gà '.repeat(90).trim());
  const sheet = page.getByRole('group', { name: 'Chữ mẫu cần gõ' });
  for (let i = 0; i < 80; i += 1) await typeKeys(page, 'ga2 ');
  await expect(async () => {
    const outer = await sheet.boundingBox();
    const word = await page.locator(current).boundingBox();
    expect(word.y).toBeGreaterThanOrEqual(outer.y);
    expect(word.y + word.height * 2).toBeLessThanOrEqual(outer.y + outer.height);
  }).toPass({ timeout: 5000 });
});

test.describe('on a phone', () => {
  const { viewport, userAgent, hasTouch, isMobile, deviceScaleFactor } = devices['Pixel 7'];
  test.use({ viewport, userAgent, hasTouch, isMobile, deviceScaleFactor });

  test('says that a real keyboard is needed', async ({ page }) => {
    for (const hash of ['#/', '#/tu-do', '#/bai/home-row-g-h']) {
      await page.goto(hash);
      await expect(page.getByText('Trang này luyện gõ trên bàn phím thật.')).toBeVisible();
    }
  });

  test('has no page wider than the screen', async ({ page }) => {
    for (const hash of ['#/', '#/tu-do', '#/huong-dan', '#/ket-qua', '#/bai/vni-numbers-symbols']) {
      await page.goto(hash);
      await page.locator('h1').waitFor();
      // innerWidth grows with an overflowing page, so the device width is the reference.
      expect(await page.evaluate(() => document.documentElement.scrollWidth), hash).toBeLessThanOrEqual(viewport.width);
    }
  });
});
