import { test, expect } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { ToolshopLoginPage } from '../../src/pages/ToolshopLoginPage.js';

test('A2 - Automatically register, login and save session', async ({ request, page }) => {

    // Step 1: Generate new credentials
    const timestamp = Date.now();
    const email = `poc${timestamp}@example.com`;
    const password = `Poc@${timestamp}A1!`;

    // Step 2: Register user through API
    const response = await request.post(
        `${process.env.TOOLSHOP_API_BASE_URL}/users/register`,
        {
            data: {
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
                email,
                password
            }
        }
    );

    expect(response.status()).toBe(201);

    // Step 3: Save credentials in .env
    let envContent = await readFile('.env', 'utf8');

    envContent = envContent
        .replace(/^TOOLSHOP_EMAIL=.*$/m, `TOOLSHOP_EMAIL=${email}`)
        .replace(/^TOOLSHOP_PASSWORD=.*$/m, `TOOLSHOP_PASSWORD="${password}"`);

    await writeFile('.env', envContent);

    // Make credentials available in the current test process
    process.env.TOOLSHOP_EMAIL = email;
    process.env.TOOLSHOP_PASSWORD = password;

    // Step 4: Login through UI
    const loginPage = new ToolshopLoginPage(page);

    await page.goto(`${process.env.TOOLSHOP_BASE_URL}/auth/login`);

    await loginPage.email.fill(email);
    await loginPage.password.fill(password);
    await loginPage.loginButton.click();

    // Step 5: Verify successful login
    await expect(page).toHaveURL(/\/account/);
    await expect(
        page.getByRole('heading', { name: 'My account' })
    ).toBeVisible();

    // Step 6: Save authentication session
    await mkdir('playwright/.auth', { recursive: true });
    await page.context().storageState({
        path: 'playwright/.auth/toolshop-user.json'
    });

});
