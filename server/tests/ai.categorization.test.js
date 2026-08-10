'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { categorizeText } = require('../services/ai/categorization');

test('categorizeText: matches Food keywords with higher confidence', () => {
  const res = categorizeText('Dinner at restaurant and coffee');
  assert.equal(res.categoryName, 'Food');
  assert.ok(res.confidence >= 0.5);
  assert.ok(res.matchedKeywords.includes('restaurant'));
});

test('categorizeText: defaults to Other when no match', () => {
  const res = categorizeText('Some unknown merchant 123');
  assert.equal(res.categoryName, 'Other');
  assert.ok(res.confidence <= 0.3);
});
