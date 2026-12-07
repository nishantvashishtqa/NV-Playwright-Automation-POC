
import { test, expect } from '@playwright/test';
import { ToolshopLoginPage } from '../../src/pages/ToolshopLoginPage.js';

// Start every test without an existing login session
test.use({
    storageState: {
        cookies: [],
        origins: []
    }
});

const validEmail = process.env.TOOLSHOP_EMAIL;
const validPassword = process.env.TOOLSHOP_PASSWORD;

test.describe('A8 - Parameterized Login Testing', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto(`${process.env.TOOLSHOP_BASE_URL}/auth/login`);
        await expect(page).toHaveURL(/auth\/login/);
    });

    // A8.1 - Login with valid credentials
    test('A8.1 - Verify login with valid credentials', async ({ page }) => {

        expect(validEmail, 'TOOLSHOP_EMAIL is missing from .env').toBeTruthy();
        expect(validPassword, 'TOOLSHOP_PASSWORD is missing from .env').toBeTruthy();

        const loginPage = new ToolshopLoginPage(page);

        await loginPage.email.fill(validEmail);
        await loginPage.password.fill(validPassword);

        await loginPage.loginButton.click();

        await expect(page).toHaveURL(/\/account/);
        await expect(
            page.getByRole('heading', { name: 'My account' })
        ).toBeVisible();
    });

    // A8.2 - Login with incorrect password
    test('A8.2 - Verify login with incorrect password', async ({ page }) => {

        expect(validEmail, 'TOOLSHOP_EMAIL is missing from .env').toBeTruthy();
        expect(validPassword, 'TOOLSHOP_PASSWORD is missing from .env').toBeTruthy();

        const loginPage = new ToolshopLoginPage(page);
        const incorrectPassword = `${validPassword}Wrong@123`;

        await loginPage.email.fill(validEmail);
        await loginPage.password.fill(incorrectPassword);

        await loginPage.loginButton.click();

        await expect(page).toHaveURL(/auth\/login/);
        await expect(loginPage.email).toBeVisible();
    });

    // A8.3 - Login with empty fields
    // A8.3 - Login with empty fields
test('A8.3 - Verify login with empty email and password', async ({ page }) => {

    const loginPage = new ToolshopLoginPage(page);

    await loginPage.email.fill('');
    await loginPage.password.fill('');

    await loginPage.loginButton.click();

    // Verify that login is unsuccessful
    await expect(page).toHaveURL(/auth\/login/);

    // Verify login fields remain visible
    await expect(loginPage.email).toBeVisible();
    await expect(loginPage.password).toBeVisible();
});

    // A8.4 - Login with invalid email format
    test('A8.4 - Verify login with invalid email format', async ({ page }) => {

        const loginPage = new ToolshopLoginPage(page);

        await loginPage.email.fill('invalid-email-format');
        await loginPage.password.fill('Test@12345');

        await loginPage.loginButton.click();

        const emailHasInvalidFormat = await loginPage.email.evaluate(
            element => element.validity.typeMismatch
        );

        expect(emailHasInvalidFormat).toBeTruthy();

        await expect(page).toHaveURL(/auth\/login/);
    });

});
