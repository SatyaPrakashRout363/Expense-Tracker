const { fieldByLabel } = require('./formHelpers');

class ExpensesPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Expenses' });
    this.addButton = page.getByRole('button', { name: '+ Add Expense' });
    this.exportButton = page.getByRole('button', { name: 'Export CSV' });
    this.searchInput = page.getByPlaceholder('Description or notes...');
    this.categoryFilter = page.locator('select').first();
    this.fromDateFilter = page.locator('input[type="date"]').first();
    this.toDateFilter = page.locator('input[type="date"]').nth(1);
    this.clearFiltersButton = page.getByRole('button', { name: 'Clear' });
    this.totalCount = page.getByText(/total expense\(s\)/);
    this.emptyState = page.getByText('No expenses found.');

    // modal (add/edit) form, scoped so it never collides with the filter bar
    this.modal = page.locator('.fixed.inset-0');
    this.amountInput = fieldByLabel(this.modal, 'Amount');
    this.dateInput = fieldByLabel(this.modal, 'Date');
    this.descriptionInput = fieldByLabel(this.modal, 'Description');
    this.categorySelect = fieldByLabel(this.modal, 'Category');
    this.paymentMethodSelect = fieldByLabel(this.modal, 'Payment Method');
    this.recurringSelect = fieldByLabel(this.modal, 'Recurring');
    this.notesInput = fieldByLabel(this.modal, 'Notes');
    this.formError = this.modal.locator('.text-red-500').first();
    this.saveButton = this.modal.getByRole('button', { name: /add expense|save changes/i });
    this.cancelButton = this.modal.getByRole('button', { name: 'Cancel' });
  }

  async goto() {
    await this.page.goto('/expenses');
    await this.heading.waitFor();
  }

  async openAddForm() {
    await this.addButton.click();
    await this.modal.waitFor();
  }

  async fillForm({ amount, date, description, category, paymentMethod, recurring, notes } = {}) {
    if (amount !== undefined) await this.amountInput.fill(String(amount));
    if (date !== undefined) await this.dateInput.fill(date);
    if (description !== undefined) await this.descriptionInput.fill(description);
    if (category !== undefined) {
      // Options are rendered as "{icon} {name}", so match by substring rather than exact label.
      const value = await this.categorySelect
        .locator('option', { hasText: category })
        .first()
        .getAttribute('value');
      await this.categorySelect.selectOption(value);
    }
    if (paymentMethod !== undefined) await this.paymentMethodSelect.selectOption(paymentMethod);
    if (recurring !== undefined) await this.recurringSelect.selectOption({ label: recurring });
    if (notes !== undefined) await this.notesInput.fill(notes);
  }

  async submitForm() {
    await this.saveButton.click();
  }

  row(descriptionOrText) {
    return this.page.locator('table tbody tr', { hasText: descriptionOrText });
  }

  async editRow(descriptionOrText) {
    await this.row(descriptionOrText).getByRole('button', { name: 'Edit' }).click();
    await this.modal.waitFor();
  }

  async deleteRow(descriptionOrText, { accept = true } = {}) {
    this.page.once('dialog', (dialog) => (accept ? dialog.accept() : dialog.dismiss()));
    await this.row(descriptionOrText).getByRole('button', { name: 'Delete' }).click();
  }

  rowCount() {
    return this.page.locator('table tbody tr').count();
  }

  async filterByCategory(name) {
    const value = await this.categoryFilter
      .locator('option', { hasText: name })
      .first()
      .getAttribute('value');
    await this.categoryFilter.selectOption(value);
  }

  async filterFromDate(date) {
    await this.fromDateFilter.fill(date);
  }
}

module.exports = { ExpensesPage };
