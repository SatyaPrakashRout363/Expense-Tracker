const { test: base, createBdd } = require('playwright-bdd');
const { registerUser } = require('./api-client');
const { newUserCredentials } = require('./test-data');

const test = base.extend({
  // Fresh, unique credentials for every scenario.
  credentials: async ({}, use) => {
    await use(newUserCredentials());
  },

  // Registers the user via the API (fast, UI-independent) and returns
  // { email, password, token, user }. Used by every feature except auth.feature,
  // which drives real UI registration/login/logout.
  authedUser: async ({ request, credentials }, use) => {
    const { token, user } = await registerUser(request, credentials);
    await use({ ...credentials, token, user });
  },

  // A page pre-authenticated by seeding localStorage before the first navigation.
  authedPage: async ({ page, authedUser }, use) => {
    await page.addInitScript((session) => {
      window.localStorage.setItem('token', session.token);
      window.localStorage.setItem('user', JSON.stringify(session.user));
    }, { token: authedUser.token, user: authedUser.user });
    await use(page);
  },

  // Free-form bag for passing state between Given/When/Then steps within one scenario.
  world: async ({}, use) => {
    await use({});
  },
});

const { Given, When, Then } = createBdd(test);

module.exports = { test, Given, When, Then };
