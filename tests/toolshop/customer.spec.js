import { test, expect } from '@playwright/test';

test.use({
    storageState: 'playwright/.auth/toolshop-user.json'
});

test('A2 - Access customer account using saved session', async ({ page }) => {

    await page.goto(`${process.env.TOOLSHOP_BASE_URL}/account`);

    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();

});