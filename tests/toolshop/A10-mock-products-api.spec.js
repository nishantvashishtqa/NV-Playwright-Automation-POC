
import { test, expect } from '@playwright/test';

test.describe('A10 - Mock Products API', () => {

    test('A10.1 - Verify empty state when Products API returns an empty list', async ({ page }) => {

        // Step 1: Intercept the Products API
        await page.route('**/products**', async (route) => {

            console.log('Products API intercepted');

            // Step 2: Return a mocked empty response
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    data: [],
                    current_page: 1,
                    per_page: 9,
                    total: 0
                })
            });

        });

        // Step 3: Open the Toolshop homepage
        await page.goto(process.env.TOOLSHOP_BASE_URL);

        // Step 4: Verify empty-state message
        await expect(
            page.getByText('There are no products found.')
        ).toBeVisible();

        // Step 5: Verify that known products are not displayed
        await expect(
            page.getByText('Phillips Screwdriver')
        ).toHaveCount(0);

        await expect(
            page.getByText('Mini Screwdriver')
        ).toHaveCount(0);

    });

});
