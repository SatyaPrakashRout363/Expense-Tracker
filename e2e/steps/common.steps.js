const { expect } = require('@playwright/test');
const { Given, When, Then } = require('../support/fixtures');
const { LoginPage } = require('../support/pages/LoginPage');
const { RegisterPage } = require('../support/pages/RegisterPage');
const { SidebarNav } = require('../support/pages/SidebarNav');
const { DashboardPage } = require('../support/pages/DashboardPage');
const { ExpensesPage } = require('../support/pages/ExpensesPage');
const { CategoriesPage } = require('../support/pages/CategoriesPage');
const { BudgetsPage } = require('../support/pages/BudgetsPage');
const { IncomePage } = require('../support/pages/IncomePage');
const { ReportsPage } = require('../support/pages/ReportsPage');
const { SettingsPage } = require('../support/pages/SettingsPage');

const PAGES = {
  Dashboard: DashboardPage,
  Expenses: ExpensesPage,
  Categories: CategoriesPage,
  Budgets: BudgetsPage,
  Income: IncomePage,
  Reports: ReportsPage,
  Settings: SettingsPage,
};

function pageObjectFor(name, page) {
  const Ctor = PAGES[name];
  if (!Ctor) throw new Error(`No page object registered for "${name}"`);
  return new Ctor(page);
}

// --- generic authenticated navigation -------------------------------------------------

Given('I am logged in as a new user', async ({ authedPage }) => {
  await authedPage.goto('/');
  await authedPage.waitForSelector('text=Dashboard');
});

Given('I am on the {string} page', async ({ authedPage }, name) => {
  const po = pageObjectFor(name, authedPage);
  await po.goto();
});

When('I navigate to the {string} page', async ({ authedPage }, name) => {
  const po = pageObjectFor(name, authedPage);
  await po.goto();
});

// --- generic assertions ----------------------------------------------------------------

Then('I should see the text {string}', async ({ authedPage }, text) => {
  await expect(authedPage.getByText(text, { exact: false }).first()).toBeVisible();
});

Then('I should not see the text {string}', async ({ authedPage }, text) => {
  await expect(authedPage.getByText(text, { exact: false })).toHaveCount(0);
});

Then('the page heading should be {string}', async ({ authedPage }, heading) => {
  await expect(authedPage.getByRole('heading', { name: heading })).toBeVisible();
});

Then('the URL should end with {string}', async ({ page }, path) => {
  await expect(page).toHaveURL(new RegExp(`${path.replace(/\//g, '\\/')}$`));
});

module.exports = { pageObjectFor, LoginPage, RegisterPage, SidebarNav };
