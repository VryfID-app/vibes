const fetch = require('node-fetch');

const FIRECRAWL_URL = 'https://api.firecrawl.dev/v1/scrape';

async function scrapeUrl(url) {
  try {
    const res = await fetch(FIRECRAWL_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        formats: ['markdown'],
        onlyMainContent: true,
        timeout: 15000,
      }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (!data.success) return null;

    // Truncate to avoid token bloat
    const content = data.data?.markdown || '';
    return content.slice(0, 3000);
  } catch {
    return null;
  }
}

async function scrapeTopResults(searchResults) {
  // Pick top 3 URLs across all result sets
  const urls = [];
  const allResults = [
    ...searchResults.general,
    ...searchResults.nightlifeFood,
    ...searchResults.safetyTransit,
  ];

  for (const r of allResults) {
    if (
      urls.length >= 3 &&
      !r.link.includes('zillow.com') &&
      !r.link.includes('redfin.com')
    )
      break;
    if (r.link && !urls.includes(r.link)) {
      urls.push(r.link);
    }
  }

  const scraped = await Promise.all(urls.slice(0, 3).map(scrapeUrl));
  return scraped.filter(Boolean);
}

module.exports = { scrapeTopResults };
