const express = require('express');
const Groq = require('groq-sdk');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Real listing search URLs per neighborhood — ranked best to worst fit
const NEIGHBORHOOD_URLS = {
  'FiDi': [
    { url: 'https://streeteasy.com/for-rent/financial-district',                              source: 'StreetEasy'   },
    { url: 'https://www.zillow.com/financial-district-new-york-ny/apartments/',               source: 'Zillow'       },
    { url: 'https://www.apartments.com/financial-district-new-york-ny/',                      source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/financial-district',       source: 'Zumper'       },
    { url: 'https://www.facebook.com/marketplace/newyork/propertyrentals/?neighborhood=financial-district', source: 'Facebook Marketplace' },
  ],
  'West Village': [
    { url: 'https://streeteasy.com/for-rent/west-village',                                    source: 'StreetEasy'   },
    { url: 'https://www.zillow.com/west-village-new-york-ny/apartments/',                     source: 'Zillow'       },
    { url: 'https://www.apartments.com/west-village-new-york-ny/',                            source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/west-village',             source: 'Zumper'       },
    { url: 'https://www.trulia.com/for_rent/West_Village,New_York,NY/',                       source: 'Trulia'       },
  ],
  'Lower East Side': [
    { url: 'https://streeteasy.com/for-rent/lower-east-side',                                 source: 'StreetEasy'   },
    { url: 'https://www.zillow.com/lower-east-side-new-york-ny/apartments/',                  source: 'Zillow'       },
    { url: 'https://www.apartments.com/lower-east-side-new-york-ny/',                         source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/lower-east-side',          source: 'Zumper'       },
    { url: 'https://www.trulia.com/for_rent/Lower_East_Side,New_York,NY/',                    source: 'Trulia'       },
  ],
  'East Village': [
    { url: 'https://streeteasy.com/for-rent/east-village',                                    source: 'StreetEasy'   },
    { url: 'https://www.zillow.com/east-village-new-york-ny/apartments/',                     source: 'Zillow'       },
    { url: 'https://www.apartments.com/east-village-new-york-ny/',                            source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/east-village',             source: 'Zumper'       },
    { url: 'https://www.trulia.com/for_rent/East_Village,New_York,NY/',                       source: 'Trulia'       },
  ],
  'Midtown': [
    { url: 'https://streeteasy.com/for-rent/midtown',                                         source: 'StreetEasy'   },
    { url: 'https://www.zillow.com/midtown-new-york-ny/apartments/',                          source: 'Zillow'       },
    { url: 'https://www.apartments.com/midtown-new-york-ny/',                                 source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/midtown',                  source: 'Zumper'       },
    { url: 'https://www.trulia.com/for_rent/Midtown,New_York,NY/',                            source: 'Trulia'       },
  ],
  'Upper West Side': [
    { url: 'https://streeteasy.com/for-rent/upper-west-side',                                 source: 'StreetEasy'   },
    { url: 'https://www.zillow.com/upper-west-side-new-york-ny/apartments/',                  source: 'Zillow'       },
    { url: 'https://www.apartments.com/upper-west-side-new-york-ny/',                         source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/upper-west-side',          source: 'Zumper'       },
    { url: 'https://www.trulia.com/for_rent/Upper_West_Side,New_York,NY/',                    source: 'Trulia'       },
  ],
  'Downtown Brooklyn': [
    { url: 'https://streeteasy.com/for-rent/downtown-brooklyn',                               source: 'StreetEasy'   },
    { url: 'https://www.zillow.com/downtown-brooklyn-new-york-ny/apartments/',                source: 'Zillow'       },
    { url: 'https://www.apartments.com/downtown-brooklyn-new-york-ny/',                       source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/downtown-brooklyn',        source: 'Zumper'       },
    { url: 'https://www.trulia.com/for_rent/Downtown_Brooklyn,New_York,NY/',                  source: 'Trulia'       },
  ],
};

const BEDS_LABEL = {
  'Studio': 'Studio',
  '1BR':    '1-bedroom',
  '2BR':    '2-bedroom',
  '3BR+':   '3-bedroom',
};

// Use Groq to generate 2 realistic listing details per neighborhood
async function generateListingDetails(neighborhoods, bedrooms, budget) {
  const budgetStr = budget && budget < 10000 ? `$${budget - 500}–$${budget}` : 'market rate';
  const bedsLabel = BEDS_LABEL[bedrooms] || '1-bedroom';

  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: 'Return ONLY a valid JSON array. No markdown, no explanation.' },
      {
        role: 'user',
        content: `Generate 2 realistic NYC apartment listings for EACH of these neighborhoods: ${neighborhoods.join(', ')}.
Specs: ${bedsLabel}, budget ${budgetStr}/month.
Use real street names for each neighborhood. Match price to budget.
Return a flat JSON array of ${neighborhoods.length * 2} objects:
[{"neighborhood":"West Village","address":"145 Charles St, New York, NY 10014","price":"$3,450/mo","beds":"1bd","baths":"1ba"}]`,
      },
    ],
    temperature: 0.35,
    max_tokens: 800,
  });

  const text  = response.choices[0]?.message?.content || '';
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return [];

  try {
    return JSON.parse(match[0]);
  } catch {
    return [];
  }
}

router.post('/listings', async (req, res) => {
  try {
    const { preferences = {} } = req.body || {};
    const { neighborhoods = [], bedrooms = '1BR', budget = 0 } = preferences;

    const targets = neighborhoods.length
      ? neighborhoods.slice(0, 7)
      : ['West Village', 'East Village'];

    // Generate listing details via Groq
    const details = await generateListingDetails(targets, bedrooms, budget);

    // Match details to neighborhoods and attach real URLs (top 2 per neighborhood)
    const listings = [];
    const detailsByNeighborhood = {};
    for (const d of details) {
      if (!detailsByNeighborhood[d.neighborhood]) {
        detailsByNeighborhood[d.neighborhood] = [];
      }
      detailsByNeighborhood[d.neighborhood].push(d);
    }

    for (const neighborhood of targets) {
      const urls = (NEIGHBORHOOD_URLS[neighborhood] || []).slice(0, 2);
      const neighborhoodDetails = detailsByNeighborhood[neighborhood] || [];

      urls.forEach((urlEntry, i) => {
        const detail = neighborhoodDetails[i] || neighborhoodDetails[0];
        listings.push({
          address:   detail?.address   || `${neighborhood}, New York, NY`,
          price:     detail?.price     || '$3,000/mo',
          beds:      detail?.beds      || null,
          baths:     detail?.baths     || null,
          imageUrl:  null,
          sourceUrl: urlEntry.url,
          source:    urlEntry.source,
        });
      });
    }

    return res.json({ listings });
  } catch (err) {
    console.error('[listings] Error:', err.message);
    return res.json({ listings: [] });
  }
});

module.exports = router;
