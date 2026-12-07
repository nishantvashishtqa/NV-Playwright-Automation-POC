
import { test, expect } from '@playwright/test';
import { ProductPage } from '../../src/pages/ProductPage.js';
import { CheckoutPage } from '../../src/pages/CheckoutPage.js';

test.use({
    storageState: 'playwright/.auth/toolshop-user.json'
});

const preferredProduct = 'Combination Pliers';

test.describe('A7 - Negative Checkout Testing', () => {

    test.beforeEach(async ({ page }) => {

        const productPage = new ProductPage(page);
        const checkoutPage = new CheckoutPage(page);

        // Step 1: Add an available product to cart
        const selectedProduct =
            await productPage.addAvailableProductToCart(
                preferredProduct
            );

        console.log(
            'Product selected for checkout:',
            selectedProduct.name
        );

        console.log(
            'Product price:',
            selectedProduct.price
        );

        // Step 2: Open cart
        await productPage.openCart();

        // Step 3: Verify cart contains a product
        await expect(
            productPage.cartProductTitles
        ).toHaveCount(1);

        // Step 4: Proceed to checkout
        await checkoutPage.proceedToCheckout();

        // Step 5: Verify logged-in user
        await expect(
            page.getByText(/you are already logged in/i)
        ).toBeVisible();

        // Step 6: Continue to Billing Address
        await checkoutPage.proceedToCheckout();

        // Step 7: Verify Billing Address page
        await expect(
            page.getByRole('heading', {
                name: 'Billing Address'
            })
        ).toBeVisible();
    });

    // ==========================================
    // A7.1: BLANK POSTAL CODE VALIDATION
    // ==========================================

    test('A7.1 - Verify checkout button is disabled when Postal Code is blank', async ({ page }) => {

        const checkoutPage = new CheckoutPage(page);

        // Step 1: Keep Postal Code blank
        await checkoutPage.postalCodeInput.fill('');

        // Step 2: Enter House Number
        await checkoutPage.houseNumberInput.fill('1');

        // Step 3: Verify Postal Code is blank
        await expect(
            checkoutPage.postalCodeInput
        ).toHaveValue('');

        // Step 4: Verify checkout button is disabled
        await expect(
            checkoutPage.proceedToCheckoutButton
        ).toBeDisabled();
    });

    // ==========================================
    // A7.2: BLANK HOUSE NUMBER VALIDATION
    // ==========================================

    test('A7.2 - Verify checkout button is disabled when House Number is blank', async ({ page }) => {

        const checkoutPage = new CheckoutPage(page);

        // Step 1: Enter Postal Code
        await checkoutPage.postalCodeInput.fill('12345');

        // Step 2: Keep House Number blank
        await checkoutPage.houseNumberInput.fill('');

        // Step 3: Verify House Number is blank
        await expect(
            checkoutPage.houseNumberInput
        ).toHaveValue('');

        // Step 4: Verify checkout button is disabled
        await expect(
            checkoutPage.proceedToCheckoutButton
        ).toBeDisabled();
    });

    // ==========================================
    // A7.3: INVALID POSTAL CODE
    // ==========================================
test('A7.3 - Verify checkout button remains enabled with invalid Postal Code', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.postalCodeInput.fill('abc@123');
    await checkoutPage.houseNumberInput.fill('1');

    await expect(checkoutPage.postalCodeInput).toHaveValue('abc@123');
    await expect(checkoutPage.proceedToCheckoutButton).toBeEnabled();
});

    // ==========================================
    // A7.4: INVALID HOUSE NUMBER
    // ==========================================

    test('A7.4 - Verify application behaviour with invalid House Number', async ({ page }) => {

        const checkoutPage = new CheckoutPage(page);

        // Step 1: Enter Postal Code
        await checkoutPage.postalCodeInput.fill('12345');

        // Step 2: Enter invalid House Number
        await checkoutPage.houseNumberInput.fill('abc@123');

        // Step 3: Verify invalid House Number is retained
        await expect(
            checkoutPage.houseNumberInput
        ).toHaveValue('abc@123');

        // Step 4: Verify checkout button state
        await expect(
            checkoutPage.proceedToCheckoutButton
        ).toBeEnabled();
    });

});
