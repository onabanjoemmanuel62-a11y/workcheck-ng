require('dotenv').config();
const express = require('express');
const cors = require('cors');

const companiesRoutes = require('./routes/companies');
const reviewsRoutes = require('./routes/reviews');
const commentsRoutes = require('./routes/comments');

const app = express();

// Trust proxy so express-rate-limit works cleanly behind Vercel
app.set('trust proxy', 1);

const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL ? process.env.CLIENT_URL.replace(/\/$/, '') : null,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);

app.use(express.json({ limit: '50kb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'WorkCheckNG API' });
});

// Routes
app.use('/api/companies', companiesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/comments', commentsRoutes);

// Only start a local listener when NOT running on Vercel
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`WorkCheckNG server running on http://localhost:${PORT}`);
  });
}

module.exports = app;