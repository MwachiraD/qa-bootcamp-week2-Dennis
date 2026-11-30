import { test, expect } from '@playwright/test';

test('Search for Pliers, add Combination Pliers to cart, and verify cart details', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/');

    await page.getByRole('textbox', { name: 'Search' }).fill('Pliers');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('heading', { name: 'Searched for: Pliers' })).toBeVisible();

    await page.getByRole('link', { name: /Combination Pliers/ }).first().click();

    await expect(page.getByRole('heading', { name: 'Combination Pliers', level: 1 })).toBeVisible();
    await expect(page.getByRole('spinbutton', { name: 'Quantity' })).toHaveValue('1');

    await page.getByRole('button', { name: 'Add to cart' }).click();

    await expect(page.locator('a[href="/checkout"]')).toContainText('1');
    await page.locator('a[href="/checkout"]').click();

    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByText('Cart', { exact: true })).toBeVisible();

    const cartTable = page.getByRole('table');
    await expect(cartTable.getByText('Combination Pliers', { exact: true })).toBeVisible();

    const quantity = cartTable.getByRole('spinbutton', { name: 'Quantity for Combination Pliers' });
    await expect(quantity).toHaveValue('1');

    await expect(cartTable.getByRole('cell', { name: '$14.15' })).toHaveCount(3);
    await expect(cartTable.locator('strong').filter({ hasText: /^Total$/ })).toBeVisible();
});
