const { expect } = require('@playwright/test');
const { When, Then } = require('../support/fixtures');
const { SettingsPage } = require('../support/pages/SettingsPage');

When('I toggle dark mode', async ({ authedPage }) => {
  const settings = new SettingsPage(authedPage);
  await settings.toggleDarkMode();
});

When('I reload the page', async ({ authedPage }) => {
  await authedPage.reload();
});

Then('the account email shown should match my login email', async ({ authedPage, authedUser }) => {
  const settings = new SettingsPage(authedPage);
  await expect(settings.accountEmail).toHaveText(authedUser.email);
});

Then('the app should be in dark mode', async ({ authedPage }) => {
  const settings = new SettingsPage(authedPage);
  await expect(authedPage.locator('html')).toHaveClass(/dark/);
  expect(await settings.isDarkModeEnabled()).toBe(true);
});

Then('the app should be in light mode', async ({ authedPage }) => {
  const settings = new SettingsPage(authedPage);
  expect(await settings.isDarkModeEnabled()).toBe(false);
});

Then('the theme preference should be saved as {string}', async ({ authedPage }, theme) => {
  const stored = await authedPage.evaluate(() => window.localStorage.getItem('theme'));
  expect(stored).toBe(theme);
});
