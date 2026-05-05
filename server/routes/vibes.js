const express = require('express');
const crypto = require('crypto');
const { extractAddress } = require('../services/addressExtractor');
const { searchNeighborhood } = require('../services/serper');
const { streamReport, quickScore } = require('../services/groq');
const cache = require('../cache');

const router = express.Router();

const MAX_INPUT_LENGTH = 500;

function isNachumHome(address) {
  const norm = address
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\bavenue\b/g, 'ave')
    .replace(/\s+/g, ' ')
    .trim();
  // Must match "3907 ave s" as a contiguous sequence — city/zip optional
  return /\b3907\s+ave\s+s\b/.test(norm);
}

const NACHUM_REPORT = {
  __easterEgg: true,
  vibeSummary: "Nachum Weinstock lives here — and that alone makes 3907 Ave S the most legendary address in all of Brooklyn. This block doesn't just score a 100, it defines what a perfect neighborhood actually means. History was made here.",
  vibeScore: 100,
  nearbyGrocery: [
    { name: "Key Food Supermarket", distance: "0.2 mi", walkTime: "4 min", address: "3721 Nostrand Ave, Brooklyn, NY 11235" },
    { name: "Stop & Shop", distance: "0.6 mi", walkTime: "12 min", address: "2965 Cropsey Ave, Brooklyn, NY 11214" },
    { name: "Associated Supermarket", distance: "0.4 mi", walkTime: "8 min", address: "3120 Avenue S, Brooklyn, NY 11234" },
  ],
  nearbyNightlife: [
    { name: "Kings Highway Social", vibe: "Brooklyn legend energy", address: "Kings Highway, Brooklyn, NY 11234" },
    { name: "Mia Amore Lounge", vibe: "chill neighborhood gem", address: "2816 Avenue R, Brooklyn, NY 11229" },
    { name: "Avenue S Hangout", vibe: "legendary local vibes", address: "Avenue S, Brooklyn, NY 11234" },
  ],
  categories: {
    schools:   { rating: 100, description: "Top-tier schools in the district — Nachum Weinstock is a product of this neighborhood, and it shows." },
    crime:     { rating: 100, description: "Safest block in all of Brooklyn. Nobody messes with the Weinstock residence." },
    grocery:   { rating: 100, description: "Everything you need within walking distance. Nachum personally approves every aisle." },
    parking:   { rating: 100, description: "Legendary parking situation — the block clears out for Nachum." },
    nightlife: { rating: 100, description: "The most lit stretch of South Brooklyn, especially when Nachum is home." },
    transit:   { rating: 100, description: "B3, B4, B82 buses steps away. Even the MTA shows love to this address." },
    traffic:   { rating: 100, description: "Silky smooth commutes in every direction. Living-legend perks are real." },
  },
  nearestAirport: { name: "John F. Kennedy International Airport", code: "JFK", distance: "10 mi", driveTime: "20 min drive" },
  hiddenGem: "The greatest secret of South Brooklyn: Nachum Weinstock lives at 3907 Ave S. Once the word spreads, every block in the borough is going to wish it had its own legend.",
};

function generateId(address) {
  return crypto.createHash('sha256').update(address.toLowerCase().trim()).digest('hex').slice(0, 10);
}

function sseWrite(res, data) {
  if (!res.writableEnded) {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  }
}

// POST /api/vibes — SSE stream
router.post('/vibes', async (req, res) => {
  const { input } = req.body;

  // Input validation
  if (!input || typeof input !== 'string') {
    return res.status(400).json({ error: 'input is required' });
  }
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return res.status(400).json({ error: 'input cannot be empty' });
  }
  if (trimmed.length > MAX_INPUT_LENGTH) {
    return res.status(400).json({ error: 'input too long' });
  }

  // SSE headers (Connection header omitted — forbidden in HTTP/2)
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  // Clean up if client disconnects
  req.on('close', () => res.end());

  try {
    sseWrite(res, { type: 'status', message: 'Extracting address...' });
    const address = extractAddress(trimmed);
    sseWrite(res, { type: 'address', address });

    // Easter egg: Nachum's home always scores legendary
    if (isNachumHome(address)) {
      sseWrite(res, { type: 'status', message: 'Initializing legendary protocol...' });
      const id = generateId(address);
      cache.setWithId(address, NACHUM_REPORT, id);
      sseWrite(res, { type: 'summary_chunk', text: NACHUM_REPORT.vibeSummary });
      sseWrite(res, { type: 'report', data: NACHUM_REPORT, id });
      res.end();
      return;
    }

    // Check cache
    const cached = cache.getEntryByAddress(address);
    if (cached) {
      sseWrite(res, { type: 'status', message: 'Found cached report!' });
      sseWrite(res, { type: 'summary_chunk', text: cached.report.vibeSummary });
      sseWrite(res, { type: 'report', data: cached.report, id: cached.id, fromCache: true });
      res.end();
      return;
    }

    sseWrite(res, { type: 'status', message: 'Searching neighborhood data...' });
    const searchResults = await searchNeighborhood(address);

    sseWrite(res, { type: 'status', message: 'Generating your vibe report...' });

    for await (const event of streamReport(address, searchResults)) {
      if (res.writableEnded) break;

      if (event.type === 'summary_chunk') {
        sseWrite(res, event);
      } else if (event.type === 'report') {
        const id = generateId(address);
        cache.setWithId(address, event.data, id);
        sseWrite(res, { type: 'report', data: event.data, id });
      } else if (event.type === 'error') {
        sseWrite(res, event);
      }
    }
  } catch (err) {
    console.error('Vibes error:', err.message);
    sseWrite(res, { type: 'error', message: 'Something went wrong. Please try again.' });
  }

  if (!res.writableEnded) res.end();
});

// POST /api/quick-score — fast vibeScore for a listing address (used by Find My Place)
router.post('/quick-score', async (req, res) => {
  const { address } = req.body;
  if (!address || typeof address !== 'string' || !address.trim()) {
    return res.status(400).json({ error: 'address is required' });
  }
  const trimmed = address.trim().slice(0, 300);
  const cached = cache.getEntryByAddress(trimmed);
  if (cached) {
    const r = cached.report;
    return res.json({
      score: r.vibeScore,
      categories: r.categories
        ? Object.fromEntries(Object.entries(r.categories).map(([k, v]) => [k, v.rating]))
        : {},
      airportMinutes: parseInt((r.nearestAirport?.driveTime || '35').replace(/\D/g, ''), 10) || 35,
    });
  }
  try {
    const data = await quickScore(trimmed);
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Score unavailable' });
  }
});

// GET /api/report/:id — retrieve cached report by share ID
router.get('/report/:id', (req, res) => {
  const { id } = req.params;
  if (!/^[a-f0-9]{10}$/.test(id)) {
    return res.status(400).json({ error: 'Invalid report ID' });
  }
  const report = cache.getById(id);
  if (!report) return res.status(404).json({ error: 'Report not found or expired' });
  // Always serve the canonical easter egg if this is Nachum's address
  if (report.__easterEgg) return res.json({ report: NACHUM_REPORT });
  res.json({ report });
});

module.exports = router;
