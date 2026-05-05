const fetch = require('node-fetch');

const TAVILY_URL = 'https://api.tavily.com/search';
const TIMEOUT_MS = 10000;

async function searchQuery(query) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(TAVILY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        max_results: 3,
        include_answer: false,
        include_raw_content: false,
      }),
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`Tavily error: ${res.status}`);
    const data = await res.json();
    return (data.results || []).map((r) => ({
      title: r.title,
      snippet: r.content || '',
      link: r.url,
    }));
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Tavily search timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function safeSearchQuery(query) {
  try {
    return await searchQuery(query);
  } catch (err) {
    console.warn('[Tavily] Query failed:', err.message);
    return [];
  }
}

// Major US grocery chains — used to focus search on real stores
const GROCERY_CHAINS =
  '"Trader Joe\'s" "Whole Foods" Target Costco ALDI ' +
  '"Stop & Shop" ShopRite Wegmans "Key Food" "Food Bazaar" ' +
  '"H Mart" Lidl "Amazon Fresh"';

async function searchNeighborhood(address) {
  const queries = [
    `${address} neighborhood reviews what's it like living here`,
    `${address} parking driving commute traffic`,
    `${address} crime safety schools transit`,
    `grocery supermarket near ${address} walking distance`,
    `${address} grocery supermarket ${GROCERY_CHAINS}`,
    `best bars clubs nightlife near ${address} popular spots`,
  ];

  const results = await Promise.all(queries.map(safeSearchQuery));

  return {
    general: results[0],
    commute: results[1],
    safetyTransit: results[2],
    grocery: [...results[3], ...results[4]],  // merge both grocery queries
    nightlife: results[5],
  };
}

async function searchRental(address) {
  // Extract neighborhood/city for targeted queries
  const parts = address.split(/,|\s+(?=[A-Z]{2}$)/).map(s => s.trim()).filter(Boolean);
  const neighborhood = parts.length >= 2 ? parts.slice(1).join(', ') : address;
  const stateMatch = address.match(/\b([A-Z]{2})\b/);
  const state = stateMatch ? stateMatch[1] : '';

  const queries = [
    `average rent ${neighborhood} 2025 studio 1BR 2BR 3BR monthly price`,
    `renting apartment ${neighborhood} tenant requirements income credit score application process`,
    `${state} tenant rental laws security deposit broker fee required documents lease`,
  ];

  const results = await Promise.all(queries.map(safeSearchQuery));

  return {
    prices: results[0],
    process: results[1],
    docs: results[2],
  };
}

async function searchListings(neighborhood, bedrooms, rentMin, rentMax) {
  const beds = { 'Studio': 'studio', '1BR': '1 bedroom', '2BR': '2 bedroom', '3BR+': '3+ bedroom' }[bedrooms] || 'apartment';
  const budget = rentMax && rentMax < 10000 ? ` under $${Number(rentMax).toLocaleString()}/month` : '';
  const query = `${neighborhood} New York City apartments for rent ${beds}${budget} 2025 available`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(TAVILY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        max_results: 6,
        include_answer: false,
        include_raw_content: false,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map(r => ({ title: r.title, snippet: r.content || '', link: r.url }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { searchNeighborhood, searchRental, searchListings };
