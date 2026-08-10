const { expect } = require('@playwright/test');
const { Given, When, Then } = require('../support/fixtures');
const { LoginPage } = require('../support/pages/LoginPage');
const { RegisterPage } = require('../support/pages/RegisterPage');
const { registerUser } = require('../support/api-client');
const { newUserCredentials } = require('../support/test-data');

Given('I am on the register page', async ({ page, world }) => {
  world.registerPage = new RegisterPage(page);
  await world.registerPage.goto();
});

Given('I am on the login page', async ({ page, world }) => {
  world.loginPage = new LoginPage(page);
  await world.loginPage.goto();
});

Given('a user account already exists', async ({ request, world }) => {
  world.credentials = newUserCredentials('existing');
  await registerUser(request, world.credentials);
});

When('I register with a new, unique email and a valid password', async ({ page, world }) => {
  world.credentials = newUserCredentials('fresh');
  world.registerPage = world.registerPage || new RegisterPage(page);
  await world.registerPage.register(world.credentials.email, world.credentials.password);
});

When('I register using that same email address', async ({ page, world }) => {
  world.registerPage = world.registerPage || new RegisterPage(page);
  await world.registerPage.register(world.credentials.email, world.credentials.password);
});

When('I try to register with a password shorter than 6 characters', async ({ page, world }) => {
  world.credentials = newUserCredentials('short');
  world.registerPage = world.registerPage || new RegisterPage(page);
  await world.registerPage.register(world.credentials.email, '123');
});

When("I log in with that account's credentials", async ({ page, world }) => {
  world.loginPage = world.loginPage || new LoginPage(page);
  await world.loginPage.login(world.credentials.email, world.credentials.password);
});

When("I log in with that account's email and a wrong password", async ({ page, world }) => {
  world.loginPage = world.loginPage || new LoginPage(page);
  await world.loginPage.login(world.credentials.email, 'WrongPassword@999');
});

When('I log in with an email that has never been registered', async ({ page, world }) => {
  const creds = newUserCredentials('nobody');
  world.loginPage = world.loginPage || new LoginPage(page);
  await world.loginPage.login(creds.email, 'Whatever@123');
});

When('I log out', async ({ authedPage, world }) => {
  const { SidebarNav } = require('../support/pages/SidebarNav');
  world.sidebar = new SidebarNav(authedPage);
  await authedPage.goto('/');
  await world.sidebar.logoutButton.click();
});

When('a guest visits the {string} page directly', async ({ page }, path) => {
  await page.goto(path);
});

Then('I should land on the dashboard', async ({ page }) => {
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

Then('I should still be on the register page', async ({ page }) => {
  await expect(page).toHaveURL(/\/register$/);
});

Then('I should still be on the login page', async ({ page }) => {
  await expect(page).toHaveURL(/\/login$/);
});

Then('the registration should not be submitted', async ({ page, world }) => {
  const invalid = await world.registerPage.passwordInput.evaluate((el) => !el.checkValidity());
  expect(invalid).toBe(true);
});

Then('the browser session should have no auth token', async ({ page }) => {
  const token = await page.evaluate(() => window.localStorage.getItem('token'));
  expect(token).toBeNull();
});
