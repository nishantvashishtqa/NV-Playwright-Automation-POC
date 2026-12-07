
import { test, expect } from '@playwright/test';
import { ProductPage } from '../../src/pages/ProductPage.js';

test.describe('A4 - Product Sorting', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto(process.env.TOOLSHOP_BASE_URL);
    });

    // A4.1 - Name A-Z
    test('A4.1 - Sort products by Name A-Z', async ({ page }) => {
        const productPage = new ProductPage(page);

        await productPage.sortProducts('name,asc');

        await expect.poll(async () => {
            const names = await productPage.getProductNames();
            const sortedNames = [...names].sort((a, b) =>
                a.trim().localeCompare(b.trim())
            );

            return names.length > 0 &&
                JSON.stringify(names.map(n => n.trim())) ===
                JSON.stringify(sortedNames.map(n => n.trim()));
        }).toBe(true);
    });

    // A4.2 - Name Z-A
    test('A4.2 - Sort products by Name Z-A', async ({ page }) => {
        const productPage = new ProductPage(page);

        await productPage.sortProducts('name,desc');

        await expect.poll(async () => {
            const names = await productPage.getProductNames();
            const sortedNames = [...names].sort((a, b) =>
                b.trim().localeCompare(a.trim())
            );

            return names.length > 0 &&
                JSON.stringify(names.map(n => n.trim())) ===
                JSON.stringify(sortedNames.map(n => n.trim()));
        }).toBe(true);
    });

    // A4.3 - Price High-Low
    test('A4.3 - Sort products by Price High-Low', async ({ page }) => {
        const productPage = new ProductPage(page);

        await productPage.sortProducts('price,desc');

        await expect.poll(async () => {
            const prices = await productPage.getProductPrices();

            return prices.length > 0 &&
                prices.every((price, index) =>
                    index === 0 || prices[index - 1] >= price
                );
        }).toBe(true);
    });

    // A4.4 - Price Low-High
    test('A4.4 - Sort products by Price Low-High', async ({ page }) => {
        const productPage = new ProductPage(page);

        await productPage.sortProducts('price,asc');

        await expect.poll(async () => {
            const prices = await productPage.getProductPrices();

            return prices.length > 0 &&
                prices.every((price, index) =>
                    index === 0 || prices[index - 1] <= price
                );
        }).toBe(true);
    });

    // A4.5 - CO2 Rating A-E
    test('A4.5 - Sort products by CO2 Rating A-E', async ({ page }) => {
        const productPage = new ProductPage(page);

        await productPage.sortProducts('co2_rating,asc');

        const ratingOrder = ['A', 'B', 'C', 'D', 'E'];

        await expect.poll(async () => {
            const ratings = await productPage.getProductCO2Ratings();

            return ratings.length > 0 &&
                ratings.every((rating, index) =>
                    index === 0 ||
                    ratingOrder.indexOf(ratings[index - 1]) <=
                    ratingOrder.indexOf(rating)
                );
        }).toBe(true);
    });

    // A4.6 - CO2 Rating E-A
    test('A4.6 - Sort products by CO2 Rating E-A', async ({ page }) => {
        const productPage = new ProductPage(page);

        await productPage.sortProducts('co2_rating,desc');

        const ratingOrder = ['A', 'B', 'C', 'D', 'E'];

        await expect.poll(async () => {
            const ratings = await productPage.getProductCO2Ratings();

            return ratings.length > 0 &&
                ratings.every((rating, index) =>
                    index === 0 ||
                    ratingOrder.indexOf(ratings[index - 1]) >=
                    ratingOrder.indexOf(rating)
                );
        }).toBe(true);
    });

});
