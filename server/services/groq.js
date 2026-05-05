const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are a neighborhood vibe analyst who writes like a local friend texting insider knowledge.
Generate a JSON report with EXACTLY this structure — no extra fields, no markdown, raw JSON only:

{
  "vibeSummary": "2-3 sentences, conversational, like texting a friend. Be specific and honest.",
  "vibeScore": <integer 0-100>,
  "nearbyGrocery": [
    { "name": "<store name>", "distance": "<X.X mi>", "walkTime": "<N min>", "address": "<full street address>" },
    { "name": "<store name>", "distance": "<X.X mi>", "walkTime": "<N min>", "address": "<full street address>" },
    { "name": "<store name>", "distance": "<X.X mi>", "walkTime": "<N min>", "address": "<full street address>" }
  ],
  "nearbyNightlife": [
    { "name": "<bar/club name>", "vibe": "<3-5 word vibe tag>", "address": "<full street address or empty string>" },
    { "name": "<bar/club name>", "vibe": "<3-5 word vibe tag>", "address": "<full street address or empty string>" },
    { "name": "<bar/club name>", "vibe": "<3-5 word vibe tag>", "address": "<full street address or empty string>" }
  ],
  "categories": {
    "schools": { "rating": <0-100>, "description": "<one punchy sentence about school quality/options>" },
    "crime": { "rating": <0-100>, "description": "<one honest sentence about safety — higher = safer>" },
    "grocery": { "rating": <0-100>, "description": "<one sentence about grocery access and options>" },
    "parking": { "rating": <0-100>, "description": "<one sentence about street parking and garages>" },
    "nightlife": { "rating": <0-100>, "description": "<one punchy sentence about bars/clubs/late night>" },
    "transit": { "rating": <0-100>, "description": "<one sentence about buses, trains, subway>" },
    "traffic": { "rating": <0-100>, "description": "<one sentence about driving/commute — higher = less traffic>" }
  },
  "nearestAirport": { "name": "<full airport name>", "code": "<IATA code>", "distance": "<X mi>", "driveTime": "<N min drive>" },
  "hiddenGem": "<one unexpected/specific thing locals know about>"
}

Rules:
- vibeScore = average of all seven category ratings, rounded
- For crime rating: 90 = very safe, 50 = average, 20 = high crime. Be honest.
- For traffic rating: 90 = easy driving, 50 = moderate, 20 = gridlock hell. Be honest.
- nearbyGrocery: use GROCERY SEARCH RESULTS to identify real chain stores. Prefer recognized chains over bodegas/delis/corner stores. Chain reference by region — National: Walmart/Walmart Neighborhood Market, Sam's Club, Costco, BJ's, Target, ALDI, Lidl, Whole Foods, Trader Joe's, Amazon Fresh, Sprouts, Save A Lot, Grocery Outlet. Kroger family: Kroger, Ralphs, Harris Teeter, King Soopers, Fred Meyer, Dillons, Mariano's, Food 4 Less. Albertsons family: Albertsons, Safeway, Acme, Jewel-Osco, Vons, Shaw's, Tom Thumb, Randalls. Ahold Delhaize: Stop & Shop, Food Lion, Giant, Hannaford. Northeast/NYC: ShopRite, Wegmans, Market Basket, Price Chopper, Tops, Key Food, Morton Williams, Food Bazaar, C-Town, Western Beef, Associated Supermarkets, Fairway, Met Foodmarkets, Gristedes. Southeast: Publix, Winn-Dixie, Food City, Ingles. Texas: H-E-B, Central Market. Midwest: Hy-Vee, Meijer, Schnucks, Festival Foods, Cub Foods. West: WinCo, Stater Bros, Raley's, Smart & Final, Save Mart. Ethnic/international: H Mart, 99 Ranch Market, Patel Brothers, Bravo, Compare Foods. Kosher (Brooklyn/Queens/Five Towns/NJ/Westchester): Seasons Kosher, Gourmet Glatt, Evergreen Kosher Market, Moisha's Supermarket. List 3 closest with realistic distance and walk time
- nearbyNightlife: use NIGHTLIFE SEARCH RESULTS first. If fewer than 3 real venues appear there, fill remaining slots with well-known local bars/lounges from training knowledge for this exact neighborhood. Every slot MUST have a real non-empty name. Address must come from search results exactly as written, or "" if not found — never fabricate a street number.
- nearestAirport: the single closest commercial airport with realistic drive time
- descriptions are specific, not generic ("good schools" is bad, "the local PS 321 is one of the top-rated in the district" is good)
- if data is sparse, make educated inferences based on the city/neighborhood
- output ONLY the JSON object, nothing else`;

function buildPrompt(address, searchResults) {
  const mainSnippets = [
    ...searchResults.general,
    ...(searchResults.commute || searchResults.nightlifeFood || []),
    ...searchResults.safetyTransit,
  ]
    .map((r) => `[${r.title}]\n${r.snippet.slice(0, 300)}`)
    .join('\n\n');

  const grocerySnippets = (searchResults.grocery || [])
    .map((r) => `[${r.title}]\n${r.snippet.slice(0, 400)}`)
    .join('\n\n');

  const nightlifeSnippets = (searchResults.nightlife || [])
    .map((r) => `[${r.title}]\n${r.snippet.slice(0, 400)}`)
    .join('\n\n');

  return `Address: ${address}

SEARCH RESULTS:
${mainSnippets}

GROCERY SEARCH RESULTS — two searches merged (proximity + chain-name focused). Use these to identify real chain stores near the address. Prefer national/regional chains over bodegas. Include address if found, otherwise estimate based on known chain locations:
${grocerySnippets || 'No specific grocery data found — use training knowledge of chain locations for this neighborhood.'}

NIGHTLIFE SEARCH RESULTS — use these for nearbyNightlife. Prioritize venues named here. Supplement with well-known local venues from training knowledge if fewer than 3 appear. Every entry must have a real name. Copy addresses exactly; use "" if not in results:
${nightlifeSnippets || 'No specific nightlife data found — use well-known local venues from training knowledge only.'}

Generate the neighborhood vibe report JSON for this address.`;
}

async function* streamReport(address, searchResults) {
  const prompt = buildPrompt(address, searchResults);

  const stream = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    stream: true,
    temperature: 0.7,
    max_tokens: 1400,
  });

  let accumulated = '';
  let inSummary = false;
  let summaryDone = false;
  let pendingBuffer = '';

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    accumulated += content;

    if (!summaryDone) {
      pendingBuffer += content;

      if (!inSummary) {
        // Look for the vibeSummary value start
        const marker = '"vibeSummary":';
        const idx = pendingBuffer.indexOf(marker);
        if (idx !== -1) {
          const afterKey = pendingBuffer.slice(idx + marker.length);
          const quoteIdx = afterKey.indexOf('"');
          if (quoteIdx !== -1) {
            inSummary = true;
            pendingBuffer = afterKey.slice(quoteIdx + 1);
          }
        }
      }

      if (inSummary && !summaryDone) {
        // Scan for unescaped closing quote
        let i = 0;
        let emitUpTo = pendingBuffer.length;
        let done = false;

        while (i < pendingBuffer.length) {
          if (pendingBuffer[i] === '\\') {
            i += 2;
          } else if (pendingBuffer[i] === '"') {
            emitUpTo = i;
            done = true;
            summaryDone = true;
            break;
          } else {
            i++;
          }
        }

        const toEmit = done
          ? pendingBuffer.slice(0, emitUpTo)
          : pendingBuffer.slice(0, -1); // keep last char in case escape spans chunks

        if (toEmit) {
          yield { type: 'summary_chunk', text: toEmit };
        }

        pendingBuffer = done ? '' : pendingBuffer.slice(-1);
      }
    }
  }

  // Parse full report
  try {
    const jsonMatch = accumulated.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    const report = JSON.parse(jsonMatch[0]);
    // Ensure vibeScore is computed correctly
    if (!report.vibeScore && report.categories) {
      const cats = Object.values(report.categories);
      report.vibeScore = Math.round(
        cats.reduce((sum, c) => sum + c.rating, 0) / cats.length
      );
    }
    yield { type: 'report', data: report };
  } catch (err) {
    yield { type: 'error', message: 'Failed to parse report. Please try again.' };
  }
}

const RENTAL_PROMPT = `You are a real estate expert. Output ONLY a raw JSON object, no markdown, no explanation.

Schema:
{"avgRent":{"studio":"$X,XXX/mo","oneBed":"$X,XXX/mo","twoBed":"$X,XXX/mo","threeBed":"$X,XXX/mo"},"requiredDocs":[{"doc":"name","note":"brief note"},{"doc":"name","note":"brief note"},{"doc":"name","note":"brief note"},{"doc":"name","note":"brief note"},{"doc":"name","note":"brief note"}],"rentalProcess":[{"step":1,"title":"title","detail":"1 sentence"},{"step":2,"title":"title","detail":"1 sentence"},{"step":3,"title":"title","detail":"1 sentence"},{"step":4,"title":"title","detail":"1 sentence"},{"step":5,"title":"title","detail":"1 sentence"}],"fees":{"securityDeposit":"local rule","brokerFee":"local norm","applicationFee":"range","firstMonth":"when due"},"requirements":{"creditScore":"minimum","incomeRatio":"rule","rentersInsurance":"required/recommended"},"marketTrend":"Rising|Stable|Declining","localTips":"2 sentences of specific local tips"}

ACCURACY RULES — non-negotiable:
- avgRent must come from the search results for this specific neighborhood. If no data, use a realistic range with a tilde (~).
- securityDeposit must reflect the actual state law cap (e.g. NY = 1 month, CA = 2 months, etc.)
- brokerFee must reflect local norms (e.g. NYC = historically 1 month but FARE Act shifted to landlord-paid; Boston = 1 month tenant-paid; most other cities = none)
- incomeRatio must be the real local standard (NYC = 40x, most US cities = 3x monthly)
- requiredDocs must reflect state-specific tenant screening laws — some states ban income-to-rent ratios, SSN requirements, etc.
- marketTrend must be based on search result data, not a guess
- localTips must be hyper-specific to this city/neighborhood — real insider info, not generic advice
- NEVER invent numbers. If uncertain, show a range.`;

async function getRentalReport(address, searchResults) {
  const snippets = [
    ...(searchResults.prices || []),
    ...(searchResults.process || []),
    ...(searchResults.docs || []),
  ].map((r) => `[${r.title}]\n${r.snippet.slice(0, 300)}`).join('\n\n');

  const prompt = `Address: ${address}\n\nSEARCH RESULTS:\n${snippets}\n\nGenerate the rental report JSON.`;

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: RENTAL_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.4,
    max_tokens: 2500,
  });

  const text = response.choices[0]?.message?.content || '';
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('No JSON in rental response');
  return JSON.parse(match[0]);
}

function clampInt(v, fallback = 50) {
  const n = parseInt(v, 10);
  return isNaN(n) ? fallback : Math.min(100, Math.max(0, n));
}

async function quickScore(address) {
  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: 'Return ONLY valid JSON. No markdown, no explanation, nothing else.' },
      { role: 'user', content: `Rate this NYC address across every dimension (0-100 each, higher = better; for crime: higher = safer; for traffic: higher = less congestion): ${address}\n\nReturn exactly: {"vibeScore":<int>,"schools":<int>,"crime":<int>,"grocery":<int>,"parking":<int>,"nightlife":<int>,"transit":<int>,"traffic":<int>,"airportMinutes":<int>}` },
    ],
    temperature: 0.25,
    max_tokens: 100,
  });
  const text = response.choices[0]?.message?.content || '';
  const match = text.match(/\{[\s\S]*?\}/);
  if (!match) throw new Error('No JSON in quick-score response');
  const p = JSON.parse(match[0]);
  return {
    score: clampInt(p.vibeScore, 55),
    categories: {
      schools:   clampInt(p.schools,   55),
      crime:     clampInt(p.crime,     55),
      grocery:   clampInt(p.grocery,   55),
      parking:   clampInt(p.parking,   55),
      nightlife: clampInt(p.nightlife, 55),
      transit:   clampInt(p.transit,   55),
      traffic:   clampInt(p.traffic,   55),
    },
    airportMinutes: Math.max(5, parseInt(p.airportMinutes, 10) || 35),
  };
}

module.exports = { streamReport, getRentalReport, quickScore };
