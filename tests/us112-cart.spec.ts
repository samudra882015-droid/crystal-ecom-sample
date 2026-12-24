import { test, expect, type Page } from '@playwright/test';

/**
 * US-112: View and manage cart page
 * Route: /cart/ (also reachable as /cart and via the header Cart link)
 * Pricing: subtotal + flat $5.00 standard shipping = estimated total.
 */
async function addFromHome(page: Page, ids: number[]) {
  await page.goto('/');
  for (const id of ids) {
    await page.getByTestId(`product-${id}`).getByRole('button', { name: 'Add to Cart' }).click();
  }
  await expect(page.getByTestId('nav-cart-count')).toHaveText(String(ids.length));
}

test.describe('US-112 Cart page', { tag: ['@US-112', '@cart'] }, () => {
  test('header Cart link opens the cart page listing all added items', { tag: '@smoke' }, async ({ page }) => {
    await addFromHome(page, [1, 3]);
    await page.getByTestId('nav-cart').click();
    await expect(page).toHaveURL(/\/cart\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Your Cart' })).toBeVisible();
    await expect(page.getByTestId('cart-line-1')).toContainText('Amethyst Cluster');
    await expect(page.getByTestId('cart-line-3')).toContainText('Rose Quartz Heart');
    await expect(page.getByTestId('cart-lines').getByRole('listitem')).toHaveCount(2);
  });

  test('the /cart route works directly', async ({ page }) => {
    await addFromHome(page, [2]);
    await page.goto('/cart');
    await expect(page).toHaveURL(/\/cart\/?$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Your Cart' })).toBeVisible();
    await expect(page.getByTestId('cart-line-2')).toBeVisible();
  });

  test('each line shows thumbnail, name, unit price, quantity control and line total', async ({ page }) => {
    await addFromHome(page, [1]);
    await page.goto('/cart/');
    const line = page.getByTestId('cart-line-1');
    await expect(line.getByRole('img', { name: 'Amethyst Cluster' })).toBeVisible();
    await expect(line.getByRole('link', { name: 'Amethyst Cluster' })).toBeVisible();
    await expect(line.getByTestId('line-unit-price-1')).toHaveText('$89.00');
    await expect(line.getByRole('button', { name: 'Decrease quantity of Amethyst Cluster' })).toBeVisible();
    await expect(line.getByLabel('Quantity for Amethyst Cluster')).toHaveValue('1');
    await expect(line.getByRole('button', { name: 'Increase quantity of Amethyst Cluster' })).toBeVisible();
    await expect(line.getByTestId('line-total-1')).toHaveText('$89.00');
  });

  test('increasing and decreasing quantity updates totals and header count immediately', { tag: '@smoke' }, async ({ page }) => {
    await addFromHome(page, [1, 2]);
    await page.goto('/cart/');
    await expect(page.getByTestId('cart-subtotal')).toHaveText('$134.00');
    await expect(page.getByTestId('cart-estimated-total')).toHaveText('$139.00');

    await page.getByRole('button', { name: 'Increase quantity of Amethyst Cluster' }).click();
    await page.getByRole('button', { name: 'Increase quantity of Amethyst Cluster' }).click();
    await expect(page.getByLabel('Quantity for Amethyst Cluster')).toHaveValue('3');
    await expect(page.getByTestId('line-total-1')).toHaveText('$267.00');
    await expect(page.getByTestId('cart-subtotal')).toHaveText('$312.00');
    await expect(page.getByTestId('cart-estimated-total')).toHaveText('$317.00');
    await expect(page.getByTestId('nav-cart-count')).toHaveText('4');

    await page.getByRole('button', { name: 'Decrease quantity of Amethyst Cluster' }).click();
    await expect(page.getByLabel('Quantity for Amethyst Cluster')).toHaveValue('2');
    await expect(page.getByTestId('line-total-1')).toHaveText('$178.00');
    await expect(page.getByTestId('cart-subtotal')).toHaveText('$223.00');
    await expect(page.getByTestId('nav-cart-count')).toHaveText('3');
  });

  test('typing a quantity updates the line total', async ({ page }) => {
    await addFromHome(page, [3]);
    await page.goto('/cart/');
    const qty = page.getByLabel('Quantity for Rose Quartz Heart');
    await qty.fill('4');
    await qty.press('Enter');
    await expect(page.getByTestId('line-total-3')).toHaveText('$128.00');
    await expect(page.getByTestId('cart-subtotal')).toHaveText('$128.00');
    await expect(page.getByTestId('nav-cart-count')).toHaveText('4');
  });

  test('Remove deletes the line and updates the totals and header count', async ({ page }) => {
    await addFromHome(page, [1, 4]);
    await page.goto('/cart/');
    await page.getByRole('button', { name: 'Remove Amethyst Cluster' }).click();
    await expect(page.getByTestId('cart-line-1')).toHaveCount(0);
    await expect(page.getByTestId('cart-line-4')).toBeVisible();
    await expect(page.getByTestId('cart-subtotal')).toHaveText('$28.00');
    await expect(page.getByTestId('cart-estimated-total')).toHaveText('$33.00');
    await expect(page.getByTestId('nav-cart-count')).toHaveText('1');
  });

  test('empty cart shows an empty state with a link back to the shop', async ({ page }) => {
    await addFromHome(page, [5]);
    await page.goto('/cart/');
    await page.getByRole('button', { name: 'Remove Selenite Wand' }).click();
    const empty = page.getByTestId('cart-empty');
    await expect(empty.getByText('Your cart is empty')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Proceed to Checkout' })).toHaveCount(0);
    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');
    await empty.getByRole('link', { name: 'Continue shopping' }).click();
    await expect(page).toHaveURL(/\/#products$/);
    await expect(page.getByTestId('shop-grid')).toBeVisible();
  });

  test('shows subtotal, estimated total and an enabled Proceed to Checkout', { tag: '@smoke' }, async ({ page }) => {
    await addFromHome(page, [2]);
    await page.goto('/cart/');
    const summary = page.getByTestId('cart-summary');
    await expect(summary.getByText('Subtotal')).toBeVisible();
    await expect(summary.getByText('Estimated total')).toBeVisible();
    await expect(page.getByTestId('cart-subtotal')).toHaveText('$45.00');
    await expect(page.getByTestId('cart-shipping')).toHaveText('$5.00');
    await expect(page.getByTestId('cart-estimated-total')).toHaveText('$50.00');
    const proceed = page.getByRole('button', { name: 'Proceed to Checkout' });
    await expect(proceed).toBeVisible();
    await expect(proceed).toBeEnabled();
  });
});
