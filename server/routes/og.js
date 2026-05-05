const express = require('express');
const satori = require('satori').default;
const { Resvg } = require('@resvg/resvg-js');
const { readFileSync } = require('fs');
const { join } = require('path');

const router = express.Router();

let interFont;
let serifFont;

async function loadFonts() {
  if (interFont && serifFont) return;
  const fetch = require('node-fetch');

  // Inter Bold for UI text
  const cssRes = await fetch('https://fonts.googleapis.com/css2?family=Inter:wght@700&display=swap', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  });
  const css = await cssRes.text();
  const match = css.match(/src: url\(([^)]+\.ttf)\)/);
  const interUrl = match
    ? match[1]
    : 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf';
  const r1 = await fetch(interUrl);
  interFont = Buffer.from(await r1.arrayBuffer());

  // Playfair Display Bold for the big score number
  const css2Res = await fetch('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  });
  const css2 = await css2Res.text();
  const match2 = css2.match(/src: url\(([^)]+\.ttf)\)/);
  if (match2) {
    const r2 = await fetch(match2[1]);
    serifFont = Buffer.from(await r2.arrayBuffer());
  } else {
    serifFont = interFont;
  }
}

function getTier(score) {
  if (score >= 85) return { emoji: '\u2728', label: 'Certified vibes', gradient: ['#c9b81f', '#1d9e75', '#0f6e56'], orb1: 'rgba(245,196,179,0.35)', orb2: 'rgba(201,184,31,0.45)' };
  if (score >= 70) return { emoji: '\ud83c\udf3f', label: 'Great vibes', gradient: ['#7fb539', '#1d9e75', '#0f6e56'], orb1: 'rgba(245,196,179,0.35)', orb2: 'rgba(201,184,31,0.45)' };
  if (score >= 55) return { emoji: '\u2600\ufe0f', label: 'Solid vibes', gradient: ['#ef9f27', '#ba7517', '#6e3f0a'], orb1: 'rgba(239,159,39,0.3)', orb2: 'rgba(186,117,23,0.3)' };
  if (score >= 40) return { emoji: '\ud83c\udf24\ufe0f', label: 'Mixed vibes', gradient: ['#d85a30', '#993c1d', '#5a1f0e'], orb1: 'rgba(216,90,48,0.3)', orb2: 'rgba(153,60,29,0.3)' };
  return { emoji: '\ud83c\udf27\ufe0f', label: 'Send help', gradient: ['#a32d2d', '#791f1f', '#3d0f0f'], orb1: 'rgba(163,45,45,0.3)', orb2: 'rgba(121,31,31,0.3)' };
}

router.get('/og-image', async (req, res) => {
  try {
    const score = Math.min(100, Math.max(0, parseInt(req.query.score) || 0));
    const address = req.query.address || '';
    const city = req.query.city || '';
    const safety = req.query.safety ? parseInt(req.query.safety) : undefined;
    const quiet = req.query.quiet ? parseInt(req.query.quiet) : undefined;
    const charm = req.query.charm ? parseInt(req.query.charm) : undefined;
    const tier = getTier(score);

    await loadFonts();

    const submetrics = [
      safety !== undefined && { label: 'SAFETY', value: safety },
      quiet !== undefined && { label: 'QUIET', value: quiet },
      charm !== undefined && { label: 'CHARM', value: charm },
    ].filter(Boolean);

    const children = [
      // Decorative orb top-right
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute', top: -60, right: -80,
            width: 320, height: 320, borderRadius: '50%',
            background: tier.orb1,
          },
        },
      },
      // Decorative orb bottom-left
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute', bottom: -40, left: -100,
            width: 280, height: 280, borderRadius: '50%',
            background: tier.orb2,
          },
        },
      },
      // Content container
      {
        type: 'div',
        props: {
          style: {
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            width: '100%', height: '100%', padding: '48px 64px',
            position: 'relative',
          },
          children: [
            // Top: VIBES header
            {
              type: 'div',
              props: {
                style: { display: 'flex', alignItems: 'center', gap: 10 },
                children: [
                  { type: 'div', props: { style: { width: 12, height: 12, borderRadius: '50%', background: '#fff' } } },
                  { type: 'span', props: { style: { fontSize: 20, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', fontFamily: 'Inter' }, children: 'Vibes' } },
                ],
              },
            },
            // Middle: Score block
            {
              type: 'div',
              props: {
                style: { display: 'flex', alignItems: 'flex-end', gap: 40, marginTop: 8 },
                children: [
                  // Left side: city line + big number + tier
                  {
                    type: 'div',
                    props: {
                      style: { display: 'flex', flexDirection: 'column' },
                      children: [
                        { type: 'div', props: { style: { fontSize: 22, opacity: 0.85, fontFamily: 'Inter', marginBottom: 4 }, children: city ? `${city.split(',')[0]} block scored` : 'This block scored' } },
                        { type: 'div', props: { style: { fontFamily: 'Playfair Display', fontSize: 260, fontWeight: 700, lineHeight: 0.85, letterSpacing: -12, color: '#fff' }, children: String(score) } },
                        { type: 'div', props: { style: { fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 44, marginTop: 12 }, children: `\u2014 ${tier.label}` } },
                      ],
                    },
                  },
                  // Right side: submetrics stacked vertically
                  ...(submetrics.length > 0
                    ? [{
                        type: 'div',
                        props: {
                          style: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 },
                          children: submetrics.map((m) => ({
                            type: 'div',
                            props: {
                              style: {
                                background: 'rgba(255,255,255,0.18)',
                                padding: '14px 24px',
                                borderRadius: 16,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 16,
                                minWidth: 160,
                              },
                              children: [
                                { type: 'div', props: { style: { fontSize: 13, opacity: 0.8, textTransform: 'uppercase', letterSpacing: 2, fontFamily: 'Inter', width: 60 }, children: m.label } },
                                { type: 'div', props: { style: { fontSize: 32, fontWeight: 700, fontFamily: 'Playfair Display' }, children: String(m.value) } },
                              ],
                            },
                          })),
                        },
                      }]
                    : []),
                ],
              },
            },
            // Bottom: address footer
            {
              type: 'div',
              props: {
                style: { fontSize: 18, opacity: 0.8, fontFamily: 'Inter', textAlign: 'center' },
                children: `${address}${city ? ` \u00b7 ${city}` : ''} \u00b7 vryfidvibes.com`,
              },
            },
          ],
        },
      },
    ];

    const jsx = {
      type: 'div',
      props: {
        style: {
          width: 1200,
          height: 630,
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 32,
          background: `linear-gradient(135deg, ${tier.gradient[0]} 0%, ${tier.gradient[1]} 45%, ${tier.gradient[2]} 100%)`,
          color: '#fff',
          fontFamily: 'Inter',
        },
        children,
      },
    };

    const svg = await satori(jsx, {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: interFont, weight: 700, style: 'normal' },
        { name: 'Playfair Display', data: serifFont, weight: 700, style: 'normal' },
      ],
    });

    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
    const png = resvg.render().asPng();

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.send(png);
  } catch (err) {
    console.error('OG image error:', err);
    res.status(500).json({ error: 'Failed to generate image' });
  }
});

router.get('/share', (req, res) => {
  const { score, address, city, safety, quiet, charm, id } = req.query;
  const s = parseInt(score) || 0;
  const addr = (address || '').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const c = (city || '').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  const origin = `${req.protocol}://${req.get('host')}`;
  const ogImageParams = new URLSearchParams({ score: s, address: address || '' });
  if (city) ogImageParams.set('city', city);
  if (safety) ogImageParams.set('safety', safety);
  if (quiet) ogImageParams.set('quiet', quiet);
  if (charm) ogImageParams.set('charm', charm);
  const ogImageUrl = `${origin}/api/og-image?${ogImageParams.toString()}`;

  const spaUrl = id ? `${origin}/?id=${encodeURIComponent(id)}` : origin;
  const title = `${addr} scored ${s}/100 on Vibes`;
  const description = c ? `Check out the vibe report for ${addr} in ${c}` : `Check out the vibe report for ${addr}`;

  res.setHeader('Content-Type', 'text/html');
  res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${ogImageUrl}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${spaUrl}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${ogImageUrl}" />
  <meta http-equiv="refresh" content="0;url=${spaUrl}" />
</head>
<body>
  <p>Redirecting to <a href="${spaUrl}">your vibe report</a>...</p>
</body>
</html>`);
});

module.exports = router;
