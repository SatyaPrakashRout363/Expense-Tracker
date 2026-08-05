const bcrypt = require('bcryptjs');
const { db, seedDefaultCategories } = require('../db/init');
const Category = require('../models/Category');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const { currentMonth } = require('../utils/dates');

const DEMO_EMAIL = process.env.SEED_EMAIL || 'demo@expensetracker.local';
const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Demo@1234';

function getOrCreateUser(email, password) {
  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (existing) return existing;
  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
    .run(email, passwordHash);
  seedDefaultCategories(info.lastInsertRowid);
  return db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
}

function daysAgoISO(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

const user = getOrCreateUser(DEMO_EMAIL, DEMO_PASSWORD);
const categories = Category.listForUser(user.id);
const byName = (name) => categories.find((c) => c.name === name);

const sampleExpenses = [
  { category: 'Food', amount: 42.5, description: 'Groceries', paymentMethod: 'Card', daysAgo: 1 },
  { category: 'Food', amount: 15.0, description: 'Lunch', paymentMethod: 'Cash', daysAgo: 3 },
  { category: 'Transport', amount: 30.0, description: 'Gas', paymentMethod: 'Card', daysAgo: 4 },
  { category: 'Entertainment', amount: 60.0, description: 'Movie night', paymentMethod: 'Card', daysAgo: 6 },
  { category: 'Utilities', amount: 85.0, description: 'Electricity bill', paymentMethod: 'Bank Transfer', daysAgo: 10 },
  { category: 'Shopping', amount: 120.0, description: 'New shoes', paymentMethod: 'Card', daysAgo: 12 },
];

for (const e of sampleExpenses) {
  const cat = byName(e.category);
  Expense.create(user.id, {
    categoryId: cat ? cat.id : null,
    amount: e.amount,
    description: e.description,
    paymentMethod: e.paymentMethod,
    date: daysAgoISO(e.daysAgo),
  });
}

Income.create(user.id, { source: 'Salary', amount: 2500, date: daysAgoISO(15), notes: '' });
Income.create(user.id, { source: 'Freelance', amount: 300, date: daysAgoISO(5), notes: '' });

const budgetAmounts = { Food: 300, Transport: 150, Entertainment: 100, Utilities: 150, Shopping: 200 };
const month = currentMonth();
for (const [name, amount] of Object.entries(budgetAmounts)) {
  const cat = byName(name);
  if (cat) Budget.upsert(user.id, cat.id, month, amount);
}

console.log(`Seeded demo data for ${DEMO_EMAIL} (password: ${DEMO_PASSWORD})`);
console.log(`${sampleExpenses.length} expenses, 2 income entries, ${Object.keys(budgetAmounts).length} budgets`);
