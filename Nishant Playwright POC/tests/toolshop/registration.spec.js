import { test, expect } from '@playwright/test';
import { ToolshopLoginPage } from '../../src/pages/ToolshopLoginPage.js';

test('A1 - Register a new user through API', async ({ request, page }) => {

    const timestamp = Date.now();
    const uniqueEmail = `poc${timestamp}@example.com`;
    const uniquePassword = `Poc@${timestamp}A1!`;

    const userData = {
        first_name: 'Nishant',
        last_name: 'Vashisht',
        dob: '1998-05-15',
        phone: '08123456789',
        address: {
            street: 'Street 11',
            city: 'Test City',
            state: 'Test State',
            country: 'IN',
            postal_code: '12345'
        },
        email: uniqueEmail,
        password: uniquePassword
    };

    const response = await request.post(
        `${process.env.TOOLSHOP_API_BASE_URL}/users/register`,
        {
            data: userData
        }
    );

// Verify API response
expect(response.status()).toBe(201);

const responseBody = await response.json();

expect(responseBody.email).toBe(uniqueEmail);
expect(responseBody.first_name).toBe('Nishant');

// Step 2: Open Toolshop login page
await page.goto(`${process.env.TOOLSHOP_BASE_URL}/auth/login`);
const toolshopLoginPage = new ToolshopLoginPage(page);

// Step 3: Verify login page URL
await expect(page).toHaveURL(/auth\/login/);
// Enter registered email
await toolshopLoginPage.email.fill(uniqueEmail);

// Enter registered password
await toolshopLoginPage.password.fill(uniquePassword);

await toolshopLoginPage.loginButton.click();

// Verify successful login
await expect(page).toHaveURL(/\/account/);
await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();

});