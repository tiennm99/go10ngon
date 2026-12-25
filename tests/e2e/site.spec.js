import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { getLesson, startCustomText, typeKeys, typePart } from './typing.js';

test('switches theme, finger colours and keyboard variant, and remembers them', async ({ page }) => {
  await page.goto('./');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('[data-code="ContextMenu"]')).toBeVisible();

  await page.getByRole('button', { name: 'Cài đặt' }).click();
  await page.getByRole('radio', { name: 'Tối' }).check();
  await page.getByRole('radio', { name: 'Để trơn' }).check();
  await page.getByRole('radio', { name: 'Fn, Copilot' }).check();
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('[data-code="Copilot"]')).toBeVisible();
    await expect(page.locator('[data-code="ContextMenu"]')).toHaveCount(0);
    await expect(page.locator('.keyboard.colors')).toHaveCount(0);
  }
});

test('follows the theme of the system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('closes the settings with Esc without leaving the exercise', async ({ page }) => {
  await page.goto('#/bai/home-row-g-h');
  await page.getByRole('button', { name: 'Cài đặt' }).click();
  await expect(page.getByRole('dialog', { name: 'Cài đặt' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Cài đặt' })).toBeHidden();
  await expect(page).toHaveURL(/home-row-g-h$/);
});

test('keeps what another open tab saved', async ({ page, context }) => {
  // Hundreds of real key presses take a while on a busy machine.
  test.slow();
  const other = await context.newPage();
  await page.goto('./');
  await other.goto('./');
  for (const [tab, id] of /** @type {const} */ ([[page, 'home-row-g-h'], [other, 'home-row-review']])) {
    await tab.bringToFront();
    await tab.locator(`[data-lesson="${id}"]`).click();
    const { exercises } = getLesson('vni', id);
    for (const index of exercises.keys()) await typePart(tab, exercises, index, 'vni');
    await expect(tab).toHaveURL(/#\/ket-qua$/);
    await tab.getByRole('link', { name: 'Về danh sách bài' }).click();
  }
  // The first tab hears about the second one without a reload.
  for (const tab of [page, other]) await expect(tab.getByText('Đã xong 2/41 bài với VNI')).toBeVisible();
});

test('reads the storage again before it writes', async ({ page }) => {
  await page.goto('./');
  // A change made in the tab itself sends no storage event, so this tab does not know about it.
  await page.evaluate(() => {
    const entry = { wpm: 20, accuracy: 1, runs: 1 };
    localStorage.setItem('go10ngon:progress', JSON.stringify({ vni: { lessons: { 'top-row-t-y': entry } } }));
    localStorage.setItem('go10ngon:settings', JSON.stringify({ theme: 'dark' }));
  });
  await page.locator('[data-lesson="home-row-g-h"]').click();
  await page.getByRole('button', { name: 'Cài đặt' }).click();
  await page.getByRole('radio', { name: 'Để trơn' }).check();
  const stored = await page.evaluate(() =>
    ['progress', 'settings'].map((name) => JSON.parse(localStorage.getItem(`go10ngon:${name}`))),
  );
  expect(stored[0].vni).toMatchObject({ lessons: { 'top-row-t-y': { wpm: 20 } }, last: 'home-row-g-h' });
  expect(stored[1]).toMatchObject({ theme: 'dark', showColors: false });
});

test('keeps the method of a started exercise when another tab changes it', async ({ page, context }) => {
  await startCustomText(page, 'cá');
  await typeKeys(page, 'ca');
  const other = await context.newPage();
  await other.goto('./');
  await other.getByRole('radio', { name: 'Telex' }).check();
  await other.getByRole('button', { name: 'Cài đặt' }).click();
  await other.getByRole('radio', { name: 'Tối' }).check();
  // The theme shows that the change arrived.
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.key.expected')).toHaveAttribute('data-code', 'Digit1');
  await expect(page.locator('[data-code="Digit1"] .hint')).toHaveCount(1);
  await typeKeys(page, '1');
  await expect(page.getByTestId('result-accuracy')).toHaveText('100%');
});

test('starts afresh from corrupt storage', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('go10ngon:settings', '{broken');
    localStorage.setItem('go10ngon:progress', '{"vni":{"lessons":{"home-row-g-h":{"wpm":"fast"}}}}');
  });
  await page.goto('./');
  await expect(page.getByText('Đã xong 0/41 bài với VNI')).toBeVisible();
});

test('works while storage is blocked, and says so', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await startCustomText(page, 'an');
  await typeKeys(page, 'an');
  await expect(page.getByText('Trình duyệt đang chặn việc lưu dữ liệu')).toBeVisible();
});

test('explains unknown pages, and results that are gone', async ({ page }) => {
  await page.goto('#/bai/khong-co');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
  await page.goto('#/ket-qua');
  await expect(page.getByRole('heading', { name: 'Chưa có kết quả' })).toBeVisible();
});

test('opens a guide section from its link', async ({ page }) => {
  await page.goto('#/huong-dan/win-fn-copilot');
  await expect(page.getByRole('heading', { name: 'Phím Windows, Fn và Copilot' })).toBeInViewport();
});

test('has a working icon, the credit and no failed request', async ({ page }) => {
  const failed = [];
  page.on('response', (response) => response.status() >= 400 && failed.push(response.url()));
  page.on('pageerror', (error) => failed.push(error.message));
  await page.goto('./');
  const icon = await page.locator('link[rel="icon"]').getAttribute('href');
  expect((await page.request.get(icon)).headers()['content-type']).toContain('image/svg+xml');
  await expect(page.locator('footer')).toHaveText('Made by miti99 with \u2764\uFE0F');
  await expect(page.locator('footer a')).toHaveAttribute('href', 'https://miti99.com');
  expect(failed).toEqual([]);
});

for (const colorScheme of /** @type {const} */ (['light', 'dark'])) {
  test(`has no accessibility violations in the ${colorScheme} theme`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const scan = async (/** @type {string} */ name) => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${name}: ${id} ${nodes[0].html}`)).toEqual([]);
    };
    for (const hash of ['#/', '#/tu-do', '#/huong-dan', '#/ket-qua', '#/khong/co/trang']) {
      await page.goto(hash);
      await page.locator('h1').waitFor();
      await scan(hash);
    }
    await page.getByRole('button', { name: 'Cài đặt' }).click();
    await scan('settings');
    for (const id of ['vni-marks-1-2', 'special-keys-copy-cut-paste']) {
      await page.goto(`#/bai/${id}`);
      await page.getByTestId('next-key').waitFor();
      await scan(id);
    }
    await startCustomText(page, 'cá');
    await typeKeys(page, 'c');
    await page.evaluate(() =>
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'á', code: '', bubbles: true })),
    );
    await scan('typing with a warning');
    await page.getByRole('button', { name: 'Đã tắt' }).click();
    await typeKeys(page, 'xa1');
    await page.getByTestId('weak-key').waitFor();
    await scan('results');
  });
}
