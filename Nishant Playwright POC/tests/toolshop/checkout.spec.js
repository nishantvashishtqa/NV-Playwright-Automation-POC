
import { test, expect } from '@playwright/test';
import { ProductPage } from '../../src/pages/ProductPage.js';
import { CheckoutPage } from '../../src/pages/CheckoutPage.js';

test.use({
    storageState: 'playwright/.auth/toolshop-user.json'
});

const billingAddress = {
    postalCode: '12345',
    houseNumber: '4'
};

test.describe('A6 - Checkout Flow', () => {

    test('A6.1 - Complete checkout using Cash on Delivery', async ({ page }) => {

        const productPage = new ProductPage(page);
        const checkoutPage = new CheckoutPage(page);

        // Step 1: Select an available product and add it to cart
        const selectedProduct =
            await productPage.addAvailableProductToCart('Combination Pliers');

        console.log('----------------------------------');
        console.log('Product selected:', selectedProduct.name);
        console.log('Product price:', selectedProduct.price);
        console.log('----------------------------------');

        // Step 2: Open cart
        await productPage.openCart();

        // Step 3: Verify cart product
        await expect(productPage.cartProductTitles)
            .toHaveCount(1);

        const cartNames = await productPage.getCartProductNames();

        expect(
            cartNames.map(name => name.trim())
        ).toContain(selectedProduct.name);

        // Step 4: Verify cart total
        await expect(productPage.cartTotal)
            .toHaveText(selectedProduct.price);

        // Step 5: Proceed from cart
        await checkoutPage.proceedToCheckout();

        // Step 6: Verify already logged-in message
        await expect(
            page.getByText(/you are already logged in/i)
        ).toBeVisible();

        // Step 7: Proceed to billing address
        await checkoutPage.proceedToCheckout();

        // Step 8: Verify billing address page
        await expect(
            page.getByRole('heading', {
                name: 'Billing Address'
            })
        ).toBeVisible();

        // Step 9: Enter billing address
        await checkoutPage.enterBillingAddress(
            billingAddress
        );

        // Step 10: Verify billing address
        await checkoutPage.verifyBillingAddress();

        // Step 11: Continue to payment
        await checkoutPage.continueAfterBilling();

        // Step 12: Verify payment page
        await expect(
            page.getByRole('heading', {
                name: 'Payment'
            })
        ).toBeVisible();

        // Step 13: Select Cash on Delivery
        await checkoutPage.selectPaymentMethod(
            'Cash on Delivery'
        );

        // Step 14: Check payment
        await checkoutPage.checkPayment();

        // Step 15: Confirm order
        await checkoutPage.confirmOrder();

        // Step 16: Verify invoice number
        const invoiceNumber =
            await checkoutPage.getInvoiceNumber();

        expect(invoiceNumber).toMatch(/^INV-/);

        console.log('Order successfully placed.');
        console.log('Invoice Number:', invoiceNumber);
    });

});
