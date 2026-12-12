import { test, expect } from '@playwright/test';

test('Search for Pliers, add Combination Pliers to cart, and verify cart details', async ({ page }) => {
    await page.goto('/');

    // Search for product using semantic locators
    await page.getByRole('textbox', { name: 'Search' }).fill('Pliers');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('heading', { name: 'Searched for: Pliers' })).toBeVisible();

    // Open Combination Pliers product detail page
    await page.getByRole('link', { name: /Combination Pliers/ }).first().click();
    await expect(page.getByRole('heading', { name: 'Combination Pliers', level: 1 })).toBeVisible();

    // Capture dynamic unit price instead of hardcoding '$14.15'
    const unitPriceText = (await page.locator('[data-test="unit-price"]').innerText()).trim();
    const expectedPrice = `$${unitPriceText}`;

    await expect(page.getByRole('spinbutton', { name: 'Quantity' })).toHaveValue('1');
    await page.getByRole('button', { name: 'Add to cart' }).click();

    // Verify user feedback toast and cart badge count
    await expect(page.getByRole('alert')).toContainText('Product added to shopping cart');
    const cartLink = page.getByRole('link', { name: 'cart' });
    await expect(cartLink).toContainText('1');
    await cartLink.click();

    // Verify cart table row and calculated totals explicitly
    await expect(page).toHaveURL(/\/checkout$/);
    const cartTable = page.getByRole('table');
    const productRow = cartTable.getByRole('row', { name: /Combination Pliers/ });

    await expect(productRow.getByRole('spinbutton', { name: 'Quantity for Combination Pliers' })).toHaveValue('1');
    await expect(productRow.getByRole('cell', { name: expectedPrice })).toHaveCount(2); // Unit price + Line total

    const totalRow = cartTable.getByRole('row', { name: /^Total/ });
    await expect(totalRow).toContainText(expectedPrice);
});