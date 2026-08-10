const { expect } = require('@playwright/test');
const { Given, When, Then } = require('../support/fixtures');
const { IncomePage } = require('../support/pages/IncomePage');
const { createIncome } = require('../support/api-client');
const { todayISO } = require('../support/test-data');

Given('I have an existing income entry {string} with amount {string}', async ({ request, authedUser }, source, amount) => {
  await createIncome(request, authedUser.token, {
    source,
    amount: parseFloat(amount),
    date: todayISO(),
  });
});

When('I add an income entry with source {string}, amount {string}, and no notes', async (
  { authedPage },
  source,
  amount
) => {
  const income = new IncomePage(authedPage);
  await income.goto();
  await income.openAddForm();
  await income.fillForm({ source, amount, date: todayISO() });
  await income.submitForm();
});

When('I edit the {string} income entry to have amount {string}', async ({ authedPage }, source, amount) => {
  const income = new IncomePage(authedPage);
  await income.goto();
  await income.editRow(source);
  await income.fillForm({ amount });
  await income.submitForm();
});

When('I delete the {string} income entry and confirm', async ({ authedPage }, source) => {
  const income = new IncomePage(authedPage);
  await income.goto();
  await income.deleteRow(source, { accept: true });
});

When('I open the add income form', async ({ authedPage, world }) => {
  world.income = new IncomePage(authedPage);
  await world.income.goto();
  await world.income.openAddForm();
});

When("I fill the income form with amount {string} and today's date but leave the source blank", async (
  { world },
  amount
) => {
  await world.income.fillForm({ amount, date: todayISO() });
});

When('I submit the income form', async ({ world }) => {
  await world.income.submitForm();
});

Then('the income table should contain a row for {string}', async ({ authedPage }, text) => {
  const income = new IncomePage(authedPage);
  await expect(income.row(text)).toBeVisible();
});

Then('the income table should not contain a row for {string}', async ({ authedPage }, text) => {
  const income = new IncomePage(authedPage);
  await expect(income.row(text)).toHaveCount(0);
});

Then('the income form should not be submitted due to a missing source', async ({ world }) => {
  const invalid = await world.income.sourceInput.evaluate((el) => !el.checkValidity());
  expect(invalid).toBe(true);
});
