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

  // US-112 changed the header Cart link from opening the floating cart panel to navigating to the
  // dedicated cart page (US-105 AC4 allowed "opens the cart panel or navigates to the cart view").
  // The panel-specific checks (aria-expanded, Close button) no longer apply; the cart view and
  // item-count assertions are kept and now target the cart page.
  test('clicking Cart opens the cart view and shows the current item count', async ({ page }) => {
    const cartLink = page.getByTestId('nav-cart');

    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');

    await cartLink.click();
    await expect(page).toHaveURL(/\/cart\/$/);
    await expect(page.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
    await expect(page.getByText('Your cart is empty')).toBeVisible();
    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');
  });

  test('Cart link count updates after adding products', async ({ page }) => {
    const buttons = page.getByRole('button', { name: 'Add to Cart' });
    await buttons.nth(0).click();
    await buttons.nth(1).click();
    await expect(page.getByTestId('nav-cart-count')).toHaveText('2');

    await page.getByTestId('nav-cart').click();
    const cartView = page.getByTestId('cart-page');
    await expect(cartView).toBeVisible();
    await expect(cartView.getByRole('link', { name: 'Amethyst Cluster', exact: true })).toBeVisible();
    await expect(cartView.getByRole('link', { name: 'Clear Quartz Point', exact: true })).toBeVisible();
    await expect(page.getByTestId('nav-cart-count')).toHaveText('2');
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
