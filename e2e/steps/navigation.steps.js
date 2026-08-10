const { expect } = require('@playwright/test');
const { Given, When, Then } = require('../support/fixtures');
const { SidebarNav } = require('../support/pages/SidebarNav');

When('I click the {string} sidebar link', async ({ authedPage }, link) => {
  const sidebar = new SidebarNav(authedPage);
  await sidebar.goTo(link);
});

Then('the {string} sidebar link should be highlighted as active', async ({ authedPage }, link) => {
  const sidebar = new SidebarNav(authedPage);
  await expect(sidebar.linkFor(link)).toHaveClass(/bg-indigo-600/);
});

Then('the {string} sidebar link should not be highlighted as active', async ({ authedPage }, link) => {
  const sidebar = new SidebarNav(authedPage);
  await expect(sidebar.linkFor(link)).not.toHaveClass(/bg-indigo-600/);
});

When('I go back in the browser', async ({ authedPage }) => {
  await authedPage.goBack();
});

Then('I should not be redirected to the login page', async ({ authedPage }) => {
  await expect(authedPage).not.toHaveURL(/\/login$/);
});
