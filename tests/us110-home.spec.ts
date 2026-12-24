import { test, expect } from '@playwright/test';

/**
 * US-110: Home page product discovery
 * As a visitor I want to land on a clear home page with navigation and a product grid
 * so that I can quickly discover and browse crystals.
 */
const PRODUCTS = [
  { id: 1, name: 'Amethyst Cluster', price: '$89.00' },
  { id: 2, name: 'Clear Quartz Point', price: '$45.00' },
  { id: 3, name: 'Rose Quartz Heart', price: '$32.00' },
  { id: 4, name: 'Black Tourmaline', price: '$28.00' },
  { id: 5, name: 'Selenite Wand', price: '$55.00' },
];

test.describe('US-110 Home page product discovery', { tag: ['@US-110', '@home'] }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('header shows the site title with Shop and Cart navigation', { tag: '@smoke' }, async ({ page }) => {
    const header = page.getByTestId('site-header');
    await expect(header.getByRole('heading', { level: 1, name: 'Crystal Mountain Sample' })).toBeVisible();
    const nav = header.getByRole('navigation', { name: 'Main navigation' });
    await expect(nav.getByRole('link', { name: 'Shop' })).toBeVisible();
    await expect(nav.getByRole('link', { name: /^Cart/ })).toBeVisible();
  });

  test('hero / introductory section is visible', async ({ page }) => {
    const hero = page.getByTestId('hero');
    await expect(hero).toBeVisible();
    await expect(hero.getByRole('heading', { name: 'Discover ethically sourced crystals' })).toBeVisible();
    await expect(hero.getByRole('link', { name: 'Browse the collection' })).toBeVisible();
  });

  test('product grid shows the 5 crystals with image, name, price and Add to Cart', { tag: '@smoke' }, async ({ page }) => {
    const grid = page.getByTestId('shop-grid');
    await expect(grid).toBeVisible();
    for (const p of PRODUCTS) {
      const card = grid.getByTestId(`product-${p.id}`);
      await expect(card).toBeVisible();
      const image = card.getByTestId(`card-image-${p.id}`);
      await expect(image).toBeVisible();
      await expect(image).toHaveAttribute('alt', p.name);
      await expect(card.getByRole('heading', { name: p.name })).toBeVisible();
      await expect(card.getByTestId(`card-price-${p.id}`)).toHaveText(p.price);
      await expect(card.getByRole('button', { name: 'Add to Cart' })).toBeEnabled();
    }
  });

  test('clicking Shop scrolls to and focuses the product grid', async ({ page }) => {
    await page.getByTestId('nav-shop').click();
    await expect(page).toHaveURL(/#products$/);
    const grid = page.getByTestId('shop-grid');
    await expect(grid).toBeInViewport();
    await expect(grid).toBeFocused();
  });

  test('Cart link shows the current item count, starting at 0', async ({ page }) => {
    await expect(page.getByTestId('nav-cart')).toBeVisible();
    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');
  });

  test('desktop viewport has no horizontal overflow', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
      await page.setViewportSize(size);
      await expect(page.getByTestId('shop-grid')).toBeVisible();
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    }
  });

  test('Add to Cart from the home grid updates the header count and persists', { tag: '@smoke' }, async ({ page }) => {
    const count = page.getByTestId('nav-cart-count');
    await page.getByTestId('product-1').getByRole('button', { name: 'Add to Cart' }).click();
    await expect(count).toHaveText('1');
    await page.getByTestId('product-4').getByRole('button', { name: 'Add to Cart' }).click();
    await expect(count).toHaveText('2');
    // Adding to cart does not navigate away from the home page
    await expect(page).toHaveURL(/\/(#products)?$/);
    await page.reload();
    await expect(count).toHaveText('2');
  });
});
