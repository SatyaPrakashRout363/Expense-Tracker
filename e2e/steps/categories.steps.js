const { expect } = require('@playwright/test');
const { When, Then } = require('../support/fixtures');
const { CategoriesPage } = require('../support/pages/CategoriesPage');
const { ExpensesPage } = require('../support/pages/ExpensesPage');

When('I add a category named {string} with icon {string}', async ({ authedPage }, name, icon) => {
  const categories = new CategoriesPage(authedPage);
  await categories.openAddForm();
  await categories.fillForm({ name, icon });
  await categories.submitForm();
});

When('I edit the {string} category to be named {string}', async ({ authedPage }, currentName, newName) => {
  const categories = new CategoriesPage(authedPage);
  await categories.editCategory(currentName);
  await categories.fillForm({ name: newName });
  await categories.submitForm();
});

When('I delete the {string} category and confirm', async ({ authedPage }, name) => {
  const categories = new CategoriesPage(authedPage);
  await categories.goto();
  await categories.deleteCategory(name, { accept: true });
});

Then('the {string} expense row should show {string}', async ({ authedPage }, description, text) => {
  const expenses = new ExpensesPage(authedPage);
  await expect(expenses.row(description)).toContainText(text);
});
