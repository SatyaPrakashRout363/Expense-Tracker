class DashboardPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.insightsPanel = page.getByText('Smart Spending Insights');
    this.recentTransactionsHeading = page.getByText('Recent transactions');
  }

  async goto() {
    await this.page.goto('/');
    await this.heading.waitFor();
  }

  cardValue(title) {
    return this.page
      .locator('div.rounded-xl', { hasText: title })
      .filter({ has: this.page.locator('.text-2xl') })
      .first()
      .locator('.text-2xl');
  }

  get spentThisMonth() {
    return this.cardValue('Spent this month');
  }

  get incomeThisMonth() {
    return this.cardValue('Income this month');
  }

  get netBalance() {
    return this.cardValue('Net balance');
  }

  get topCategory() {
    return this.cardValue('Top category');
  }

  get anomalyCount() {
    return this.page
      .locator('div', { hasText: 'Anomalies' })
      .filter({ has: this.page.locator('.text-lg') })
      .last()
      .locator('.text-lg');
  }

  get forecastValue() {
    return this.page
      .locator('div', { hasText: 'Forecast this month' })
      .filter({ has: this.page.locator('.text-lg') })
      .last()
      .locator('.text-lg');
  }

  recentTransactionRows() {
    return this.page.locator('table tbody tr');
  }
}

module.exports = { DashboardPage };
