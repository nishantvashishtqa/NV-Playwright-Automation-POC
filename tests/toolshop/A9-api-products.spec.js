
import { test, expect } from '@playwright/test';

test.describe('A9 - Pure API Testing', () => {

    test('A9.1 - Verify GET Products API response', async ({ request }) => {

        // Step 1: Send GET request to Products API
        const response = await request.get(
            `${process.env.TOOLSHOP_API_BASE_URL}/products`
        );

        // Step 2: Verify response status
        expect(response.status()).toBe(200);

        // Step 3: Verify response content type
        expect(response.headers()['content-type']).toContain('application/json');

        // Step 4: Read response body
        const responseBody = await response.json();

        // Step 5: Verify response structure
        expect(responseBody).toHaveProperty('data');
        expect(Array.isArray(responseBody.data)).toBeTruthy();

        // Step 6: Verify pagination details
        expect(responseBody).toHaveProperty('current_page');
        expect(responseBody).toHaveProperty('per_page');
        expect(responseBody).toHaveProperty('total');

        // Step 7: Verify product details when products are available
        if (responseBody.data.length > 0) {

            const product = responseBody.data[0];

            expect(product).toHaveProperty('id');
            expect(product).toHaveProperty('name');
            expect(product).toHaveProperty('price');
            expect(product).toHaveProperty('description');

        }

        console.log('API Status:', response.status());
        console.log('Total Products:', responseBody.total);
        console.log('Current Page:', responseBody.current_page);
        console.log('Products on Current Page:', responseBody.data.length);

    });

    test('A9.2 - Verify Products API pagination', async ({ request }) => {

    const response = await request.get(
        `${process.env.TOOLSHOP_API_BASE_URL}/products?page=2`
    );

    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.current_page).toBe(2);
    expect(Array.isArray(responseBody.data)).toBeTruthy();
    expect(responseBody.data.length).toBeGreaterThan(0);

    console.log('Current Page:', responseBody.current_page);
    console.log('Products on Page 2:', responseBody.data.length);
    console.log('Total Products:', responseBody.total);

});

});
