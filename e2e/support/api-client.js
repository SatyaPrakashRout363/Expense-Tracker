const API_URL = process.env.API_URL || 'http://localhost:5000';

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

async function registerUser(request, { email, password }) {
  const res = await request.post(`${API_URL}/api/auth/register`, {
    data: { email, password },
  });
  if (!res.ok()) {
    throw new Error(`registerUser failed: ${res.status()} ${await res.text()}`);
  }
  return res.json(); // { token, user }
}

async function loginUser(request, { email, password }) {
  const res = await request.post(`${API_URL}/api/auth/login`, {
    data: { email, password },
  });
  if (!res.ok()) {
    throw new Error(`loginUser failed: ${res.status()} ${await res.text()}`);
  }
  return res.json(); // { token, user }
}

async function listCategories(request, token) {
  const res = await request.get(`${API_URL}/api/categories`, { headers: authHeaders(token) });
  if (!res.ok()) throw new Error(`listCategories failed: ${res.status()}`);
  return res.json();
}

async function createCategory(request, token, payload) {
  const res = await request.post(`${API_URL}/api/categories`, {
    headers: authHeaders(token),
    data: payload,
  });
  if (!res.ok()) throw new Error(`createCategory failed: ${res.status()} ${await res.text()}`);
  return res.json();
}

async function createExpense(request, token, payload) {
  const res = await request.post(`${API_URL}/api/expenses`, {
    headers: authHeaders(token),
    data: payload,
  });
  if (!res.ok()) throw new Error(`createExpense failed: ${res.status()} ${await res.text()}`);
  return res.json();
}

async function createIncome(request, token, payload) {
  const res = await request.post(`${API_URL}/api/income`, {
    headers: authHeaders(token),
    data: payload,
  });
  if (!res.ok()) throw new Error(`createIncome failed: ${res.status()} ${await res.text()}`);
  return res.json();
}

async function setBudget(request, token, payload) {
  const res = await request.put(`${API_URL}/api/budgets`, {
    headers: authHeaders(token),
    data: payload,
  });
  if (!res.ok()) throw new Error(`setBudget failed: ${res.status()} ${await res.text()}`);
  return res.json();
}

async function findCategoryByName(request, token, name) {
  const categories = await listCategories(request, token);
  return categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
}

module.exports = {
  API_URL,
  registerUser,
  loginUser,
  listCategories,
  createCategory,
  createExpense,
  createIncome,
  setBudget,
  findCategoryByName,
};
