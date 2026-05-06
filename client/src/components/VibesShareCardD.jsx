// src/components/VibesShareCardD.jsx
//
// Drop-in shareable Vibes score card — Wrapped-style design (Option D).
// Pure React, no external deps. Works in any Vite + React project.
//
// Usage:
//   <VibesShareCardD
//     ref={cardRef}
//     score={82}
//     address="104 2nd Ave"
//     city="Passaic, NJ"
//     percentile={82}
//     safety={87}
//     quiet={79}
//     charm={83}
//   />
//
// The `ref` is what html-to-image uses to convert the card to a PNG.
// All props except `score` and `address` are optional — sensible fallbacks.

import React, { forwardRef } from 'react';

// === TIER LOGIC ===
// Single source of truth — kept in this file so the component is self-contained
// and you can drop it in without setting up a separate utils file.
function getTier(score) {
  if (score >= 85) {
    return {
      emoji: '✨',
      label: 'Certified vibes',
      gradient: 'linear-gradient(135deg, #c9b81f 0%, #1d9e75 45%, #0f6e56 100%)',
    };
  }
  if (score >= 70) {
    return {
      emoji: '🌿',
      label: 'Great vibes',
      gradient: 'linear-gradient(135deg, #7fb539 0%, #1d9e75 50%, #0f6e56 100%)',
    };
  }
  if (score >= 55) {
    return {
      emoji: '☀️',
      label: 'Solid vibes',
      gradient: 'linear-gradient(135deg, #ef9f27 0%, #ba7517 60%, #6e3f0a 100%)',
    };
  }
  if (score >= 40) {
    return {
      emoji: '🌤️',
      label: 'Mixed vibes',
      gradient: 'linear-gradient(135deg, #d85a30 0%, #993c1d 60%, #5a1f0e 100%)',
    };
  }
  return {
    emoji: '🌧️',
    label: 'Send help',
    gradient: 'linear-gradient(135deg, #a32d2d 0%, #791f1f 60%, #3d0f0f 100%)',
  };
}

// Native dimensions: 1080×1920 (9:16 — Instagram Story / TikTok / Twitter portrait).
// We render at native size and scale via CSS transform so the exported PNG is crisp.
const NATIVE_W = 1080;
const NATIVE_H = 1920;

function shortUrl(url = '') {
  return url.replace(/^https?:\/\//, '').replace(/\?.*$/, '');
}

export const VibesShareCardD = forwardRef(function VibesShareCardD(
  {
    score,
    address,
    city = '',
    percentile,
    safety,
    quiet,
    charm,
    transit,
    nightlife,
    schools,
    shareUrl = '',
    displayWidth = 360,
  },
  ref
) {
  const tier = getTier(score);
  const scale = displayWidth / NATIVE_W;

  // Pick 3 most relevant sub-metrics to display
  const allMetrics = [
    { label: 'Safety',    value: safety },
    { label: 'Nightlife', value: nightlife },
    { label: 'Transit',   value: transit },
    { label: 'Schools',   value: schools },
    { label: 'Quiet',     value: quiet },
    { label: 'Charm',     value: charm },
  ].filter(m => m.value !== undefined);
  const displayMetrics = allMetrics.slice(0, 3);

  return (
    <div
      style={{
        width: NATIVE_W * scale,
        height: NATIVE_H * scale,
        position: 'relative',
      }}
    >
      <div
        ref={ref}
        style={{
          width: NATIVE_W,
          height: NATIVE_H,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'absolute',
          top: 0,
          left: 0,
          borderRadius: 48,
          overflow: 'hidden',
          background: tier.gradient,
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          color: '#fff',
          boxSizing: 'border-box',
        }}
      >
        {/* Decorative orbs */}
        <div
          style={{
            position: 'absolute',
            top: 120,
            right: -180,
            width: 520,
            height: 520,
            borderRadius: '50%',
            background: 'rgba(245, 196, 179, 0.35)',
            filter: 'blur(60px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 380,
            left: -200,
            width: 460,
            height: 460,
            borderRadius: '50%',
            background: 'rgba(201, 184, 31, 0.45)',
            filter: 'blur(60px)',
          }}
        />

        {/* Content */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '80px 72px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#fff' }} />
            <span
              style={{
                fontSize: 28,
                fontWeight: 600,
                letterSpacing: 4,
                textTransform: 'uppercase',
              }}
            >
              Vibes
            </span>
          </div>

          {/* Hero block */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <div style={{ fontSize: 36, opacity: 0.85, marginBottom: 24 }}>
              {city ? `${city.split(',')[0]} block scored` : 'This block scored'}
            </div>

            <div
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: 520,
                fontWeight: 500,
                lineHeight: 0.85,
                letterSpacing: -24,
              }}
            >
              {score}
            </div>

            <div
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                fontSize: 76,
                marginTop: 32,
              }}
            >
              — {tier.label} {tier.emoji}
            </div>

            {percentile !== undefined && city && (
              <div
                style={{
                  fontSize: 32,
                  opacity: 0.85,
                  marginTop: 32,
                  lineHeight: 1.4,
                  maxWidth: 720,
                }}
              >
                that's better than {percentile}% of blocks in {city}
              </div>
            )}
          </div>

          {/* Submetric tiles */}
          {displayMetrics.length > 0 && (
            <div style={{ display: 'flex', gap: 18, marginBottom: 40 }}>
              {displayMetrics.map(m => (
                <div
                  key={m.label}
                  style={{
                    flex: 1,
                    background: 'rgba(255,255,255,0.18)',
                    padding: '28px 32px',
                    borderRadius: 28,
                  }}
                >
                  <div style={{ fontSize: 22, opacity: 0.8, textTransform: 'uppercase', letterSpacing: 2 }}>
                    {m.label}
                  </div>
                  <div style={{ fontSize: 56, fontWeight: 600, marginTop: 4 }}>{m.value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Footer — address + share URL */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 26, opacity: 0.75, textAlign: 'center' }}>
              {address}{city ? ` · ${city}` : ''}
            </div>
            <div style={{
              fontSize: 22,
              background: 'rgba(255,255,255,0.15)',
              padding: '14px 32px',
              borderRadius: 999,
              letterSpacing: 1,
            }}>
              {shareUrl ? shortUrl(shareUrl) : 'vryfidvibes.com'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
