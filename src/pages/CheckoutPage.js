import { expect } from '@playwright/test';

export class CheckoutPage {
    constructor(page) {
        this.page = page;

        // Checkout buttons
        this.proceedToCheckoutButton = page.getByRole('button', {
            name: 'Proceed to checkout',
            exact: true
        });

        // Billing address fields
        this.postalCodeInput = page.getByLabel('Postal code');
        this.houseNumberInput = page.getByLabel('House number');
        this.streetInput = page.getByLabel('Street');
        this.cityInput = page.getByLabel('City');
        this.stateInput = page.getByLabel('State');

        // Payment elements
        this.paymentMethodDropdown = page.getByRole('combobox');
        this.checkPaymentButton = page.getByRole('button', {
            name: 'Check payment',
            exact: true
        });

        this.paymentSuccessMessage = page.getByText(
            'Payment was successful',
            { exact: true }
        );

        this.confirmButton = page.getByRole('button', {
            name: 'Confirm',
            exact: true
        });

        // Order confirmation
        this.orderConfirmationMessage = page.getByText(
            /Thanks for your order! Your invoice number is/
        );
    }

    // A6: Proceed from cart or sign-in step
    async proceedToCheckout() {
        await expect(this.proceedToCheckoutButton).toBeVisible();
        await this.proceedToCheckoutButton.click();
    }

    // A6: Enter billing address
    async enterBillingAddress(address) {
        await this.postalCodeInput.fill(address.postalCode);
        await this.houseNumberInput.fill(address.houseNumber);

        // Verify automatically populated address fields
        await expect(this.streetInput).toHaveValue(/.+/);
        await expect(this.cityInput).toHaveValue(/.+/);
        await expect(this.stateInput).toHaveValue(/.+/);
    }

    // A6: Verify billing address
    async verifyBillingAddress() {
        await expect(this.streetInput).toHaveValue(/.+/);
        await expect(this.cityInput).toHaveValue(/.+/);
        await expect(this.stateInput).toHaveValue(/.+/);
    }

    // A6: Continue after billing address
    async continueAfterBilling() {
        await this.proceedToCheckout();
    }

    // A6: Select payment method
    async selectPaymentMethod(paymentMethod) {
        await this.paymentMethodDropdown.selectOption({
            label: paymentMethod
        });
    }

    // A6: Check payment
    async checkPayment() {
        await this.checkPaymentButton.click();

        await expect(this.paymentSuccessMessage).toBeVisible();
    }

    // A6: Confirm order
    async confirmOrder() {
        await this.confirmButton.click();

        await expect(this.orderConfirmationMessage).toBeVisible();
    }

    // A6: Get invoice number
    async getInvoiceNumber() {
        const confirmationText =
            await this.orderConfirmationMessage.innerText();

        const invoiceMatch = confirmationText.match(
            /invoice number is\s+([A-Z0-9-]+)/i
        );

        expect(invoiceMatch).not.toBeNull();

        return invoiceMatch[1];
    }
}
