class SettingsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Settings' });
    this.darkModeToggle = page.getByRole('button').filter({ has: page.locator('span.absolute') });
    this.accountEmail = page.locator('div.font-medium').first();
  }

  async goto() {
    await this.page.goto('/settings');
    await this.heading.waitFor();
  }

  async toggleDarkMode() {
    await this.darkModeToggle.click();
  }

  isDarkModeEnabled() {
    return this.page.locator('html').evaluate((el) => el.classList.contains('dark'));
  }
}

module.exports = { SettingsPage };
