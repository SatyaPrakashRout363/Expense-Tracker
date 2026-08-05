const express = require('express');
const Income = require('../models/Income');

const router = express.Router();

router.get('/', (req, res) => {
  const { startDate, endDate } = req.query;
  res.json(Income.list(req.userId, { startDate, endDate }));
});

router.post('/', (req, res) => {
  const { source, amount, date } = req.body;
  if (!source || typeof amount !== 'number' || amount <= 0 || !date) {
    return res.status(400).json({ error: 'source, a positive amount, and date are required' });
  }
  res.status(201).json(Income.create(req.userId, req.body));
});

router.put('/:id', (req, res) => {
  const { source, amount, date } = req.body;
  if (!source || typeof amount !== 'number' || amount <= 0 || !date) {
    return res.status(400).json({ error: 'source, a positive amount, and date are required' });
  }
  const updated = Income.update(req.params.id, req.userId, req.body);
  if (!updated) return res.status(404).json({ error: 'Income entry not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  Income.remove(req.params.id, req.userId);
  res.status(204).end();
});

module.exports = router;
