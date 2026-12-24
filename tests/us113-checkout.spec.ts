import { test, expect, type Page } from '@playwright/test';

/**
 * US-113: Complete checkout
 * Route: /checkout/  Payment is a clearly-labelled demo placeholder; nothing is processed.
 */
async function cartWith(page: Page, ids: number[]) {
  await page.goto('/');
  for (const id of ids) {
    await page.getByTestId(`product-${id}`).getByRole('button', { name: 'Add to Cart' }).click();
  }
  await expect(page.getByTestId('nav-cart-count')).toHaveText(String(ids.length));
}

async function fillValidForm(page: Page) {
  await page.getByLabel('Full name').fill('Aroha Smith');
  await page.getByLabel('Email').fill('aroha@example.com');
  await page.getByLabel('Street address').fill('12 Queen Street');
  await page.getByLabel('City').fill('Auckland');
  await page.getByLabel('Postcode').fill('1010');
  await page.getByLabel('Country').selectOption('New Zealand');
  await page.getByLabel('Name on card').fill('Aroha Smith');
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByLabel('Expiry').fill('12/30');
  await page.getByLabel('CVC').fill('123');
}

const REQUIRED = ['Full name', 'Email', 'Street address', 'City', 'Postcode', 'Country', 'Name on card', 'Card number', 'Expiry', 'CVC'];

test.describe('US-113 Checkout', { tag: ['@US-113', '@checkout'] }, () => {
  test('Proceed to Checkout opens /checkout with the same items and total as the cart', { tag: '@smoke' }, async ({ page }) => {
    await cartWith(page, [1, 3, 3]);
    await page.getByTestId('nav-cart').click();
    const cartTotal = await page.getByTestId('cart-estimated-total').textContent();
    expect(cartTotal).toBe('$158.00');
    await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
    await expect(page).toHaveURL(/\/checkout\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Checkout' })).toBeVisible();
    const summary = page.getByTestId('checkout-summary');
    await expect(summary.getByTestId('summary-line-1')).toContainText('Amethyst Cluster');
    await expect(summary.getByTestId('summary-qty-1')).toHaveText('1');
    await expect(summary.getByTestId('summary-line-3')).toContainText('Rose Quartz Heart');
    await expect(summary.getByTestId('summary-qty-3')).toHaveText('2');
    await expect(page.getByTestId('checkout-subtotal')).toHaveText('$153.00');
    await expect(page.getByTestId('checkout-total')).toHaveText(cartTotal!);
  });

  test('shipping form marks all required fields', async ({ page }) => {
    await cartWith(page, [1]);
    await page.goto('/checkout/');
    await expect(page.getByTestId('shipping-section')).toBeVisible();
    for (const label of REQUIRED) {
      await expect(page.getByLabel(label)).toHaveAttribute('required', '');
    }
    for (const id of ['fullName', 'email', 'address', 'city', 'postcode', 'country']) {
      await expect(page.getByTestId(`required-${id}`)).toHaveText('*');
    }
    await expect(page.getByText('Required field')).toBeVisible();
  });

  test('delivery option selector changes shipping and total', async ({ page }) => {
    await cartWith(page, [2]);
    await page.goto('/checkout/');
    const standard = page.getByRole('radio', { name: /Standard/ });
    const express = page.getByRole('radio', { name: /Express/ });
    await expect(standard).toBeChecked();
    await expect(page.getByTestId('checkout-shipping')).toHaveText('$5.00');
    await expect(page.getByTestId('checkout-total')).toHaveText('$50.00');
    await express.check();
    await expect(page.getByTestId('checkout-shipping')).toHaveText('$15.00');
    await expect(page.getByTestId('checkout-total')).toHaveText('$60.00');
  });

  test('payment section is present and clearly labelled as a demo', async ({ page }) => {
    await cartWith(page, [2]);
    await page.goto('/checkout/');
    const payment = page.getByTestId('payment-section');
    await expect(payment).toBeVisible();
    await expect(payment.getByText('Payment method')).toBeVisible();
    await expect(payment.getByTestId('payment-demo-note')).toContainText('Demo only');
    await expect(payment.getByLabel('Card number')).toBeVisible();
  });

  test('Place Order stays disabled until all required fields are valid', async ({ page }) => {
    await cartWith(page, [4]);
    await page.goto('/checkout/');
    const placeOrder = page.getByRole('button', { name: 'Place Order' });
    await expect(placeOrder).toBeDisabled();
    await fillValidForm(page);
    await expect(placeOrder).toBeEnabled();
    await page.getByLabel('Email').fill('not-an-email');
    await expect(placeOrder).toBeDisabled();
    await page.getByLabel('Email').fill('aroha@example.com');
    await expect(placeOrder).toBeEnabled();
    await page.getByLabel('Postcode').fill('');
    await expect(placeOrder).toBeDisabled();
  });

  test('shows clear validation errors for missing or invalid required fields', async ({ page }) => {
    await cartWith(page, [4]);
    await page.goto('/checkout/');
    for (const label of ['Full name', 'Email', 'Street address', 'City', 'Postcode']) {
      await page.getByLabel(label).focus();
      await page.getByLabel(label).blur();
    }
    await expect(page.getByTestId('error-fullName')).toHaveText('Full name is required');
    await expect(page.getByTestId('error-email')).toHaveText('Email is required');
    await expect(page.getByTestId('error-address')).toHaveText('Street address is required');
    await expect(page.getByTestId('error-city')).toHaveText('City is required');
    await expect(page.getByTestId('error-postcode')).toHaveText('Postcode is required');
    await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');

    await page.getByLabel('Email').fill('aroha@');
    await page.getByLabel('Email').blur();
    await expect(page.getByTestId('error-email')).toHaveText('Enter a valid email address');

    await page.getByLabel('Full name').fill('Aroha Smith');
    await expect(page.getByTestId('error-fullName')).toHaveText('');
    await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'false');
  });

  test('placing an order shows a confirmation with order number and clears the cart', { tag: '@smoke' }, async ({ page }) => {
    await cartWith(page, [1, 5]);
    await page.goto('/checkout/');
    await fillValidForm(page);
    await page.getByRole('radio', { name: /Express/ }).check();
    await page.getByRole('button', { name: 'Place Order' }).click();

    const confirmation = page.getByTestId('order-confirmation');
    await expect(confirmation).toBeVisible();
    await expect(confirmation.getByRole('heading', { name: 'Thank you! Your order has been placed.' })).toBeVisible();
    await expect(page.getByTestId('order-number')).toHaveText(/^CM-\d{6}$/);
    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');
    await expect(page.getByTestId('checkout-form')).toBeHidden();

    await page.getByTestId('nav-cart').click();
    await expect(page.getByTestId('cart-empty').getByText('Your cart is empty')).toBeVisible();
    await expect(page.getByTestId('nav-cart-count')).toHaveText('0');
  });

  test('checkout with an empty cart shows an empty state instead of the form', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-empty').getByText('Your cart is empty')).toBeVisible();
    await expect(page.getByTestId('checkout-form')).toBeHidden();
  });
});
