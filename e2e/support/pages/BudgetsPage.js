class BudgetsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Budgets' });
    this.monthInput = page.locator('input[type="month"]');
  }

  async goto() {
    await this.page.goto('/budgets');
    await this.heading.waitFor();
  }

  async setMonth(month) {
    await this.monthInput.fill(month);
  }

  card(categoryName) {
    return this.page.locator('div.rounded-xl', { hasText: categoryName });
  }

  amountInput(categoryName) {
    return this.card(categoryName).locator('input[type="number"]');
  }

  async setBudget(categoryName, amount) {
    await this.amountInput(categoryName).fill(String(amount));
    await this.card(categoryName).getByRole('button', { name: 'Save' }).click();
  }

  noBudgetMessage(categoryName) {
    return this.card(categoryName).getByText('No budget set for this month');
  }

  overBudgetWarning(categoryName) {
    return this.card(categoryName).getByText('Over budget');
  }
}

module.exports = { BudgetsPage };
