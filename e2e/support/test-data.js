const DEFAULT_PASSWORD = 'Automation@123';

function uniqueId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function uniqueEmail(prefix = 'bdd') {
  return `${prefix}_${uniqueId()}@test.local`;
}

function newUserCredentials(prefix = 'bdd') {
  return { email: uniqueEmail(prefix), password: DEFAULT_PASSWORD };
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoISO(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

module.exports = {
  DEFAULT_PASSWORD,
  uniqueId,
  uniqueEmail,
  newUserCredentials,
  todayISO,
  daysAgoISO,
  currentMonth,
};
