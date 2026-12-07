export class ToolshopLoginPage {

    constructor(page) {
        this.page = page;

        this.email = page.getByPlaceholder('Your email');
        this.password = page.getByPlaceholder('Your password');
        this.loginButton = page.getByRole('button', { name: 'Login' });
    }

}