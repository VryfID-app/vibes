const express = require('express');
const fetch = require('node-fetch');

const router = express.Router();
const TAVILY_URL = 'https://api.tavily.com/search';
const TIMEOUT_MS = 12000;

// ── helpers ──────────────────────────────────────────────────────────────────

function guessSource(url = '') {
  if (url.includes('streeteasy'))    return 'StreetEasy';
  if (url.includes('zumper'))        return 'Zumper';
  if (url.includes('apartments.com')) return 'Apartments.com';
  if (url.includes('trulia'))        return 'Trulia';
  if (url.includes('renthop'))       return 'RentHop';
  if (url.includes('zillow'))        return 'Zillow';
  if (url.includes('hotpads'))       return 'HotPads';
  if (url.includes('realtor.com'))   return 'Realtor';
  if (url.includes('compass'))       return 'Compass';
  if (url.includes('elliman'))       return 'Douglas Elliman';
  return 'Listing';
}

// Higher score = more likely to be an individual apartment listing page
function listingScore(url = '') {
  // Individual listing page patterns
  if (/zumper\.com\/apartments-for-rent\/p\d+/.test(url))   return 10;
  if (/streeteasy\.com\/rental\/\d+/.test(url))              return 10;
  if (/streeteasy\.com\/building\//.test(url))               return 8;
  if (/renthop\.com\/listings\//.test(url))                  return 10;
  if (/trulia\.com\/p\//.test(url))                          return 10;
  if (/apartments\.com\/[^/]+\/[^/]+-\d{4,}/.test(url))     return 9;
  if (/hotpads\.com\/[^/]+\/[^/]+-\d+/.test(url))           return 9;
  if (/zillow\.com\/homedetails\//.test(url))                return 9;
  if (/compass\.com\/listing\//.test(url))                   return 9;
  if (/elliman\.com\//.test(url))                            return 7;
  // Category / search result pages — still useful but lower priority
  if (/zumper\.com/.test(url))       return 4;
  if (/streeteasy\.com/.test(url))   return 4;
  if (/apartments\.com/.test(url))   return 3;
  return 1;
}

function extractPrice(text = '') {
  const m = text.match(/\$\s*([\d,]+)\s*(?:\/mo|\/month|per\s*month)?/i);
  if (!m) return null;
  const n = parseInt(m[1].replace(/,/g, ''), 10);
  if (n < 500 || n > 30000) return null;
  return `$${n.toLocaleString()}/mo`;
}

function extractAddress(text = '', neighborhood = '') {
  const m = text.match(
    /\d+\s+(?:[NSEW]\s+)?[A-Z][a-zA-Z0-9 ]+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Place|Pl|Lane|Ln|Way|Court|Ct|Terrace|Ter|Parkway|Pkwy|Broadway)\.?/i
  );
  if (m) return m[0].trim() + ', New York, NY';
  return null;
}

function extractBeds(text = '') {
  if (/studio/i.test(text)) return 'Studio';
  const m = text.match(/(\d+)\s*(?:bed(?:room)?|br|bd)/i);
  if (m) return `${m[1]} bed`;
  return null;
}

// ── Tavily fetch ──────────────────────────────────────────────────────────────

async function tavilySearch(query, maxResults = 5) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(TAVILY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        max_results: maxResults,
        include_answer: false,
        include_raw_content: false,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map(r => ({
      title:   r.title   || '',
      snippet: r.content || '',
      link:    r.url     || '',
    }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

// ── Fallback: real filtered search URLs ──────────────────────────────────────

const SE_SLUGS = {
  'FiDi':'financial-district','West Village':'west-village','East Village':'east-village',
  'Lower East Side':'lower-east-side','SoHo':'soho','Tribeca':'tribeca',
  'Chelsea':'chelsea','Midtown':'midtown','Murray Hill':'murray-hill',
  'Upper East Side':'upper-east-side','Upper West Side':'upper-west-side',
  'Harlem':'harlem','Washington Heights':'washington-heights',
  'Downtown Brooklyn':'downtown-brooklyn','Williamsburg':'williamsburg',
  'DUMBO':'dumbo','Park Slope':'park-slope','Cobble Hill':'cobble-hill',
  'Brooklyn Heights':'brooklyn-heights','Bushwick':'bushwick','Crown Heights':'crown-heights',
};
const ZP_SLUGS = {
  'FiDi':'financial-district-new-york-ny','West Village':'west-village-new-york-ny',
  'East Village':'east-village-new-york-ny','Lower East Side':'lower-east-side-new-york-ny',
  'SoHo':'soho-new-york-ny','Tribeca':'tribeca-new-york-ny','Chelsea':'chelsea-new-york-ny',
  'Midtown':'midtown-new-york-ny','Murray Hill':'murray-hill-new-york-ny',
  'Upper East Side':'upper-east-side-new-york-ny','Upper West Side':'upper-west-side-new-york-ny',
  'Harlem':'harlem-new-york-ny','Washington Heights':'washington-heights-new-york-ny',
  'Downtown Brooklyn':'downtown-brooklyn-brooklyn-ny','Williamsburg':'williamsburg-brooklyn-ny',
  'DUMBO':'dumbo-brooklyn-ny','Park Slope':'park-slope-brooklyn-ny',
  'Cobble Hill':'cobble-hill-brooklyn-ny','Brooklyn Heights':'brooklyn-heights-brooklyn-ny',
  'Bushwick':'bushwick-brooklyn-ny','Crown Heights':'crown-heights-brooklyn-ny',
};
const SE_BEDS = { 'Studio':'0','1BR':'1','2BR':'2','3BR+':'3' };
const ZP_BEDS = { 'Studio':'0','1BR':'1','2BR':'2','3BR+':'3' };

function toSlug(n) { return n.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,''); }

function buildSEUrl(neighborhood, bedrooms, rentMin, rentMax) {
  const slug = SE_SLUGS[neighborhood] || toSlug(neighborhood);
  const p = new URLSearchParams();
  const b = SE_BEDS[bedrooms]; if (b !== undefined) p.set('beds', b);
  // StreetEasy uses price=MIN%2CMAX (comma-separated, not separate params)
  const lo = rentMin && Number(rentMin) > 0 ? Number(rentMin) : 0;
  const hi = rentMax && Number(rentMax) < 10000 ? Number(rentMax) : 0;
  if (lo || hi) p.set('price', `${lo || ''},${hi || ''}`);
  const qs = p.toString();
  return `https://streeteasy.com/for-rent/${slug}${qs ? '?' + qs : ''}`;
}

function buildZPUrl(neighborhood, bedrooms, rentMin, rentMax) {
  const slug = ZP_SLUGS[neighborhood] || `${toSlug(neighborhood)}-new-york-ny`;
  const p = new URLSearchParams();
  const b = ZP_BEDS[bedrooms]; if (b !== undefined) p.set('beds', b);
  if (rentMax && Number(rentMax) < 10000) p.set('price_max', String(rentMax));
  const qs = p.toString();
  return `https://www.zumper.com/apartments-for-rent/${slug}${qs ? '?' + qs : ''}`;
}

function buildAPTUrl(neighborhood, bedrooms, rentMax) {
  const slug = toSlug(neighborhood);
  const bedsMap = { 'Studio':'studio','1BR':'1-bedroom','2BR':'2-bedroom','3BR+':'3-bedroom' };
  const bedsPath = bedsMap[bedrooms] || '1-bedroom';
  const priceParam = rentMax && Number(rentMax) < 10000 ? `?max_price=${rentMax}` : '';
  return `https://www.apartments.com/${slug}-new-york-ny/${bedsPath}/${priceParam}`;
}

function priceLabel(rentMin, rentMax) {
  const lo = rentMin && Number(rentMin) > 0 ? `$${Number(rentMin).toLocaleString()}` : null;
  const hi = rentMax && Number(rentMax) < 10000 ? `$${Number(rentMax).toLocaleString()}` : null;
  if (lo && hi) return `${lo}–${hi}/mo`;
  if (hi) return `up to ${hi}/mo`;
  return null;
}

// ── Main fetch ────────────────────────────────────────────────────────────────

async function fetchListingsForNeighborhood(neighborhood, bedrooms, bathrooms, rentMin, rentMax) {
  const bedsWord = { 'Studio':'studio','1BR':'1 bedroom','2BR':'2 bedroom','3BR+':'3+ bedroom' }[bedrooms] || '1 bedroom';
  const budgetStr = rentMax && Number(rentMax) < 10000 ? ` under $${Number(rentMax).toLocaleString()}` : '';

  // Two parallel searches: one broad, one targeting listing-detail pages
  const [broad, targeted] = await Promise.all([
    tavilySearch(
      `${neighborhood} New York City apartments for rent ${bedsWord}${budgetStr} 2025`,
      6
    ),
    tavilySearch(
      `${neighborhood} NYC ${bedsWord} apartment for rent${budgetStr} site:zumper.com OR site:streeteasy.com OR site:apartments.com OR site:renthop.com OR site:trulia.com`,
      6
    ),
  ]);

  const all = [...broad, ...targeted];

  // Deduplicate by link, score each
  const seen = new Set();
  const unique = [];
  for (const r of all) {
    if (!r.link || seen.has(r.link)) continue;
    seen.add(r.link);
    unique.push({ ...r, _score: listingScore(r.link) });
  }

  // Sort: individual listing pages first
  unique.sort((a, b) => b._score - a._score);

  // Pick top 2, one per domain
  const usedDomains = new Set();
  const picks = [];
  for (const r of unique) {
    if (picks.length >= 2) break;
    const domain = (new URL(r.link)).hostname.replace('www.', '');
    if (usedDomains.has(domain)) continue;
    usedDomains.add(domain);
    picks.push(r);
  }

  // If Tavily returned nothing useful, fall back to filtered search URLs (always valid)
  if (picks.length === 0) {
    const fallbackPrice = priceLabel(rentMin, rentMax);
    const bedsDisplay = { 'Studio':'Studio','1BR':'1 bed','2BR':'2 bed','3BR+':'3+ bed' }[bedrooms] || '1 bed';
    return [
      { address:`${neighborhood}, New York, NY`, price: fallbackPrice, beds: bedsDisplay, baths: bathrooms || null, imageUrl: null, sourceUrl: buildSEUrl(neighborhood, bedrooms, rentMin, rentMax), source: 'StreetEasy', isSearch: true },
      { address:`${neighborhood}, New York, NY`, price: fallbackPrice, beds: bedsDisplay, baths: bathrooms || null, imageUrl: null, sourceUrl: buildZPUrl(neighborhood, bedrooms, rentMin, rentMax), source: 'Zumper', isSearch: true },
      { address:`${neighborhood}, New York, NY`, price: fallbackPrice, beds: bedsDisplay, baths: bathrooms || null, imageUrl: null, sourceUrl: buildAPTUrl(neighborhood, bedrooms, rentMax), source: 'Apartments.com', isSearch: true },
    ];
  }

  // Extract structured data from picks
  const fallbackPrice = priceLabel(rentMin, rentMax);
  return picks.map(r => {
    const combinedText = `${r.title} ${r.snippet}`;
    const price   = extractPrice(combinedText) || fallbackPrice;
    const address = extractAddress(combinedText, neighborhood) || `${neighborhood}, New York, NY`;
    const beds    = extractBeds(combinedText) || ({ 'Studio':'Studio','1BR':'1 bed','2BR':'2 bed','3BR+':'3+ bed' }[bedrooms] || null);
    return {
      address,
      price,
      beds,
      baths:     bathrooms || null,
      imageUrl:  null,
      sourceUrl: r.link,
      source:    guessSource(r.link),
      isSearch:  r._score < 7,
    };
  });
}

// ── Route ─────────────────────────────────────────────────────────────────────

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
      ? neighborhoods.slice(0, 4)
      : ['West Village', 'East Village'];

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
