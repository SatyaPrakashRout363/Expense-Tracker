const express = require('express');
const Category = require('../models/Category');

const router = express.Router();

router.get('/', (req, res) => {
  res.json(Category.listForUser(req.userId));
});

router.post('/', (req, res) => {
  const { name, color, icon } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  try {
    const category = Category.create(req.userId, { name, color, icon });
    res.status(201).json(category);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'A category with this name already exists' });
    }
    throw err;
  }
});

router.put('/:id', (req, res) => {
  const existing = Category.findById(req.params.id, req.userId);
  if (!existing) return res.status(404).json({ error: 'Category not found' });
  const { name, color, icon } = req.body;
  const updated = Category.update(req.params.id, req.userId, {
    name: name ?? existing.name,
    color: color ?? existing.color,
    icon: icon ?? existing.icon,
  });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = Category.findById(req.params.id, req.userId);
  if (!existing) return res.status(404).json({ error: 'Category not found' });
  Category.remove(req.params.id, req.userId);
  res.status(204).end();
});

module.exports = router;
