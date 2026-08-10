const { expect } = require('@playwright/test');
const { Given, Then } = require('../support/fixtures');
const { DashboardPage } = require('../support/pages/DashboardPage');
const { createExpense, createIncome, findCategoryByName } = require('../support/api-client');
const { todayISO } = require('../support/test-data');

Given('I have logged an expense of {string} in the {string} category this month', async (
  { request, authedUser },
  amount,
  categoryName
) => {
  const category = await findCategoryByName(request, authedUser.token, categoryName);
  await createExpense(request, authedUser.token, {
    amount: parseFloat(amount),
    date: todayISO(),
    description: `${categoryName} expense`,
    categoryId: category?.id,
  });
});

Given('I have logged income of {string} this month', async ({ request, authedUser }, amount) => {
  await createIncome(request, authedUser.token, {
    source: 'Salary',
    amount: parseFloat(amount),
    date: todayISO(),
  });
});

Then('the {string} card should show {string}', async ({ authedPage }, title, value) => {
  const dashboard = new DashboardPage(authedPage);
  await expect(dashboard.cardValue(title)).toContainText(value);
});

Then('the recent transactions table should show at least {int} rows', async ({ authedPage }, count) => {
  const dashboard = new DashboardPage(authedPage);
  const rowCount = await dashboard.recentTransactionRows().count();
  expect(rowCount).toBeGreaterThanOrEqual(count);
});
