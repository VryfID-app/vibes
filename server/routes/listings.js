const express = require('express');
const Groq = require('groq-sdk');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const NEIGHBORHOOD_URLS = {
  // ── Manhattan ──────────────────────────────────────────────────────────
  'FiDi': [
    { url: 'https://streeteasy.com/for-rent/financial-district',                             source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/financial-district-new-york-ny/apartments/',              source: 'Zillow'        },
    { url: 'https://www.apartments.com/financial-district-new-york-ny/',                     source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/financial-district',      source: 'Zumper'        },
  ],
  'West Village': [
    { url: 'https://streeteasy.com/for-rent/west-village',                                   source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/west-village-new-york-ny/apartments/',                    source: 'Zillow'        },
    { url: 'https://www.apartments.com/west-village-new-york-ny/',                           source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/west-village',            source: 'Zumper'        },
  ],
  'East Village': [
    { url: 'https://streeteasy.com/for-rent/east-village',                                   source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/east-village-new-york-ny/apartments/',                    source: 'Zillow'        },
    { url: 'https://www.apartments.com/east-village-new-york-ny/',                           source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/east-village',            source: 'Zumper'        },
  ],
  'Lower East Side': [
    { url: 'https://streeteasy.com/for-rent/lower-east-side',                                source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/lower-east-side-new-york-ny/apartments/',                 source: 'Zillow'        },
    { url: 'https://www.apartments.com/lower-east-side-new-york-ny/',                        source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/lower-east-side',         source: 'Zumper'        },
  ],
  'SoHo': [
    { url: 'https://streeteasy.com/for-rent/soho',                                           source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/soho-new-york-ny/apartments/',                            source: 'Zillow'        },
    { url: 'https://www.apartments.com/soho-new-york-ny/',                                   source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/soho',                    source: 'Zumper'        },
  ],
  'Tribeca': [
    { url: 'https://streeteasy.com/for-rent/tribeca',                                        source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/tribeca-new-york-ny/apartments/',                         source: 'Zillow'        },
    { url: 'https://www.apartments.com/tribeca-new-york-ny/',                                source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/tribeca',                 source: 'Zumper'        },
  ],
  'Chelsea': [
    { url: 'https://streeteasy.com/for-rent/chelsea',                                        source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/chelsea-new-york-ny/apartments/',                         source: 'Zillow'        },
    { url: 'https://www.apartments.com/chelsea-new-york-ny/',                                source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/chelsea',                 source: 'Zumper'        },
  ],
  'Midtown': [
    { url: 'https://streeteasy.com/for-rent/midtown',                                        source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/midtown-new-york-ny/apartments/',                         source: 'Zillow'        },
    { url: 'https://www.apartments.com/midtown-new-york-ny/',                                source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/midtown',                 source: 'Zumper'        },
  ],
  'Murray Hill': [
    { url: 'https://streeteasy.com/for-rent/murray-hill',                                    source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/murray-hill-new-york-ny/apartments/',                     source: 'Zillow'        },
    { url: 'https://www.apartments.com/murray-hill-new-york-ny/',                            source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/murray-hill',             source: 'Zumper'        },
  ],
  'Upper East Side': [
    { url: 'https://streeteasy.com/for-rent/upper-east-side',                                source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/upper-east-side-new-york-ny/apartments/',                 source: 'Zillow'        },
    { url: 'https://www.apartments.com/upper-east-side-new-york-ny/',                        source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/upper-east-side',         source: 'Zumper'        },
  ],
  'Upper West Side': [
    { url: 'https://streeteasy.com/for-rent/upper-west-side',                                source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/upper-west-side-new-york-ny/apartments/',                 source: 'Zillow'        },
    { url: 'https://www.apartments.com/upper-west-side-new-york-ny/',                        source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/upper-west-side',         source: 'Zumper'        },
  ],
  'Harlem': [
    { url: 'https://streeteasy.com/for-rent/harlem',                                         source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/harlem-new-york-ny/apartments/',                          source: 'Zillow'        },
    { url: 'https://www.apartments.com/harlem-new-york-ny/',                                 source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/harlem',                  source: 'Zumper'        },
  ],
  'Washington Heights': [
    { url: 'https://streeteasy.com/for-rent/washington-heights',                             source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/washington-heights-new-york-ny/apartments/',              source: 'Zillow'        },
    { url: 'https://www.apartments.com/washington-heights-new-york-ny/',                     source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/washington-heights',      source: 'Zumper'        },
  ],

  // ── Brooklyn ───────────────────────────────────────────────────────────
  'Downtown Brooklyn': [
    { url: 'https://streeteasy.com/for-rent/downtown-brooklyn',                              source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/downtown-brooklyn-new-york-ny/apartments/',               source: 'Zillow'        },
    { url: 'https://www.apartments.com/downtown-brooklyn-new-york-ny/',                      source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/downtown-brooklyn',       source: 'Zumper'        },
  ],
  'Williamsburg': [
    { url: 'https://streeteasy.com/for-rent/williamsburg',                                   source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/williamsburg-brooklyn-new-york-ny/apartments/',           source: 'Zillow'        },
    { url: 'https://www.apartments.com/williamsburg-brooklyn-new-york-ny/',                  source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/williamsburg',            source: 'Zumper'        },
  ],
  'DUMBO': [
    { url: 'https://streeteasy.com/for-rent/dumbo',                                          source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/dumbo-brooklyn-new-york-ny/apartments/',                  source: 'Zillow'        },
    { url: 'https://www.apartments.com/dumbo-brooklyn-new-york-ny/',                         source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/dumbo',                   source: 'Zumper'        },
  ],
  'Park Slope': [
    { url: 'https://streeteasy.com/for-rent/park-slope',                                     source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/park-slope-brooklyn-new-york-ny/apartments/',             source: 'Zillow'        },
    { url: 'https://www.apartments.com/park-slope-brooklyn-new-york-ny/',                    source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/park-slope',              source: 'Zumper'        },
  ],
  'Cobble Hill': [
    { url: 'https://streeteasy.com/for-rent/cobble-hill',                                    source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/cobble-hill-brooklyn-new-york-ny/apartments/',            source: 'Zillow'        },
    { url: 'https://www.apartments.com/cobble-hill-brooklyn-new-york-ny/',                   source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/cobble-hill',             source: 'Zumper'        },
  ],
  'Brooklyn Heights': [
    { url: 'https://streeteasy.com/for-rent/brooklyn-heights',                               source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/brooklyn-heights-brooklyn-new-york-ny/apartments/',       source: 'Zillow'        },
    { url: 'https://www.apartments.com/brooklyn-heights-brooklyn-new-york-ny/',              source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/brooklyn-heights',        source: 'Zumper'        },
  ],
  'Bushwick': [
    { url: 'https://streeteasy.com/for-rent/bushwick',                                       source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/bushwick-brooklyn-new-york-ny/apartments/',               source: 'Zillow'        },
    { url: 'https://www.apartments.com/bushwick-brooklyn-new-york-ny/',                      source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/bushwick',                source: 'Zumper'        },
  ],
  'Crown Heights': [
    { url: 'https://streeteasy.com/for-rent/crown-heights',                                  source: 'StreetEasy'    },
    { url: 'https://www.zillow.com/crown-heights-brooklyn-new-york-ny/apartments/',          source: 'Zillow'        },
    { url: 'https://www.apartments.com/crown-heights-brooklyn-new-york-ny/',                 source: 'Apartments.com'},
    { url: 'https://www.zumper.com/apartments-for-rent/new-york-ny/crown-heights',           source: 'Zumper'        },
  ],
};

const BEDS_LABEL = {
  'Studio': 'Studio', '1BR': '1-bedroom', '2BR': '2-bedroom', '3BR+': '3-bedroom',
};

async function generateListingDetails(neighborhoods, bedrooms, bathrooms, rentMin, rentMax) {
  let budgetStr = 'market rate';
  if (rentMin && rentMax) budgetStr = `$${Number(rentMin).toLocaleString()}–$${Number(rentMax).toLocaleString()}/month`;
  else if (rentMax)       budgetStr = `up to $${Number(rentMax).toLocaleString()}/month`;
  else if (rentMin)       budgetStr = `from $${Number(rentMin).toLocaleString()}/month`;

  const bedsLabel  = BEDS_LABEL[bedrooms] || '1-bedroom';
  const bathsLabel = bathrooms ? `, ${bathrooms}` : '';

  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: 'Return ONLY a valid JSON array. No markdown, no explanation.' },
      {
        role: 'user',
        content: `Generate 2 realistic NYC apartment listings for EACH of these neighborhoods: ${neighborhoods.join(', ')}.
Specs: ${bedsLabel}${bathsLabel}, budget ${budgetStr}.
Use real street names for each neighborhood. Match price to budget.
Return a flat JSON array of ${neighborhoods.length * 2} objects:
[{"neighborhood":"West Village","address":"145 Charles St, New York, NY 10014","price":"$3,450/mo","beds":"1bd","baths":"1ba"}]`,
      },
    ],
    temperature: 0.35,
    max_tokens: 900,
  });

  const text  = response.choices[0]?.message?.content || '';
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return [];

  try { return JSON.parse(match[0]); } catch { return []; }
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
      ? neighborhoods.slice(0, 10)
      : ['West Village', 'East Village'];

    const details = await generateListingDetails(targets, bedrooms, bathrooms, rentMin, rentMax);

    // Group Groq-generated details by neighborhood
    const byNeighborhood = {};
    for (const d of details) {
      if (!byNeighborhood[d.neighborhood]) byNeighborhood[d.neighborhood] = [];
      byNeighborhood[d.neighborhood].push(d);
    }

    // Build listings — 2 per neighborhood with real source URLs
    const listings = [];
    for (const neighborhood of targets) {
      const urls  = (NEIGHBORHOOD_URLS[neighborhood] || []).slice(0, 2);
      const deets = byNeighborhood[neighborhood] || [];

      urls.forEach((urlEntry, i) => {
        const detail = deets[i] || deets[0];
        listings.push({
          address:   detail?.address || `${neighborhood}, New York, NY`,
          price:     detail?.price   || '$3,000/mo',
          beds:      detail?.beds    || null,
          baths:     detail?.baths   || null,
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
