require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { requireAuth } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');
const expenseRoutes = require('./routes/expenses');
const budgetRoutes = require('./routes/budgets');
const incomeRoutes = require('./routes/income');
const reportRoutes = require('./routes/reports');
const aiRoutes = require('./routes/ai');
const settingsRoutes = require('./routes/settings');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/categories', requireAuth, categoryRoutes);
app.use('/api/expenses', requireAuth, expenseRoutes);
app.use('/api/budgets', requireAuth, budgetRoutes);
app.use('/api/income', requireAuth, incomeRoutes);
app.use('/api/reports', requireAuth, reportRoutes);
app.use('/api/ai', requireAuth, aiRoutes);
app.use('/api/settings', requireAuth, settingsRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
