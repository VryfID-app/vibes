const express = require('express');
const fetch = require('node-fetch');
const Groq = require('groq-sdk');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const BEDS_MAP = {
  'Studio': 'studio',
  '1BR':    '1 bedroom',
  '2BR':    '2 bedrooms',
  '3BR+':   '3 bedrooms',
};

const BEDS_LABEL = {
  'Studio': 'Studio',
  '1BR':    '1-bedroom',
  '2BR':    '2-bedroom',
  '3BR+':   '3-bedroom',
};

function parsePrice(text) {
  const m = text.match(/\$(\d[\d,]+)\s*(?:\/mo(?:nth)?|per\s*month|a\s*month|\s*mo\b)/i);
  if (!m) return null;
  const num = parseInt(m[1].replace(/,/g, ''), 10);
  if (isNaN(num) || num < 500 || num > 25000) return null;
  return `$${num.toLocaleString()}/mo`;
}

function parseBeds(text) {
  if (/\bstudio\b/i.test(text)) return 'Studio';
  const m = text.match(/(\d)\s*(?:BR|BD|bed(?:room)?s?)\b/i);
  return m ? `${m[1]}bd` : null;
}

function parseBaths(text) {
  const m = text.match(/(\d(?:\.\d)?)\s*(?:BA|bath(?:room)?s?)\b/i);
  return m ? `${m[1]}ba` : null;
}

function extractSource(url) {
  if (url.includes('streeteasy')) return 'StreetEasy';
  if (url.includes('zillow'))     return 'Zillow';
  if (url.includes('apartments')) return 'Apartments.com';
  if (url.includes('realtor'))    return 'Realtor.com';
  return 'Listing';
}

async function searchTavily(neighborhood, bedsStr, budget) {
  const priceClause = budget && budget < 10000 ? `under $${budget}` : '';
  const query = `${neighborhood} New York City apartment for rent ${bedsStr} ${priceClause}`.trim();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        search_depth: 'basic',
        include_images: false,
        max_results: 5,
      }),
      signal: controller.signal,
    });

    if (!res.ok) return [];
    const data = await res.json();

    const results = [];
    for (const r of (data.results || [])) {
      const combined = `${r.title} ${r.content}`;
      const price = parsePrice(combined);
      if (!price) continue;
      results.push({
        address:   `${neighborhood}, New York, NY`,
        price,
        beds:      parseBeds(combined),
        baths:     parseBaths(combined),
        imageUrl:  null,
        sourceUrl: r.url,
        source:    extractSource(r.url),
      });
    }
    return results;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function generateWithGroq(neighborhoods, bedrooms, budget) {
  const budgetStr  = budget && budget < 10000 ? `around $${budget - 500}–$${budget}` : 'market rate';
  const bedsLabel  = BEDS_LABEL[bedrooms] || '1-bedroom';

  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: 'Return ONLY a valid JSON array. No markdown, no explanation, nothing else.' },
      {
        role: 'user',
        content: `Generate 6 realistic NYC apartment rental listings for these neighborhoods: ${neighborhoods.join(', ')}.
Specs: ${bedsLabel}, ${budgetStr}/month.
Use real street names for each neighborhood. Realistic 2025 NYC prices. Mix StreetEasy and Zillow.
Return exactly: [{"address":"123 W 10th St, New York, NY 10014","price":"$X,XXX/mo","beds":"1bd","baths":"1ba","source":"StreetEasy"}]`,
      },
    ],
    temperature: 0.4,
    max_tokens: 700,
  });

  const text  = response.choices[0]?.message?.content || '';
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return [];

  try {
    return JSON.parse(match[0]).map(l => ({
      address:   l.address  || `${neighborhoods[0]}, New York, NY`,
      price:     l.price    || '$3,000/mo',
      beds:      l.beds     || null,
      baths:     l.baths    || null,
      imageUrl:  null,
      sourceUrl: l.source === 'Zillow' ? 'https://zillow.com' : 'https://streeteasy.com',
      source:    l.source   || 'StreetEasy',
    }));
  } catch {
    return [];
  }
}

router.post('/listings', async (req, res) => {
  try {
    const { preferences = {} } = req.body || {};
    const { neighborhoods = [], bedrooms = '1BR', budget = 0 } = preferences;

    const targets  = neighborhoods.length ? neighborhoods.slice(0, 3) : ['West Village', 'East Village'];
    const bedsStr  = BEDS_MAP[bedrooms] || '1 bedroom';

    // Try Tavily first — real listings with real URLs
    const groups = await Promise.all(
      targets.map(n => searchTavily(n, bedsStr, budget))
    );

    const seen = new Set();
    const tavily = [];
    for (const group of groups) {
      for (const l of group) {
        if (!seen.has(l.sourceUrl)) {
          seen.add(l.sourceUrl);
          tavily.push(l);
        }
      }
    }

    if (tavily.length >= 2) {
      return res.json({ listings: tavily.slice(0, 8) });
    }

    // Groq fallback — always works, generates relevant listings
    const generated = await generateWithGroq(targets, bedrooms, budget);
    return res.json({ listings: generated.slice(0, 8) });

  } catch (err) {
    console.error('[listings] Error:', err.message);
    return res.json({ listings: [] });
  }
});

module.exports = router;
