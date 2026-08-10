const test = require('node:test');
const assert = require('node:assert/strict');

const fx = require('../services/fxRateService');

test('getRate returns 1 when base and symbol are same', async () => {
  const rate = await fx.getRate('USD', 'USD');
  assert.equal(rate, 1);
});

test('getRate caches rates for 1 hour TTL (cache hit avoids re-fetch)', async () => {
  fx.__cache.flushAll();

  let calls = 0;
  const original = fx.__fetchRatesFromProvider;
  fx.__fetchRatesFromProvider = async () => {
    calls++;
    return { EUR: 0.9 };
  };

  const r1 = await fx.getRate('USD', 'EUR');
  const r2 = await fx.getRate('USD', 'EUR');

  assert.equal(r1, 0.9);
  assert.equal(r2, 0.9);
  assert.equal(calls, 1);

  fx.__fetchRatesFromProvider = original;
});
