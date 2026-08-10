const { expect } = require('@playwright/test');
const { When, Then } = require('../support/fixtures');
const { ReportsPage } = require('../support/pages/ReportsPage');

When('I switch the reports month to a different month', async ({ authedPage }) => {
  const reports = new ReportsPage(authedPage);
  const now = new Date();
  now.setUTCMonth(now.getUTCMonth() - 1);
  const previousMonth = now.toISOString().slice(0, 7);
  await reports.setMonth(previousMonth);
});

When('I set the trend range to {string}', async ({ authedPage }, label) => {
  const reports = new ReportsPage(authedPage);
  await reports.setTrendRange(label);
});

Then('the reports {string} stat should show {string}', async ({ authedPage }, label, value) => {
  const reports = new ReportsPage(authedPage);
  await expect(reports.statValue(label)).toContainText(value);
});

Then('the severity filter should offer {string}, {string}, {string}, and {string} options', async (
  { authedPage },
  a,
  b,
  c,
  d
) => {
  const reports = new ReportsPage(authedPage);
  const options = await reports.severitySelect.locator('option').allTextContents();
  for (const label of [a, b, c, d]) {
    expect(options.some((o) => o.includes(label))).toBe(true);
  }
});
