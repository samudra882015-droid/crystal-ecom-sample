import { test, expect } from '@playwright/test';

/**
 * US-101: Browse crystal product listing
 */
test.describe('US-101 Browse Crystal Products', { tag: ['@US-101', '@shop', '@smoke'] }, () => {
  test('displays product grid with crystals', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Crystal Mountain Sample' })).toBeVisible();
    await expect(page.locator('[data-testid^="product-"]')).toHaveCount(5);
    await expect(page.getByRole('heading', { name: 'Amethyst Cluster' })).toBeVisible();
  });
});

/**
 * US-102: Add crystal to cart
 */
test.describe('US-102 Add to Cart', { tag: ['@US-102', '@cart', '@smoke'] }, () => {
  test('increments cart count when adding product', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Add to Cart' }).first().click();
    await expect(page.locator('#cart-count')).toHaveText('1');
  });

  test('can add multiple products', async ({ page }) => {
    await page.goto('/');
    const buttons = page.getByRole('button', { name: 'Add to Cart' });
    await buttons.nth(0).click();
    await buttons.nth(1).click();
    await expect(page.locator('#cart-count')).toHaveText('2');
  });
});
