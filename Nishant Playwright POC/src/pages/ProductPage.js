
import { expect } from '@playwright/test';

export class ProductPage {
    constructor(page) {
        this.page = page;

        // A3: Search elements
        this.searchInput = page.getByPlaceholder('Search');
        this.searchButton = page.getByRole('button', {
            name: 'Search',
            exact: true
        });
        this.clearSearchButton = page.locator('[data-test="search-reset"]');

        // A3: Category filters
        this.hammerCheckbox = page.getByLabel('Hammer', {
            exact: true
        });
        this.screwdriverCheckbox = page.getByLabel('Screwdriver', {
            exact: true
        });

        // A4: Sorting
        this.sortDropdown = page.locator('[data-test="sort"]');

        // A3 and A4: Product elements
        this.productCards = page.locator('a.card[data-test^="product-"]');
        this.productNames = page.locator('[data-test="product-name"]');
        this.productPrices = page.locator('[data-test="product-price"]');
        this.co2Ratings = page.locator('[data-test="co2-rating-badge"]');

        // A5: Product detail page
        this.addToCartButton = page.locator('[data-test="add-to-cart"]');

        // A5: Cart elements
        this.cartProductTitles = page.locator('[data-test="product-title"]');
        this.cartQuantities = page.locator('[data-test="product-quantity"]');
        this.cartPrices = page.locator('[data-test="product-price"]');
        this.cartLinePrices = page.locator('[data-test="line-price"]');
        this.cartTotal = page.locator('[data-test="cart-total"]');

        // A5: Cart navigation
        this.cartIcon = page.locator('a[href="/checkout"]');
    }

    // ==========================================
    // A3: PRODUCT SEARCH AND FILTER
    // ==========================================

    async searchProduct(productName) {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    async selectHammerCategory() {
        await this.hammerCheckbox.check();
    }

    async selectScrewdriverCategory() {
        await this.screwdriverCheckbox.check();
    }

    async clearSearch() {
        await this.clearSearchButton.click();
    }

    // ==========================================
    // A4: PRODUCT SORTING
    // ==========================================

    async sortProducts(sortOption) {
        await this.sortDropdown.selectOption(sortOption);
    }

    async getProductNames() {
        return await this.productCards
            .locator('[data-test="product-name"]')
            .allTextContents();
    }

    async getProductPrices() {
        const prices = await this.productCards
            .locator('[data-test="product-price"]')
            .allTextContents();

        return prices.map(price =>
            Number(price.replace(/[^0-9.]/g, ''))
        );
    }

    async getProductCO2Ratings() {
        const ratings = [];
        const count = await this.productCards.count();

        for (let i = 0; i < count; i++) {
            const rating = await this.productCards
                .nth(i)
                .locator('[data-test="co2-rating-badge"] .co2-letter.active')
                .innerText();

            ratings.push(rating.trim());
        }

        return ratings;
    }

    // ==========================================
    // A5: EXACT CART PRODUCT ROW
    // ==========================================

    getCartProductRow(productName) {
        const escapedName = productName.replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );

        const exactProductTitle = this.cartProductTitles.filter({
            hasText: new RegExp(`^\\s*${escapedName}\\s*$`)
        });

        return this.page.locator('tr').filter({
            has: exactProductTitle
        });
    }

    // ==========================================
    // A5: ADD PRODUCT BY NAME
    // ==========================================

    async addProductToCartByName(productName) {

        // Open Toolshop homepage
        await this.page.goto(process.env.TOOLSHOP_BASE_URL);

        // Search for requested product
        await this.searchProduct(productName);

        // Search only inside product cards
        const productNameElement = this.productCards.getByText(
            productName,
            { exact: true }
        );

        await expect(productNameElement).toBeVisible();

        // Find the product card
        const productCard = productNameElement.locator(
            'xpath=ancestor::a[contains(@class, "card")]'
        );

        await expect(productCard).toBeVisible();

        // Fetch dynamic product URL
        const productHref = await productCard.getAttribute('href');

        expect(productHref).toBeTruthy();

        const productUrl = new URL(
            productHref,
            this.page.url()
        ).href;

        console.log('----------------------------------');
        console.log('Requested product:', productName);
        console.log('Dynamic product URL:', productUrl);

        // Navigate to product detail page
        await this.page.goto(productUrl);

        // Verify correct product heading
        const productHeading = this.page.getByRole('heading', {
            name: productName,
            exact: true
        });

        await expect(productHeading).toBeVisible();

        // Add product to cart
        await expect(this.addToCartButton).toBeVisible();
        await expect(this.addToCartButton).toBeEnabled();

        await this.addToCartButton.click();

        // Verify success notification
        await expect(this.page.getByRole('alert'))
            .toContainText('Product added to shopping cart.');

        console.log('Successfully added:', productName);
        console.log('----------------------------------');
    }

    // ==========================================
    // GENERIC: ADD NEXT AVAILABLE PRODUCT
    // ==========================================

    async addAvailableProductToCart(
        preferredProductName,
        excludedProductNames = []
    ) {

        // Step 1: Open Toolshop homepage
        await this.page.goto(process.env.TOOLSHOP_BASE_URL);

        // Step 2: Wait for product cards
        await expect(this.productCards.first()).toBeVisible();

        // Step 3: Collect product details
        const productCount = await this.productCards.count();

        const products = [];

        // Store already selected product names
        const excludedNames = new Set(excludedProductNames);

        for (let i = 0; i < productCount; i++) {

            const card = this.productCards.nth(i);

            const name = (
                await card.locator('[data-test="product-name"]').innerText()
            ).trim();

            const price = (
                await card.locator('[data-test="product-price"]').innerText()
            ).trim();

            const href = await card.getAttribute('href');

            // Skip products that are already selected
            if (excludedNames.has(name)) {
                console.log('Skipping already selected product:', name);
                continue;
            }

            if (href) {
                products.push({
                    name,
                    price,
                    href
                });
            }
        }

        // Step 4: Prioritize requested product
        products.sort((a, b) => {
            if (a.name === preferredProductName) return -1;
            if (b.name === preferredProductName) return 1;
            return 0;
        });

        // Step 5: Check products one by one
        for (const product of products) {

            const productUrl = new URL(
                product.href,
                this.page.url()
            ).href;

            console.log('----------------------------------');
            console.log('Checking product:', product.name);

            await this.page.goto(productUrl);

            await expect(this.addToCartButton).toBeVisible();

            const isAvailable =
                await this.addToCartButton.isEnabled();

            // Skip unavailable product
            if (!isAvailable) {
                console.log('Product unavailable:', product.name);
                continue;
            }

            // Step 6: Add available product
            await this.addToCartButton.click();

            await expect(this.page.getByRole('alert'))
                .toContainText('Product added to shopping cart.');

            console.log('Selected product:', product.name);
            console.log('Selected price:', product.price);
            console.log('----------------------------------');

            // Return actual selected product details
            return {
                name: product.name,
                price: product.price
            };
        }

        // Step 7: Fail if no new product is available
        throw new Error(
            'No new available products found on the homepage.'
        );
    }

    // ==========================================
    // A5: ADD PRODUCT USING URL
    // ==========================================

    async addProductToCart(productUrl) {
        await this.page.goto(productUrl);

        await expect(this.addToCartButton).toBeVisible();
        await expect(this.addToCartButton).toBeEnabled();

        await this.addToCartButton.click();

        await expect(this.page.getByRole('alert'))
            .toContainText('Product added to shopping cart.');
    }

    // ==========================================
    // A5: OPEN CART
    // ==========================================

    async openCart() {
        await this.cartIcon.click();

        // Verify that the cart page has loaded and the product is visible
        await expect(this.cartProductTitles.first()).toBeVisible();
    }

    // ==========================================
    // A5: GET CART PRODUCT NAMES
    // ==========================================

    async getCartProductNames() {
        return await this.cartProductTitles.allTextContents();
    }

    // ==========================================
    // A5: UPDATE PRODUCT QUANTITY
    // ==========================================

    async updateProductQuantity(productName, quantity) {
        const productRow = this.getCartProductRow(productName);

        await expect(productRow).toHaveCount(1);

        const quantityField = productRow.locator(
            '[data-test="product-quantity"]'
        );

        await quantityField.fill(String(quantity));
        await quantityField.press('Tab');
    }

    // ==========================================
    // A5: GET INDIVIDUAL PRODUCT TOTAL
    // ==========================================

    async getItemTotal(productName) {
        const productRow = this.getCartProductRow(productName);

        await expect(productRow).toHaveCount(1);

        return await productRow
            .locator('[data-test="line-price"]')
            .innerText();
    }

    // ==========================================
    // A5: GET CART GRAND TOTAL
    // ==========================================

    async getCartGrandTotal() {
        return await this.cartTotal.innerText();
    }

    // ==========================================
    // A5: REMOVE PRODUCT FROM CART
    // ==========================================

    async removeProduct(productName) {
        const productRow = this.getCartProductRow(productName);

        await expect(productRow).toHaveCount(1);

        await productRow
            .locator('a.btn.btn-danger')
            .click();
    }
}
