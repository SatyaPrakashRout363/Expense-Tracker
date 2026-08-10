const express = require('express');
const User = require('../models/User');

const router = express.Router();

function validateBaseCurrency(body) {
  const c = body?.baseCurrency;
  if (!c || typeof c !== 'string') return 'baseCurrency is required';
  if (!/^[A-Z]{3}$/.test(c.toUpperCase())) return 'baseCurrency must be a 3-letter currency code';
  return null;
}

router.get('/', (req, res) => {
  const user = User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ baseCurrency: user.base_currency || 'USD' });
});

router.put('/', (req, res) => {
  const error = validateBaseCurrency(req.body);
  if (error) return res.status(400).json({ error });

  const updated = User.updateBaseCurrency(req.userId, req.body.baseCurrency.toUpperCase());
  res.json({ baseCurrency: updated.base_currency });
});

module.exports = router;
