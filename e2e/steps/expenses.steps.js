const { expect } = require('@playwright/test');
const { Given, When, Then } = require('../support/fixtures');
const { ExpensesPage } = require('../support/pages/ExpensesPage');
const { createExpense, findCategoryByName } = require('../support/api-client');
const { todayISO, daysAgoISO } = require('../support/test-data');

Given('I have an existing expense described {string} with amount {string}', async (
  { request, authedUser },
  description,
  amount
) => {
  await createExpense(request, authedUser.token, {
    amount: parseFloat(amount),
    date: todayISO(),
    description,
  });
});

Given('I have an existing expense described {string} with amount {string} in the {string} category', async (
  { request, authedUser },
  description,
  amount,
  categoryName
) => {
  const category = await findCategoryByName(request, authedUser.token, categoryName);
  await createExpense(request, authedUser.token, {
    amount: parseFloat(amount),
    date: todayISO(),
    description,
    categoryId: category?.id,
  });
});

Given('I have an existing expense described {string} dated 10 days ago', async ({ request, authedUser }, description) => {
  await createExpense(request, authedUser.token, {
    amount: 9.99,
    date: daysAgoISO(10),
    description,
  });
});

Given('I have an existing expense described {string} dated today', async ({ request, authedUser }, description) => {
  await createExpense(request, authedUser.token, {
    amount: 9.99,
    date: todayISO(),
    description,
  });
});

When('I add an expense with description {string}, amount {string}, and category {string}', async (
  { authedPage },
  description,
  amount,
  category
) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.openAddForm();
  await expenses.fillForm({ description, amount, category });
  await expenses.submitForm();
});

When('I add a recurring expense with description {string}, amount {string}, and the {string} interval', async (
  { authedPage },
  description,
  amount,
  interval
) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.openAddForm();
  await expenses.fillForm({ description, amount, recurring: interval });
  await expenses.submitForm();
});

When('I open the add expense form', async ({ authedPage, world }) => {
  world.expenses = new ExpensesPage(authedPage);
  await world.expenses.goto();
  await world.expenses.openAddForm();
});

When('I fill the expense form with amount {string} and description {string}', async ({ world }, amount, description) => {
  await world.expenses.fillForm({ amount, description });
});

When('I fill the expense form with amount {string} and description {string} and clear the date', async (
  { world },
  amount,
  description
) => {
  await world.expenses.fillForm({ amount, description, date: '' });
});

When('I submit the expense form', async ({ world }) => {
  await world.expenses.submitForm();
});

When('I edit the {string} expense to have description {string} and amount {string}', async (
  { authedPage },
  currentDescription,
  newDescription,
  amount
) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.editRow(currentDescription);
  await expenses.fillForm({ description: newDescription, amount });
  await expenses.submitForm();
});

When('I delete the {string} expense and confirm', async ({ authedPage }, description) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.deleteRow(description, { accept: true });
  await expenses.row(description).waitFor({ state: 'detached' });
});

When('I delete the {string} expense and cancel', async ({ authedPage }, description) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.deleteRow(description, { accept: false });
});

When('I search expenses for {string}', async ({ authedPage }, text) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.searchInput.fill(text);
});

When('I filter expenses by the {string} category', async ({ authedPage }, categoryName) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.filterByCategory(categoryName);
});

When("I filter expenses from today's date", async ({ authedPage }) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.filterFromDate(todayISO());
});

When('I export the expenses as CSV', async ({ authedPage, world }) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  const downloadPromise = authedPage.waitForEvent('download');
  await expenses.exportButton.click();
  world.download = await downloadPromise;
});

Then('the expenses table should contain a row for {string}', async ({ authedPage }, text) => {
  const expenses = new ExpensesPage(authedPage);
  await expect(expenses.row(text)).toBeVisible();
});

Then('the expenses table should not contain a row for {string}', async ({ authedPage }, text) => {
  const expenses = new ExpensesPage(authedPage);
  await expect(expenses.row(text)).toHaveCount(0);
});

Then('the {string} expense row should show a recurring indicator', async ({ authedPage }, text) => {
  const expenses = new ExpensesPage(authedPage);
  await expect(expenses.row(text)).toContainText('🔁');
});

Then('the expense form should not be submitted due to an invalid amount', async ({ world }) => {
  const invalid = await world.expenses.amountInput.evaluate((el) => !el.checkValidity());
  expect(invalid).toBe(true);
});

Then('the expense form should not be submitted due to a missing date', async ({ world }) => {
  const invalid = await world.expenses.dateInput.evaluate((el) => !el.checkValidity());
  expect(invalid).toBe(true);
});

Then('I should still see the add expense form', async ({ world }) => {
  await expect(world.expenses.modal).toBeVisible();
});

Then('a CSV file should be downloaded', async ({ world }) => {
  expect(world.download).toBeTruthy();
  expect(world.download.suggestedFilename()).toMatch(/\.csv$/);
});
