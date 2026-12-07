
import { test, expect } from '@playwright/test';
import { ProductPage } from '../../src/pages/ProductPage.js';

test.describe('A3 - Product Search and Filters', () => {

    test('A3.1 - Search product by name', async ({ page }) => {
        const productPage = new ProductPage(page);

        await page.goto(process.env.TOOLSHOP_BASE_URL);
        await productPage.searchProduct('screwdriver');

        await expect(page.getByText('Phillips Screwdriver')).toBeVisible();
        await expect(page.getByText('Mini Screwdriver')).toBeVisible();
    });

    test('A3.2 - Search with invalid product name', async ({ page }) => {
        const productPage = new ProductPage(page);

        await page.goto(process.env.TOOLSHOP_BASE_URL);
        await productPage.searchProduct('xyz123nonexistent');

        await expect(
            page.getByText('There are no products found.')
        ).toBeVisible();
    });

    test('A3.3 - Filter products by Hammer category', async ({ page }) => {
        const productPage = new ProductPage(page);

        await page.goto(process.env.TOOLSHOP_BASE_URL);
        await productPage.selectHammerCategory();

        await expect(productPage.hammerCheckbox).toBeChecked();
    });

    test('A3.4 - Filter products by Screwdriver category', async ({ page }) => {
        const productPage = new ProductPage(page);

        await page.goto(process.env.TOOLSHOP_BASE_URL);
        await productPage.selectScrewdriverCategory();

        await expect(productPage.screwdriverCheckbox).toBeChecked();
        await expect(page.getByText('Phillips Screwdriver')).toBeVisible();
        await expect(page.getByText('Mini Screwdriver')).toBeVisible();
    });

    test('A3.5 - Search product with category filter', async ({ page }) => {
        const productPage = new ProductPage(page);

        await page.goto(process.env.TOOLSHOP_BASE_URL);
        await productPage.searchProduct('screwdriver');
        await productPage.selectScrewdriverCategory();

        await expect(productPage.screwdriverCheckbox).toBeChecked();
        await expect(page.getByText('Phillips Screwdriver')).toBeVisible();
        await expect(page.getByText('Mini Screwdriver')).toBeVisible();
    });
    test('A3.6 - Clear search results', async ({ page }) => {

    const productPage = new ProductPage(page);

    await page.goto(process.env.TOOLSHOP_BASE_URL);

    await productPage.searchProduct('screwdriver');

    await expect(page.getByText('Phillips Screwdriver')).toBeVisible();

    await productPage.clearSearch();

    await expect(productPage.searchInput).toHaveValue('');

});

});
