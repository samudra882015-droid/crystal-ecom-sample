import { test, expect } from '@playwright/test';

/**
 * US-105: Home page with navigation
 */
test.describe('US-105 Home Page with Navigation', { tag: ['@US-105', '@home', '@navigation', '@smoke'] }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('displays header with site title and Shop / Cart navigation links', async ({ page }) => {
    const header = page.getByTestId('site-header');
    await expect(header).toBeVisible();
    await expect(header.getByRole('heading', { level: 1, name: 'Crystal Mountain Sample' })).toBeVisible();

    const nav = header.getByRole('navigation', { name: 'Main navigation' });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Shop' })).toBeVisible();
    await expect(nav.getByRole('link', { name: /^Cart/ })).toBeVisible();
  });

  test('clicking Shop shows the product grid', async ({ page }) => {
    await page.getByTestId('nav-shop').click();
    await expect(page).toHaveURL(/#products$/);
    const grid = page.getByTestId('shop-grid');
    await expect(grid).toBeVisible();
    await expect(grid).toBeInViewport();
  });

  test('clicking Cart opens the cart panel and shows the current item count', async ({ page }) => {
    const cartLink = page.getByTestId('nav-cart');
    const panel = page.getByTestId('cart-panel');

    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');
    await expect(panel).toBeHidden();

    await cartLink.click();
    await expect(panel).toBeVisible();
    await expect(cartLink).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
    await expect(panel.getByText('Your cart is empty')).toBeVisible();

    await panel.getByRole('button', { name: 'Close' }).click();
    await expect(panel).toBeHidden();
  });

  test('Cart link count updates after adding products', async ({ page }) => {
    const buttons = page.getByRole('button', { name: 'Add to Cart' });
    await buttons.nth(0).click();
    await buttons.nth(1).click();
    await expect(page.getByTestId('nav-cart-count')).toHaveText('2');

    await page.getByTestId('nav-cart').click();
    const panel = page.getByTestId('cart-panel');
    await expect(panel).toBeVisible();
    await expect(panel.getByText('Amethyst Cluster', { exact: true })).toBeVisible();
    await expect(panel.getByText('Clear Quartz Point', { exact: true })).toBeVisible();
  });

  test('product grid remains visible and functional on the home page', async ({ page }) => {
    const grid = page.getByTestId('shop-grid');
    await expect(grid).toBeVisible();
    await expect(grid.locator('[data-testid^="product-"]')).toHaveCount(5);
    await expect(grid.getByRole('button', { name: 'Add to Cart' })).toHaveCount(5);
  });

  test('works on a desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const header = page.getByTestId('site-header');
    await expect(header.getByRole('heading', { level: 1, name: 'Crystal Mountain Sample' })).toBeVisible();
    await expect(page.getByTestId('nav-shop')).toBeVisible();
    await expect(page.getByTestId('nav-cart')).toBeVisible();
    await expect(page.getByTestId('shop-grid')).toBeVisible();

    // No horizontal overflow on desktop
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });

  test('existing Add to Cart behaviour still works alongside the new navigation', async ({ page }) => {
    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');
    await page.getByTestId('product-1').getByRole('button', { name: 'Add to Cart' }).click();
    await expect(page.locator('#cart-count')).toHaveText('1');
    await expect(page.getByTestId('nav-cart-count')).toHaveText('1');
  });
});
