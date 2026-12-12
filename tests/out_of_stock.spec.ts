import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/SearchPage';

test('An out-of-stock product cannot be added to the cart', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await page.goto('/');
    await expect(searchPage.productNames.first()).toBeVisible({ timeout: 30000 });
    await searchPage.search('pliers');
    await page.getByRole('link', { name: /Long Nose Pliers/ }).first().click();

    await expect(page.getByRole('heading', { name: 'Long Nose Pliers', level: 1 })).toBeVisible();
    await expect(page.getByText('Out of stock').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add to cart' })).toBeDisabled();
});
