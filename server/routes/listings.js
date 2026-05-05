const express = require('express');
const fetch = require('node-fetch');

const router = express.Router();

// ZIP codes for each neighborhood (Craigslist uses postal codes)
const NEIGHBORHOOD_ZIPS = {
  'FiDi':              '10004',
  'West Village':      '10014',
  'Lower East Side':   '10002',
  'East Village':      '10003',
  'Midtown':           '10036',
  'Upper West Side':   '10024',
  'Downtown Brooklyn': '11201',
};

// Bedroom map for Craigslist min_bedrooms param
const BEDS_MAP = { 'Studio': '0', '1BR': '1', '2BR': '2', '3BR+': '3' };

function parsePrice(text) {
  const m = text.match(/\$[\d,]+/);
  if (!m) return null;
  const num = parseInt(m[0].replace(/[$,]/g, ''), 10);
  if (isNaN(num) || num < 400 || num > 25000) return null;
  return `$${num.toLocaleString()}/mo`;
}

function parseBeds(text) {
  if (/studio/i.test(text)) return 'Studio';
  const m = text.match(/(\d)\s*(?:br|bd|bed)/i);
  return m ? `${m[1]}bd` : null;
}

// Fetch real listings from Craigslist NYC RSS — completely public, no API key
async function fetchCraigslistListings(zip, minBeds, maxPrice) {
  const params = new URLSearchParams({
    postal:           zip,
    search_distance:  '1',
    availabilityMode: '0',
    sale_date:        'all+dates',
    format:           'rss',
  });
  if (minBeds) params.set('min_bedrooms', minBeds);
  if (maxPrice && maxPrice < 10000) params.set('max_price', String(maxPrice));

  const url = `https://newyork.craigslist.org/search/mnh/apa?${params}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VryfIDVibes/1.0)' },
    });
    if (!res.ok) return [];
    const xml = await res.text();

    // Parse RSS items from the XML
    const items = [];
    const itemRe = /<item>([\s\S]*?)<\/item>/g;
    let m;
    while ((m = itemRe.exec(xml)) !== null && items.length < 6) {
      const block = m[1];
      const title   = (block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || [])[1] || '';
      const link    = (block.match(/<link>(.*?)<\/link>/) || [])[1] || '';
      const desc    = (block.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || [])[1] || '';
      const encUrl  = (block.match(/url="(https?:\/\/[^"]+\.jpg[^"]*)"/) || [])[1] || null;

      if (!link || !title) continue;

      const combined = `${title} ${desc}`;
      const price = parsePrice(combined);
      if (!price) continue; // skip listings without a price

      items.push({
        address:   title.replace(/^[\d,]+\s*\/mo\s*[-–]\s*/i, '').trim().slice(0, 100),
        price,
        beds:      parseBeds(combined),
        baths:     null,
        imageUrl:  encUrl,
        sourceUrl: link,
        source:    'Craigslist',
      });
    }
    return items;
  } catch (err) {
    console.warn(`[listings] Craigslist fetch failed for ${zip}:`, err.message);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

router.post('/listings', async (req, res) => {
  try {
    const { preferences = {} } = req.body || {};
    const { neighborhoods = [], bedrooms = '', budget = 0 } = preferences;

    const targets  = neighborhoods.length ? neighborhoods : ['West Village', 'East Village'];
    const minBeds  = BEDS_MAP[bedrooms] || null;
    const maxPrice = budget >= 10000 ? null : budget;

    // Fetch from Craigslist in parallel for each neighborhood (capped at 4)
    const capped = targets.slice(0, 4);
    const groups = await Promise.all(
      capped.map(n => {
        const zip = NEIGHBORHOOD_ZIPS[n] || '10014';
        return fetchCraigslistListings(zip, minBeds, maxPrice);
      })
    );

    const seen = new Set();
    const all  = [];
    for (const group of groups) {
      for (const l of group) {
        if (!seen.has(l.sourceUrl)) {
          seen.add(l.sourceUrl);
          all.push(l);
        }
      }
    }

    return res.json({ listings: all.slice(0, 8) });
  } catch (err) {
    console.error('[listings] Unexpected error:', err.message);
    return res.json({ listings: [] });
  }
});

module.exports = router;
