const { fieldByLabel } = require('./formHelpers');

class CategoriesPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Categories' });
    this.addButton = page.getByRole('button', { name: '+ Add Category' });

    this.modal = page.locator('.fixed.inset-0');
    this.nameInput = fieldByLabel(this.modal, 'Name');
    this.iconInput = fieldByLabel(this.modal, 'Icon \\(emoji\\)');
    this.saveButton = this.modal.getByRole('button', { name: 'Save' });
    this.cancelButton = this.modal.getByRole('button', { name: 'Cancel' });
  }

  async goto() {
    await this.page.goto('/categories');
    await this.heading.waitFor();
  }

  card(name) {
    return this.page.locator('div.rounded-xl', { hasText: name }).filter({ has: this.page.getByText('Edit') });
  }

  async openAddForm() {
    await this.addButton.click();
    await this.modal.waitFor();
  }

  async fillForm({ name, icon } = {}) {
    if (name !== undefined) await this.nameInput.fill(name);
    if (icon !== undefined) {
      await this.iconInput.fill('');
      await this.iconInput.fill(icon);
    }
  }

  async pickColor(index) {
    await this.modal.locator('button[style*="background-color"]').nth(index).click();
  }

  async submitForm() {
    await this.saveButton.click();
  }

  async editCategory(name) {
    await this.card(name).getByRole('button', { name: 'Edit' }).click();
    await this.modal.waitFor();
  }

  async deleteCategory(name, { accept = true } = {}) {
    this.page.once('dialog', (dialog) => (accept ? dialog.accept() : dialog.dismiss()));
    await this.card(name).getByRole('button', { name: 'Delete' }).click();
  }
}

module.exports = { CategoriesPage };
