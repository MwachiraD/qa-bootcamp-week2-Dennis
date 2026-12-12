import { Locator, Page } from '@playwright/test';

export class SearchPage {
    searchInput: Locator;
    clickSearch: Locator;
    productNames: Locator;
    sortSelect: Locator;
    productPrices: Locator;

    constructor(private page: Page) {
        this.searchInput = this.page.getByRole('textbox', { name: 'Search' });
        this.clickSearch = this.page.getByRole('button', { name: 'Search' });
        this.productNames = this.page.locator('[data-test="product-name"]');
        this.sortSelect = this.page.locator('[data-test="sort"]');
        this.productPrices = this.page.locator('[data-test="product-price"]');
    }

    async search(searchTerm: string) {
        await this.searchInput.fill(searchTerm);
        await this.clickSearch.click();
    }

    async sortBy(option: string) {
        await this.sortSelect.selectOption({ label: option });
    }

    async prices(): Promise<number[]> {
        const texts = await this.productPrices.allTextContents();
        return texts.map((text) => parseFloat(text.replace(/[^0-9.]/g, '')));
    }
}
