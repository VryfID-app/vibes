const express = require('express');
const { extractAddress } = require('../services/addressExtractor');
const { searchRental } = require('../services/serper');
const { getRentalReport } = require('../services/groq');

const router = express.Router();

router.post('/rental', async (req, res) => {
  const { input } = req.body;

  if (!input || typeof input !== 'string' || !input.trim()) {
    return res.status(400).json({ error: 'input is required' });
  }

  try {
    const address = extractAddress(input.trim());
    const searchResults = await searchRental(address);
    const report = await getRentalReport(address, searchResults);
    res.json({ report, address });
  } catch (err) {
    console.error('Rental error:', err.message);
    res.status(500).json({ error: 'Failed to generate rental report. Please try again.' });
  }
});

module.exports = router;
