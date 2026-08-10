class RegisterPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.getByPlaceholder('Email');
    this.passwordInput = page.getByPlaceholder(/Password \(min/i);
    this.submitButton = page.getByRole('button', { name: /register|creating account/i });
    this.errorMessage = page.locator('.text-red-500').first();
    this.loginLink = page.getByRole('link', { name: /log in/i });
  }

  async goto() {
    await this.page.goto('/register');
  }

  async register(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

module.exports = { RegisterPage };
