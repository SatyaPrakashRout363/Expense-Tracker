const LINKS = {
  dashboard: { label: 'Dashboard', path: '/' },
  expenses: { label: 'Expenses', path: '/expenses' },
  income: { label: 'Income', path: '/income' },
  budgets: { label: 'Budgets', path: '/budgets' },
  categories: { label: 'Categories', path: '/categories' },
  reports: { label: 'Reports', path: '/reports' },
  settings: { label: 'Settings', path: '/settings' },
};

class SidebarNav {
  constructor(page) {
    this.page = page;
  }

  linkFor(key) {
    const entry = LINKS[key.toLowerCase()];
    if (!entry) throw new Error(`Unknown sidebar link "${key}"`);
    return this.page.getByRole('link', { name: new RegExp(entry.label, 'i') });
  }

  async goTo(key) {
    await this.linkFor(key).click();
  }

  isActive(key) {
    return this.linkFor(key).evaluate((el) => el.classList.contains('bg-indigo-600'));
  }

  get logoutButton() {
    return this.page.getByRole('button', { name: /log out/i });
  }

  get accountEmail() {
    return this.page.locator('span.text-gray-500', { hasText: '@' }).first();
  }

  get darkModeToggle() {
    return this.page.getByRole('button', { name: /toggle dark mode/i });
  }
}

module.exports = { SidebarNav, LINKS };
