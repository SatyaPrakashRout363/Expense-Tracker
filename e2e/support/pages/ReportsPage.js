class ReportsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Reports' });
    this.monthInput = page.locator('input[type="month"]');
    this.trendRangeSelect = page.locator('select').first();
    this.severitySelect = page.locator('select').nth(1);
    this.anomalyEmptyState = page.getByText('No anomalies found for selected filter.');
    this.anomalyCards = page.locator('.space-y-2 > div.rounded-lg');
  }

  async goto() {
    await this.page.goto('/reports');
    await this.heading.waitFor();
  }

  async setMonth(month) {
    await this.monthInput.fill(month);
  }

  async setTrendRange(label) {
    await this.trendRangeSelect.selectOption({ label });
  }

  async setSeverity(label) {
    await this.severitySelect.selectOption({ label });
  }

  statValue(label) {
    return this.page.locator('div', { hasText: label }).filter({ has: this.page.locator('.font-semibold') }).last().locator('.font-semibold');
  }

  get spent() {
    return this.statValue('Spent');
  }

  get income() {
    return this.statValue('Income');
  }

  get net() {
    return this.statValue('Net');
  }

  get topCategory() {
    return this.statValue('Top category');
  }
}

module.exports = { ReportsPage };
