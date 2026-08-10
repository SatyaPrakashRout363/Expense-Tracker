const { fieldByLabel } = require('./formHelpers');

class IncomePage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Income' });
    this.addButton = page.getByRole('button', { name: '+ Add Income' });
    this.emptyState = page.getByText('No income recorded yet.');
    this.totalText = page.getByText(/^Total: \$/);

    this.modal = page.locator('.fixed.inset-0');
    this.sourceInput = fieldByLabel(this.modal, 'Source');
    this.amountInput = fieldByLabel(this.modal, 'Amount');
    this.dateInput = fieldByLabel(this.modal, 'Date');
    this.notesInput = fieldByLabel(this.modal, 'Notes');
    this.saveButton = this.modal.getByRole('button', { name: 'Save' });
    this.cancelButton = this.modal.getByRole('button', { name: 'Cancel' });
  }

  async goto() {
    await this.page.goto('/income');
    await this.heading.waitFor();
  }

  async openAddForm() {
    await this.addButton.click();
    await this.modal.waitFor();
  }

  async fillForm({ source, amount, date, notes } = {}) {
    if (source !== undefined) await this.sourceInput.fill(source);
    if (amount !== undefined) await this.amountInput.fill(String(amount));
    if (date !== undefined) await this.dateInput.fill(date);
    if (notes !== undefined) await this.notesInput.fill(notes);
  }

  async submitForm() {
    await this.saveButton.click();
  }

  row(sourceOrText) {
    return this.page.locator('table tbody tr', { hasText: sourceOrText });
  }

  async editRow(sourceOrText) {
    await this.row(sourceOrText).getByRole('button', { name: 'Edit' }).click();
    await this.modal.waitFor();
  }

  async deleteRow(sourceOrText, { accept = true } = {}) {
    this.page.once('dialog', (dialog) => (accept ? dialog.accept() : dialog.dismiss()));
    await this.row(sourceOrText).getByRole('button', { name: 'Delete' }).click();
  }
}

module.exports = { IncomePage };
