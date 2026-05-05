require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const vibesRouter = require('./routes/vibes');
const rentalRouter = require('./routes/rental');
const listingsRouter = require('./routes/listings');
const ogRouter = require('./routes/og');

// Fail fast if required env vars are missing
const REQUIRED = ['GROQ_API_KEY', 'TAVILY_API_KEY'];
for (const key of REQUIRED) {
  if (!process.env[key]) {
    console.error(`FATAL: Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 3001;

app.set('trust proxy', 1);

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS — allow production domain, Vercel preview URLs, and local dev
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // curl, Postman, server-to-server
    const allowed = [
      'https://vryfidvibes.com',
      'https://www.vryfidvibes.com',
      process.env.CLIENT_ORIGIN,
      'http://localhost:5173',
      'http://localhost:3000',
    ].filter(Boolean);
    if (allowed.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, false);
  },
}));

// Body size limit — prevents JSON bomb attacks
app.use(express.json({ limit: '4kb' }));

// Rate limiting — 30 vibe reports per IP per 10 minutes
const vibeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Slow down and enjoy the vibe.' },
});

app.use('/api/vibes', vibeLimiter);
app.use('/api', vibesRouter);
app.use('/api', rentalRouter);
app.use('/api', listingsRouter);
app.use('/api', ogRouter);
app.get(['/health', '/api/health'], (_, res) => res.json({ ok: true }));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`VryfID Vibes server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
