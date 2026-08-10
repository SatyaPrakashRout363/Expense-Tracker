const { expect } = require('@playwright/test');
const { When, Then } = require('../support/fixtures');
const { BudgetsPage } = require('../support/pages/BudgetsPage');

When('I set the {string} budget to {string}', async ({ authedPage }, categoryName, amount) => {
  const budgets = new BudgetsPage(authedPage);
  await budgets.setBudget(categoryName, amount);
  // Wait for the card to reflect the saved amount before moving on, so a
  // second "set budget" step in the same scenario can't race the reload
  // that follows this save.
  await expect(budgets.card(categoryName)).toContainText(`$${parseFloat(amount).toFixed(2)} budget`);
});

When('I switch the budget month to a different month', async ({ authedPage }) => {
  const budgets = new BudgetsPage(authedPage);
  const now = new Date();
  now.setUTCMonth(now.getUTCMonth() - 1);
  const previousMonth = now.toISOString().slice(0, 7);
  await budgets.setMonth(previousMonth);
});

When('I try to save the {string} budget without entering an amount', async ({ authedPage }, categoryName) => {
  const budgets = new BudgetsPage(authedPage);
  await budgets.card(categoryName).getByRole('button', { name: 'Save' }).click();
});

Then('the {string} budget card should show {string}', async ({ authedPage }, categoryName, text) => {
  const budgets = new BudgetsPage(authedPage);
  await expect(budgets.card(categoryName)).toContainText(text);
});
