import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/SearchPage';

test('Sorting by Price (Low - High) lists products from cheapest to most expensive', async ({ page }) => {
    test.setTimeout(90000);
    const searchPage = new SearchPage(page);
    await page.goto('/');
    await expect(searchPage.productNames.first()).toBeVisible({ timeout: 30000 });

    // The sort order is sent in the request body, not in the URL
    const sortResponse = page.waitForResponse(
        (response) => response.ok() && (response.request().postData() ?? '').includes('price,asc')
    );
    await searchPage.sortBy('Price (Low - High)');
    const body = await (await sortResponse).json();

    // Wait until the page shows the sorted products, not the old list
    await expect(searchPage.productNames).toHaveText(body.data.map((product: { name: string }) => product.name));

    const prices = await searchPage.prices();
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
});
