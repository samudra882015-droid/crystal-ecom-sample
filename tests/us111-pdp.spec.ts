import { test, expect } from '@playwright/test';

/**
 * US-111: View product detail page (PDP)
 * Route: /product/?id=<id> — the static-hosting equivalent of /product/:id.
 */
test.describe('US-111 Product detail page', { tag: ['@US-111', '@pdp'] }, () => {
  test('clicking a product name on the home grid opens its product page', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-3').getByRole('link', { name: 'Rose Quartz Heart' }).click();
    await expect(page).toHaveURL(/\/product\/\?id=3$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Rose Quartz Heart' })).toBeVisible();
  });

  test('clicking a product image on the home grid opens its product page', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('card-image-link-2').click();
    await expect(page).toHaveURL(/\/product\/\?id=2$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Clear Quartz Point' })).toBeVisible();
  });

  test('shows large image, name, price, full description, title and h1', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/product/?id=1');
    await expect(page).toHaveTitle(/^Amethyst Cluster/);
    await expect(page.getByRole('heading', { level: 1, name: 'Amethyst Cluster' })).toBeVisible();
    const image = page.getByTestId('pdp-image');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('alt', 'Amethyst Cluster');
    const box = await image.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(300);
    await expect(page.getByTestId('pdp-price')).toHaveText('$89.00');
    await expect(page.getByTestId('pdp-description')).toContainText('Rio Grande do Sul, Brazil');
  });

  test('quantity selector defaults to 1 and Add to Cart / Buy Now are enabled', async ({ page }) => {
    await page.goto('/product/?id=1');
    await expect(page.getByLabel('Quantity')).toHaveValue('1');
    await expect(page.getByRole('button', { name: 'Add to Cart' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Buy Now' })).toBeEnabled();
  });

  test('offers related products and a Back to shop link', async ({ page }) => {
    await page.goto('/product/?id=1');
    const related = page.getByTestId('related-products');
    await expect(related.getByRole('heading', { name: 'You may also like' })).toBeVisible();
    await expect(related.getByRole('link')).toHaveCount(4);
    await related.getByRole('link', { name: 'Selenite Wand' }).click();
    await expect(page).toHaveURL(/\/product\/\?id=5$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Selenite Wand' })).toBeVisible();

    await page.getByRole('link', { name: /Back to shop/ }).click();
    await expect(page).toHaveURL(/\/#products$/);
    await expect(page.getByTestId('shop-grid')).toBeVisible();
  });

  test('adding to cart from the PDP updates the header count by the chosen quantity', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/product/?id=4');
    const count = page.getByTestId('nav-cart-count');
    await expect(count).toHaveText('0');
    await page.getByLabel('Quantity').fill('3');
    await page.getByRole('button', { name: 'Add to Cart' }).click();
    await expect(count).toHaveText('3');
    await expect(page.getByRole('status')).toContainText('Added 3');
    await page.getByRole('button', { name: 'Add to Cart' }).click();
    await expect(count).toHaveText('6');
  });

  test('Buy Now adds the item and goes to checkout', async ({ page }) => {
    await page.goto('/product/?id=2');
    await page.getByLabel('Quantity').fill('2');
    await page.getByRole('button', { name: 'Buy Now' }).click();
    await expect(page).toHaveURL(/\/checkout\/$/);
    await expect(page.getByTestId('nav-cart-count')).toHaveText('2');
    await expect(page.getByTestId('summary-line-2')).toContainText('Clear Quartz Point');
    await expect(page.getByTestId('summary-qty-2')).toHaveText('2');
  });

  test('unknown product id shows a not-found message with a way back', async ({ page }) => {
    await page.goto('/product/?id=999');
    await expect(page.getByRole('heading', { level: 1, name: 'Product not found' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to shop' })).toBeVisible();
  });
});
