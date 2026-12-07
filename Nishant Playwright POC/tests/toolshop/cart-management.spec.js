
import { test, expect } from '@playwright/test';
import { ProductPage } from '../../src/pages/ProductPage.js';

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Convert price string into number
function getPriceAsNumber(price) {
    return Number(price.replace(/[^0-9.]/g, ''));
}

// Format number into currency format
function formatPrice(amount) {
    return `$${amount.toFixed(2)}`;
}

// ==========================================
// A5: CART MANAGEMENT
// ==========================================

test.describe('A5 - Cart Management', () => {

    let productPage;

    test.beforeEach(async ({ page }) => {
        productPage = new ProductPage(page);

        await page.goto(process.env.TOOLSHOP_BASE_URL);
    });

    // ==========================================
    // A5.1: ADD SINGLE PRODUCT TO CART
    // ==========================================

    test('A5.1 - Add single product to cart', async ({ page }) => {

        const selectedProduct =
            await productPage.addAvailableProductToCart(
                'Combination Pliers'
            );

        await productPage.openCart();

        // Verify selected product is present
        await expect(
            productPage.getCartProductRow(selectedProduct.name)
        ).toHaveCount(1);

        const cartProductNames =
            await productPage.getCartProductNames();

        expect(
            cartProductNames.map(name => name.trim())
        ).toContain(selectedProduct.name);

        console.log('A5.1 Product added:', selectedProduct.name);
    });

    // ==========================================
    // A5.2: INCREASE PRODUCT QUANTITY
    // ==========================================

    test('A5.2 - Increase product quantity and verify total', async ({ page }) => {

        const selectedProduct =
            await productPage.addAvailableProductToCart(
                'Combination Pliers'
            );

        await productPage.openCart();

        // Increase product quantity to 2
        await productPage.updateProductQuantity(
            selectedProduct.name,
            2
        );

        const productPrice =
            getPriceAsNumber(selectedProduct.price);

        const expectedTotal = productPrice * 2;

        const actualTotal =
            await productPage.getItemTotal(selectedProduct.name);

        // Verify updated product total
        expect(getPriceAsNumber(actualTotal))
            .toBeCloseTo(expectedTotal, 2);

        console.log('A5.2 Product:', selectedProduct.name);
        console.log('Expected total:', formatPrice(expectedTotal));
        console.log('Actual total:', actualTotal);
    });

    // ==========================================
    // A5.3: DECREASE PRODUCT QUANTITY
    // ==========================================

    test('A5.3 - Decrease product quantity and verify total', async ({ page }) => {

        const selectedProduct =
            await productPage.addAvailableProductToCart(
                'Combination Pliers'
            );

        await productPage.openCart();

        // First increase quantity to 2
        await productPage.updateProductQuantity(
            selectedProduct.name,
            2
        );

        // Decrease quantity back to 1
        await productPage.updateProductQuantity(
            selectedProduct.name,
            1
        );

        const productPrice =
            getPriceAsNumber(selectedProduct.price);

        const actualTotal =
            await productPage.getItemTotal(selectedProduct.name);

        // Verify total after decreasing quantity
        expect(getPriceAsNumber(actualTotal))
            .toBeCloseTo(productPrice, 2);

        console.log('A5.3 Product:', selectedProduct.name);
        console.log('Expected total:', formatPrice(productPrice));
        console.log('Actual total:', actualTotal);
    });

    // ==========================================
    // A5.4: REMOVE PRODUCT FROM CART
    // ==========================================

    test('A5.4 - Remove product from cart', async ({ page }) => {

        const selectedProduct =
            await productPage.addAvailableProductToCart(
                'Combination Pliers'
            );

        await productPage.openCart();

        // Verify product exists before removal
        await expect(
            productPage.getCartProductRow(selectedProduct.name)
        ).toHaveCount(1);

        // Remove selected product
        await productPage.removeProduct(selectedProduct.name);

        // Verify product is removed
        await expect(
            productPage.getCartProductRow(selectedProduct.name)
        ).toHaveCount(0);

        console.log('A5.4 Product removed:', selectedProduct.name);
    });

    // ==========================================
    // A5.5: ADD MULTIPLE PRODUCTS AND VERIFY TOTAL
    // ==========================================

    test('A5.5 - Add multiple products and verify cart total', async ({ page }) => {

        // Add first available product
        const firstProduct =
            await productPage.addAvailableProductToCart(
                'Combination Pliers'
            );

        // Add second product, excluding first product
        const secondProduct =
            await productPage.addAvailableProductToCart(
                'Combination Pliers',
                [firstProduct.name]
            );

        // Add third product, excluding first and second products
        const thirdProduct =
            await productPage.addAvailableProductToCart(
                'Combination Pliers',
                [
                    firstProduct.name,
                    secondProduct.name
                ]
            );

        // Store all selected products
        const selectedProducts = [
            firstProduct,
            secondProduct,
            thirdProduct
        ];

        // Verify that all selected products are unique
        const selectedProductNames =
            selectedProducts.map(product => product.name);

        expect(new Set(selectedProductNames).size).toBe(3);

        // Open cart
        await productPage.openCart();

        // Verify that all three products are present
        await expect(productPage.cartProductTitles)
            .toHaveCount(3);

        // Get actual cart product names
        const cartProductNames =
            await productPage.getCartProductNames();

        const normalizedCartNames =
            cartProductNames.map(name => name.trim());

        // Verify all selected products exist in cart
        for (const productName of selectedProductNames) {
            expect(normalizedCartNames).toContain(productName);
        }

        // Calculate expected cart total dynamically
        const expectedCartTotal =
            selectedProducts.reduce((total, product) => {
                return total + getPriceAsNumber(product.price);
            }, 0);

        // Get actual cart grand total
        const actualCartTotal =
            await productPage.getCartGrandTotal();

        // Verify cart grand total
        expect(getPriceAsNumber(actualCartTotal))
            .toBeCloseTo(expectedCartTotal, 2);

        console.log('A5.5 Selected products:', selectedProductNames);
        console.log('Expected cart total:', formatPrice(expectedCartTotal));
        console.log('Actual cart total:', actualCartTotal);
    });

});
