const express = require('express');
const Groq = require('groq-sdk');
const { searchListings } = require('../services/serper');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Fallback category URLs per neighborhood if Tavily returns nothing
const CATEGORY_URLS = {
  'FiDi':               'https://streeteasy.com/for-rent/financial-district',
  'West Village':       'https://streeteasy.com/for-rent/west-village',
  'East Village':       'https://streeteasy.com/for-rent/east-village',
  'Lower East Side':    'https://streeteasy.com/for-rent/lower-east-side',
  'SoHo':               'https://streeteasy.com/for-rent/soho',
  'Tribeca':            'https://streeteasy.com/for-rent/tribeca',
  'Chelsea':            'https://streeteasy.com/for-rent/chelsea',
  'Midtown':            'https://streeteasy.com/for-rent/midtown',
  'Murray Hill':        'https://streeteasy.com/for-rent/murray-hill',
  'Upper East Side':    'https://streeteasy.com/for-rent/upper-east-side',
  'Upper West Side':    'https://streeteasy.com/for-rent/upper-west-side',
  'Harlem':             'https://streeteasy.com/for-rent/harlem',
  'Washington Heights': 'https://streeteasy.com/for-rent/washington-heights',
  'Downtown Brooklyn':  'https://streeteasy.com/for-rent/downtown-brooklyn',
  'Williamsburg':       'https://streeteasy.com/for-rent/williamsburg',
  'DUMBO':              'https://streeteasy.com/for-rent/dumbo',
  'Park Slope':         'https://streeteasy.com/for-rent/park-slope',
  'Cobble Hill':        'https://streeteasy.com/for-rent/cobble-hill',
  'Brooklyn Heights':   'https://streeteasy.com/for-rent/brooklyn-heights',
  'Bushwick':           'https://streeteasy.com/for-rent/bushwick',
  'Crown Heights':      'https://streeteasy.com/for-rent/crown-heights',
};

function guessSource(url = '') {
  if (url.includes('streeteasy'))   return 'StreetEasy';
  if (url.includes('zillow'))       return 'Zillow';
  if (url.includes('zumper'))       return 'Zumper';
  if (url.includes('apartments.com')) return 'Apartments.com';
  if (url.includes('trulia'))       return 'Trulia';
  if (url.includes('renthop'))      return 'RentHop';
  return 'Listing';
}

async function fetchListingsForNeighborhood(neighborhood, bedrooms, bathrooms, rentMin, rentMax) {
  // 1. Search Tavily for real listings
  const results = await searchListings(neighborhood, bedrooms, rentMin, rentMax);

  // 2. Build context from search results (real URLs + snippets)
  const context = results.slice(0, 5)
    .map(r => `URL: ${r.link}\nTitle: ${r.title}\nInfo: ${r.snippet}`)
    .join('\n---\n');

  const bedsLabel = { 'Studio': 'studio', '1BR': '1 bedroom', '2BR': '2 bedroom', '3BR+': '3+ bedroom' }[bedrooms] || '1 bedroom';
  const budget    = rentMax && rentMax < 10000
    ? `$${Number(rentMin || 0).toLocaleString()}–$${Number(rentMax).toLocaleString()}/month`
    : 'market rate';

  const fallbackUrl = CATEGORY_URLS[neighborhood] || `https://streeteasy.com/for-rent/${neighborhood.toLowerCase().replace(/\s+/g, '-')}`;

  // 3. Use Groq to extract structured listings from real search results
  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You extract NYC apartment listing data from search results. Return ONLY a valid JSON array with exactly 2 objects. No markdown.',
        },
        {
          role: 'user',
          content: `Extract 2 NYC apartment listings for ${neighborhood} from these search results.
Budget: ${budget}. Size: ${bedsLabel}.

Rules:
- Use the REAL URL from the search results for sourceUrl (prefer specific listing pages over category pages)
- If a snippet mentions a specific address and price, use them
- If no specific address is found, generate a realistic street address for ${neighborhood}
- Price must fit within the budget range
- Infer "source" from the URL domain (streeteasy.com → StreetEasy, zillow.com → Zillow, etc.)

Return exactly:
[{"address":"123 W 4th St, New York, NY 10012","price":"$3,200/mo","beds":"1bd","baths":"1ba","sourceUrl":"https://streeteasy.com/...","source":"StreetEasy"},{"address":"...","price":"...","beds":"...","baths":"...","sourceUrl":"...","source":"..."}]

Search results (use these real URLs):
${context || 'No results — generate realistic listings for ' + neighborhood}`,
        },
      ],
      temperature: 0.15,
      max_tokens: 500,
    });

    const text  = response.choices[0]?.message?.content || '';
    const match = text.match(/\[[\s\S]*?\]/);
    if (!match) throw new Error('No JSON found');

    const parsed = JSON.parse(match[0]);
    return parsed.slice(0, 2).map(l => ({
      address:   l.address   || `${neighborhood}, New York, NY`,
      price:     l.price     || '$3,000/mo',
      beds:      l.beds      || null,
      baths:     l.baths     || bathrooms || null,
      imageUrl:  null,
      sourceUrl: l.sourceUrl || fallbackUrl,
      source:    l.source    || guessSource(l.sourceUrl || ''),
    }));
  } catch {
    // Hard fallback: return one listing pointing to the real StreetEasy search page
    return [{
      address:   `${neighborhood}, New York, NY`,
      price:     rentMax && rentMax < 10000 ? `$${Math.round(rentMax * 0.88).toLocaleString()}/mo` : '$3,000/mo',
      beds:      bedrooms === 'Studio' ? 'Studio' : bedrooms === '1BR' ? '1bd' : bedrooms === '2BR' ? '2bd' : '3bd+',
      baths:     bathrooms || '1ba',
      imageUrl:  null,
      sourceUrl: fallbackUrl,
      source:    'StreetEasy',
    }];
  }
}

router.post('/listings', async (req, res) => {
  try {
    const { preferences = {} } = req.body || {};
    const {
      neighborhoods = [],
      bedrooms  = '1BR',
      bathrooms = '',
      rentMin   = '',
      rentMax   = '',
    } = preferences;

    const targets = neighborhoods.length
      ? neighborhoods.slice(0, 5)   // cap at 5 to avoid Tavily rate limits
      : ['West Village', 'East Village'];

    // Fetch in parallel
    const nested = await Promise.all(
      targets.map(n => fetchListingsForNeighborhood(n, bedrooms, bathrooms, rentMin, rentMax))
    );

    const listings = nested.flat().filter(Boolean);
    return res.json({ listings });
  } catch (err) {
    console.error('[listings] Error:', err.message);
    return res.json({ listings: [] });
  }
});

module.exports = router;
