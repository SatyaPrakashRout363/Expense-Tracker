const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60 * 60 }); // 1 hour

function key(base, symbols) {
  const s = Array.isArray(symbols) ? symbols.slice().sort().join(',') : String(symbols || '');
  return `${String(base).toUpperCase()}::${s}`;
}

let fetchRatesFromProvider = async (base, symbols) => {
  const apiKey = process.env.FX_API_KEY;
  const url = process.env.FX_API_URL; // e.g. https://openexchangerates.org/api/latest.json

  if (!url) {
    throw new Error('FX_API_URL is not configured');
  }

  const u = new URL(url);
  u.searchParams.set('base', base);
  if (symbols && symbols.length) u.searchParams.set('symbols', symbols.join(','));
  if (apiKey) u.searchParams.set('app_id', apiKey);

  const res = await fetch(u.toString());
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`FX provider error: ${res.status} ${text}`);
  }

  const json = await res.json();
  // expected: { rates: { EUR: 0.9, INR: 83.2, ... } }
  if (!json || typeof json !== 'object' || !json.rates) {
    throw new Error('Invalid FX provider response');
  }

  const rates = {};
  for (const [ccy, rate] of Object.entries(json.rates)) {
    if (typeof rate === 'number') rates[ccy.toUpperCase()] = rate;
  }
  return rates;
};

async function getRates(base, symbols) {
  const b = String(base).toUpperCase();
  const sym = (symbols || []).map((s) => String(s).toUpperCase());

  const cacheKey = key(b, sym);
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const rates = await fetchRatesFromProvider(b, sym);
  cache.set(cacheKey, rates);
  return rates;
}

async function getRate(base, symbol) {
  const b = String(base).toUpperCase();
  const s = String(symbol).toUpperCase();
  if (b === s) return 1;

  const rates = await getRates(b, [s]);
  const rate = rates[s];
  if (typeof rate !== 'number') {
    throw new Error(`Rate not found for ${b}->${s}`);
  }
  return rate;
}

module.exports = {
  getRate,
  // exposed for tests
  __cache: cache,
  get __fetchRatesFromProvider() {
    return fetchRatesFromProvider;
  },
  set __fetchRatesFromProvider(fn) {
    fetchRatesFromProvider = fn;
  },
};
