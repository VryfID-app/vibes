// No new npm dependencies — uses native fetch and existing project patterns.
// Uses inline styles to match existing codebase (Tailwind not installed in this project).
// Requires: VITE_APIFY_TOKEN env var for Apify, VITE_FIREBASE_* for Firestore (optional).

import { useState, useCallback, useRef, useEffect } from 'react';
import { fetchListings } from '../services/apifyService';
import { savePreferences } from '../firebase';

const NEIGHBORHOODS = [
  'FiDi', 'West Village', 'Lower East Side', 'East Village',
  'Midtown', 'Upper West Side', 'Downtown Brooklyn',
];

const BEDROOMS = ['Studio', '1BR', '2BR', '3BR+'];

const TIMELINES = ['ASAP', '1 month', '2–3 months', 'Flexible'];

const PRIORITIES = [
  'Nightlife', 'Quiet/Residential', 'Transit Access', 'Parks/Outdoors',
  'Food Scene', 'Family Friendly', 'Pet Friendly', 'Young Professionals',
];

// Tied directly to existing Vibes scoring categories + airport data
const MUST_HAVES = [
  { id: 'grocery',   emoji: '🛒', label: 'Near Grocery',      cat: 'grocery',   min: 62 },
  { id: 'nightlife', emoji: '🍸', label: 'Active Nightlife',   cat: 'nightlife', min: 62 },
  { id: 'transit',   emoji: '🚇', label: 'Great Transit',      cat: 'transit',   min: 65 },
  { id: 'traffic',   emoji: '🚗', label: 'Low Traffic',        cat: 'traffic',   min: 65 },
  { id: 'airport',   emoji: '✈️', label: 'Airport < 40 min',   cat: null,        maxMins: 40 },
  { id: 'safety',    emoji: '🔒', label: 'Safe Neighborhood',  cat: 'crime',     min: 65 },
  { id: 'schools',   emoji: '🏫', label: 'Good Schools',       cat: 'schools',   min: 65 },
  { id: 'parking',   emoji: '🅿️', label: 'Easy Parking',       cat: 'parking',   min: 62 },
];

function checkMustHave(item, scoreData) {
  if (!scoreData) return null; // still loading
  if (item.id === 'airport') {
    return (scoreData.airportMinutes ?? 99) <= item.maxMins;
  }
  const val = scoreData.categories?.[item.cat];
  return val != null ? val >= item.min : null;
}

function scoreBadgeStyle(score) {
  if (score == null) return { background: '#F9E7CD', color: '#6B7F7C' };
  if (score >= 80) return { background: 'rgba(16,185,129,0.12)', color: '#047857', border: '1.5px solid rgba(16,185,129,0.3)' };
  if (score >= 60) return { background: 'rgba(110,231,183,0.2)', color: '#059669', border: '1.5px solid rgba(110,231,183,0.4)' };
  if (score >= 40) return { background: 'rgba(251,191,36,0.15)', color: '#B45309', border: '1.5px solid rgba(251,191,36,0.35)' };
  return { background: 'rgba(239,68,68,0.1)', color: '#991B1B', border: '1.5px solid rgba(239,68,68,0.25)' };
}

function SkeletonListingCard() {
  return (
    <div style={s.listingCard}>
      <div className="skeleton" style={{ width: '100%', height: '160px', borderRadius: '12px 12px 0 0' }} />
      <div style={{ padding: '16px 18px 14px' }}>
        <div className="skeleton" style={{ width: '70%', height: '13px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ width: '45%', height: '22px', marginBottom: '12px' }} />
        <div style={{ display: 'flex', gap: '6px' }}>
          <div className="skeleton" style={{ width: '48px', height: '24px', borderRadius: '999px' }} />
          <div className="skeleton" style={{ width: '48px', height: '24px', borderRadius: '999px' }} />
          <div className="skeleton" style={{ width: '72px', height: '24px', borderRadius: '999px' }} />
        </div>
      </div>
      <div style={{ padding: '0 18px 14px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {[0,1,2].map(i => (
          <div key={i} className="skeleton" style={{ width: '90px', height: '26px', borderRadius: '10px' }} />
        ))}
      </div>
      <div style={{ borderTop: '1px solid rgba(12,60,56,0.07)', padding: '12px 18px', display: 'flex', justifyContent: 'space-between' }}>
        <div className="skeleton" style={{ width: '80px', height: '14px' }} />
        <div className="skeleton" style={{ width: '90px', height: '26px', borderRadius: '999px' }} />
      </div>
    </div>
  );
}

function MustHaveIndicator({ item, scoreData, loading }) {
  const passes = checkMustHave(item, scoreData);

  if (loading || passes === null) {
    return (
      <div style={{ ...s.mhChip, background: '#F9E7CD', color: '#8FA29F' }}>
        <span style={s.mhEmoji}>{item.emoji}</span>
        <span style={{ opacity: 0.55 }}>…</span>
      </div>
    );
  }

  return (
    <div style={{
      ...s.mhChip,
      ...(passes ? s.mhPass : s.mhFail),
    }}>
      <span style={s.mhEmoji}>{item.emoji}</span>
      <span>{passes ? '✓' : '✗'} {item.label}</span>
    </div>
  );
}

function ListingCard({ listing, scoreData, scoreLoading, selectedMustHaves, onScoreClick }) {
  const score = scoreData?.score;
  const badgeStyle = scoreBadgeStyle(score);
  const activeMustHaves = MUST_HAVES.filter(m => selectedMustHaves.includes(m.id));

  return (
    <div style={s.listingCard} className="fade-up">
      {listing.imageUrl ? (
        <img
          src={listing.imageUrl}
          alt={listing.address}
          style={s.listingImg}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div style={s.listingImgPlaceholder}>
          <span style={{ fontSize: '32px' }}>🏠</span>
        </div>
      )}

      <div style={s.listingBody}>
        <div style={s.listingAddress}>{listing.address}</div>
        <div style={s.listingPrice}>{listing.price}</div>
        <div style={s.listingMeta}>
          {listing.beds && <span style={s.metaPill}>{listing.beds}</span>}
          {listing.baths && <span style={s.metaPill}>{listing.baths}</span>}
          <span style={{ ...s.metaPill, background: 'rgba(13,148,136,0.08)', color: '#0F766E', borderColor: 'rgba(13,148,136,0.2)' }}>
            {listing.source}
          </span>
        </div>
      </div>

      {/* Vibe must-have indicators — only shown when user selected must-haves */}
      {activeMustHaves.length > 0 && (
        <div style={s.mhRow}>
          {activeMustHaves.map(item => (
            <MustHaveIndicator
              key={item.id}
              item={item}
              scoreData={scoreData}
              loading={scoreLoading}
            />
          ))}
        </div>
      )}

      <div style={s.listingFooter}>
        <span style={{ ...s.viewBtn, opacity: 0.45, cursor: 'default' }}>
          {listing.source}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
          <button
            onClick={() => onScoreClick(listing.address)}
            style={{ ...s.scoreBadge, ...badgeStyle, minWidth: '90px', textAlign: 'center', cursor: 'pointer', border: badgeStyle.border || '1.5px solid transparent', fontFamily: 'inherit' }}
          >
            {scoreLoading ? (
              <span style={{ opacity: 0.5 }}>Scoring…</span>
            ) : score != null ? (
              <>✦ Vibe <strong>{score}</strong>/100</>
            ) : (
              <span style={{ opacity: 0.5 }}>Scoring…</span>
            )}
          </button>
          <a href="https://vryfid.com" target="_blank" rel="noreferrer" style={s.vryfidLink}>
            Powered by VryfID ↗
          </a>
        </div>
      </div>
    </div>
  );
}

export default function FindMyPlace({ onScoreClick }) {
  const [form, setForm] = useState({
    neighborhoods: [],
    bedrooms: '',
    budget: 3000,
    timeline: '',
    priorities: [],
    mustHaves: [],
    description: '',
  });
  const [phase, setPhase] = useState('form'); // form | loading | results | error
  const [listings, setListings] = useState([]);
  const [scores, setScores] = useState({});       // { address: { score, categories, airportMinutes } }
  const [scoreLoading, setScoreLoading] = useState({}); // { address: bool }
  const [errorMsg, setErrorMsg] = useState('');
  const topRef = useRef(null);

  useEffect(() => {
    if ((phase === 'results' || phase === 'loading') && topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [phase]);

  function toggleNeighborhood(n) {
    setForm(f => ({
      ...f,
      neighborhoods: f.neighborhoods.includes(n)
        ? f.neighborhoods.filter(x => x !== n)
        : [...f.neighborhoods, n],
    }));
  }

  function togglePriority(p) {
    setForm(f => {
      if (f.priorities.includes(p)) return { ...f, priorities: f.priorities.filter(x => x !== p) };
      if (f.priorities.length >= 3) return f;
      return { ...f, priorities: [...f.priorities, p] };
    });
  }

  function toggleMustHave(id) {
    setForm(f => ({
      ...f,
      mustHaves: f.mustHaves.includes(id)
        ? f.mustHaves.filter(x => x !== id)
        : [...f.mustHaves, id],
    }));
  }

  const fetchScore = useCallback(async (address) => {
    setScoreLoading(prev => ({ ...prev, [address]: true }));
    try {
      const res = await fetch('/api/quick-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address }),
      });
      if (!res.ok) throw new Error('failed');
      const data = await res.json();
      setScores(prev => ({ ...prev, [address]: data }));
    } catch {
      // badge shows N/A — non-fatal
    } finally {
      setScoreLoading(prev => ({ ...prev, [address]: false }));
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.neighborhoods.length) return alert('Pick at least one neighborhood.');
    if (!form.bedrooms) return alert('Pick a bedroom size.');

    setPhase('loading');
    setListings([]);
    setScores({});
    setScoreLoading({});
    setErrorMsg('');

    const sessionId = crypto.randomUUID();

    try {
      await savePreferences({ ...form, timestamp: new Date().toISOString(), sessionId });
    } catch {
      // Firebase stub — non-fatal
    }

    try {
      const results = await fetchListings(form);
      setListings(results);
      setPhase('results');
      results.forEach(l => fetchScore(l.address));
    } catch {
      setErrorMsg('Something went wrong fetching listings. Please try again.');
      setPhase('error');
    }
  }

  function handleReset() {
    setPhase('form');
    setListings([]);
    setScores({});
    setScoreLoading({});
    setErrorMsg('');
  }

  // ─── LOADING ────────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div style={s.wrap} ref={topRef}>
        <div style={s.loadingHeader} className="fade-up">
          <div style={s.loadingDot} className="pulse-dot" />
          <span style={s.loadingText}>Finding your vibe matches…</span>
        </div>
        <div style={s.cardGrid}>
          {[0,1,2,3,4].map(i => <SkeletonListingCard key={i} />)}
        </div>
      </div>
    );
  }

  // ─── ERROR ───────────────────────────────────────────────────────
  if (phase === 'error') {
    return (
      <div style={s.wrap}>
        <div style={s.errorBox} className="fade-up">
          <strong>Something went wrong</strong>
          <p style={{ marginTop: '8px', fontSize: '14px' }}>{errorMsg}</p>
          <button style={s.retryBtn} onClick={handleReset}>Try again</button>
        </div>
      </div>
    );
  }

  // ─── RESULTS ─────────────────────────────────────────────────────
  if (phase === 'results') {
    return (
      <div style={s.wrap} ref={topRef}>
        <div style={s.resultsHeader} className="fade-up">
          <div>
            <div style={s.resultsTitle}>✨ {listings.length} match{listings.length !== 1 ? 'es' : ''} found</div>
            <div style={s.resultsSub}>
              Vibe scores by{' '}
              <a href="https://vryfid.com" target="_blank" rel="noreferrer" style={{ color: '#0D9488', fontWeight: '700', textDecoration: 'none' }}>VryfID</a>
              {form.mustHaves.length > 0 && ` · checking ${form.mustHaves.length} requirement${form.mustHaves.length > 1 ? 's' : ''}`}
            </div>
          </div>
          <button style={s.searchAgainBtn} onClick={handleReset}>Search again</button>
        </div>

        <div style={s.cardGrid}>
          {listings.map(listing => (
            <ListingCard
              key={listing.address}
              listing={listing}
              scoreData={scores[listing.address]}
              scoreLoading={!!scoreLoading[listing.address]}
              selectedMustHaves={form.mustHaves}
              onScoreClick={onScoreClick}
            />
          ))}
        </div>
      </div>
    );
  }

  // ─── FORM ─────────────────────────────────────────────────────────
  return (
    <div style={s.wrap}>
      <div style={s.formHero} className="fade-up">
        <div style={s.formHeroBadge}>🏠 NYC Apartment Finder</div>
        <h2 style={s.formHeroTitle}>Find your NYC neighborhood.</h2>
        <p style={s.formHeroSub}>Tell us your vibe. We'll find the neighborhood made for you.</p>
      </div>

      <form onSubmit={handleSubmit} style={s.form}>

        {/* NEIGHBORHOODS */}
        <div style={s.section}>
          <div style={s.sectionLabel}>Neighborhoods</div>
          <div style={s.sectionSub}>Select all that work for you</div>
          <div style={s.neighborhoodGrid}>
            {NEIGHBORHOODS.map(n => {
              const active = form.neighborhoods.includes(n);
              return (
                <label key={n} style={{ ...s.checkLabel, ...(active ? s.checkLabelActive : {}) }}>
                  <input type="checkbox" checked={active} onChange={() => toggleNeighborhood(n)} style={{ display: 'none' }} />
                  <span style={{ ...s.checkBox, ...(active ? s.checkBoxActive : {}) }}>{active ? '✓' : ''}</span>
                  {n}
                </label>
              );
            })}
          </div>
        </div>

        {/* BEDROOMS */}
        <div style={s.section}>
          <div style={s.sectionLabel}>Bedrooms</div>
          <div style={s.pillRow}>
            {BEDROOMS.map(b => (
              <button
                key={b}
                type="button"
                style={{ ...s.pill, ...(form.bedrooms === b ? s.pillActive : {}) }}
                onClick={() => setForm(f => ({ ...f, bedrooms: b }))}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* BUDGET */}
        <div style={s.section}>
          <div style={s.sectionLabel}>
            Max monthly budget
            <span style={s.budgetDisplay}>
              {form.budget >= 10000 ? '$10,000+' : `$${form.budget.toLocaleString()}`}
            </span>
          </div>
          <div style={s.sliderWrap}>
            <span style={s.sliderLabel}>$1,500</span>
            <input
              type="range" min={1500} max={10000} step={500}
              value={form.budget}
              onChange={e => setForm(f => ({ ...f, budget: Number(e.target.value) }))}
              style={s.slider}
            />
            <span style={s.sliderLabel}>$10k+</span>
          </div>
          <div style={s.budgetTicks}>
            {[1500, 3000, 5000, 7500, 10000].map(v => (
              <span key={v} style={{ ...s.tick, ...(form.budget === v ? s.tickActive : {}) }}>
                {v >= 10000 ? '$10k+' : `$${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k`}
              </span>
            ))}
          </div>
        </div>

        {/* TIMELINE */}
        <div style={s.section}>
          <div style={s.sectionLabel}>Move-in timeline</div>
          <select
            value={form.timeline}
            onChange={e => setForm(f => ({ ...f, timeline: e.target.value }))}
            style={s.select}
          >
            <option value="">Select timeline…</option>
            {TIMELINES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* VIBE REQUIREMENTS — tied to existing Vibes scoring categories */}
        <div style={s.section}>
          <div style={s.sectionLabel}>
            Neighborhood requirements
            <span style={s.vibesPowered}>⚡ Powered by VryfID Vibes</span>
          </div>
          <div style={s.sectionSub}>
            These match our real scoring data — grocery distance, transit access, airport drive time, and more.
          </div>
          <div style={s.mustHaveGrid}>
            {MUST_HAVES.map(item => {
              const active = form.mustHaves.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleMustHave(item.id)}
                  style={{ ...s.mustHaveBtn, ...(active ? s.mustHaveBtnActive : {}) }}
                >
                  <span style={s.mustHaveIcon}>{item.emoji}</span>
                  <span style={s.mustHaveLabel}>{item.label}</span>
                  {active && <span style={s.mustHaveCheck}>✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* VIBE PRIORITIES */}
        <div style={s.section}>
          <div style={s.sectionLabel}>
            Vibe priorities
            <span style={s.priorityCount}>{form.priorities.length}/3</span>
          </div>
          <div style={s.sectionSub}>Pick up to 3 things that matter most</div>
          <div style={s.tagCloud}>
            {PRIORITIES.map(p => {
              const active = form.priorities.includes(p);
              const maxed = form.priorities.length >= 3 && !active;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePriority(p)}
                  disabled={maxed}
                  style={{ ...s.tag, ...(active ? s.tagActive : {}), ...(maxed ? s.tagDisabled : {}) }}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* DESCRIPTION */}
        <div style={s.section}>
          <div style={s.sectionLabel}>Describe your dream place</div>
          <textarea
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder={'e.g. "Looking for a quiet block with good light, close to the subway, dog-friendly preferred…"'}
            rows={3}
            maxLength={500}
            style={s.textarea}
          />
          <div style={s.charCount}>{form.description.length}/500</div>
        </div>

        {/* SUBMIT */}
        <button type="submit" style={s.submitBtn} className="lift">
          <span>🔍</span> Find My Place
          <span style={s.submitArrow}>→</span>
        </button>
      </form>
    </div>
  );
}

const s = {
  wrap: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    paddingBottom: '40px',
  },

  // ── Form hero ──────────────────────────────────────────────
  formHero: { textAlign: 'center', paddingTop: '32px', paddingBottom: '24px' },
  formHeroBadge: {
    display: 'inline-block',
    background: 'rgba(255,255,255,0.7)',
    color: '#0F766E',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '1px',
    padding: '7px 16px',
    borderRadius: '999px',
    marginBottom: '16px',
    border: '1px solid rgba(13,148,136,0.15)',
    backdropFilter: 'blur(6px)',
  },
  formHeroTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'clamp(36px, 6vw, 56px)',
    fontWeight: '900',
    color: '#0C3C38',
    letterSpacing: '-2px',
    marginBottom: '12px',
    lineHeight: 1.05,
  },
  formHeroSub: { fontSize: '16px', color: '#294D4A', lineHeight: 1.55 },

  // ── Form layout ────────────────────────────────────────────
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },

  section: {
    background: '#FFFFFF',
    border: '1.5px solid rgba(13,148,136,0.1)',
    borderRadius: '20px',
    padding: '22px 24px',
    boxShadow: '0 2px 12px rgba(12,60,56,0.05)',
  },
  sectionLabel: {
    fontSize: '13px',
    fontWeight: '800',
    color: '#0C3C38',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    flexWrap: 'wrap',
  },
  sectionSub: { fontSize: '13px', color: '#6B7F7C', marginBottom: '14px', lineHeight: 1.5 },

  // ── Neighborhoods ──────────────────────────────────────────
  neighborhoodGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))',
    gap: '8px',
    marginTop: '12px',
  },
  checkLabel: {
    display: 'flex', alignItems: 'center', gap: '9px',
    padding: '10px 14px', borderRadius: '12px',
    border: '1.5px solid rgba(13,148,136,0.12)',
    cursor: 'pointer', fontSize: '14px', color: '#294D4A',
    fontWeight: '500', background: '#FEFBF5', userSelect: 'none',
    transition: 'all 0.15s',
  },
  checkLabelActive: {
    border: '1.5px solid #0D9488',
    background: 'rgba(13,148,136,0.07)',
    color: '#0C3C38', fontWeight: '700',
  },
  checkBox: {
    width: '18px', height: '18px', borderRadius: '5px',
    border: '2px solid rgba(13,148,136,0.3)', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '900', color: 'transparent', transition: 'all 0.15s',
  },
  checkBoxActive: { background: '#0D9488', border: '2px solid #0D9488', color: '#FFFFFF' },

  // ── Bedrooms ───────────────────────────────────────────────
  pillRow: { display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '14px' },
  pill: {
    padding: '10px 22px', borderRadius: '999px',
    border: '1.5px solid rgba(13,148,136,0.18)',
    background: '#FEFBF5', color: '#294D4A',
    fontSize: '14px', fontWeight: '600', cursor: 'pointer',
    fontFamily: 'inherit', transition: 'all 0.15s',
  },
  pillActive: {
    background: '#0C3C38', color: '#FFFFFF',
    border: '1.5px solid #0C3C38',
    boxShadow: '0 4px 14px rgba(12,60,56,0.25)',
  },

  // ── Budget ─────────────────────────────────────────────────
  budgetDisplay: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '20px', fontWeight: '900', color: '#0D9488',
    letterSpacing: '-0.5px', fontStyle: 'italic',
  },
  sliderWrap: { display: 'flex', alignItems: 'center', gap: '12px', marginTop: '16px' },
  sliderLabel: { fontSize: '12px', color: '#6B7F7C', fontWeight: '600', whiteSpace: 'nowrap' },
  slider: { flex: 1, accentColor: '#0D9488', height: '4px', cursor: 'pointer' },
  budgetTicks: {
    display: 'flex', justifyContent: 'space-between',
    marginTop: '8px', paddingLeft: '36px', paddingRight: '40px',
  },
  tick: { fontSize: '11px', color: '#8FA29F', fontWeight: '500' },
  tickActive: { color: '#0D9488', fontWeight: '800' },

  // ── Timeline ───────────────────────────────────────────────
  select: {
    width: '100%', padding: '12px 16px', borderRadius: '12px',
    border: '1.5px solid rgba(13,148,136,0.18)',
    background: '#FEFBF5', color: '#0C3C38',
    fontSize: '15px', fontFamily: 'inherit', fontWeight: '500',
    cursor: 'pointer', marginTop: '12px', outline: 'none',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L6 7L11 1' stroke='%230C3C38' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center', paddingRight: '40px',
  },

  // ── Vibe Requirements (Must-Haves) ─────────────────────────
  vibesPowered: {
    fontSize: '10px', fontWeight: '700', letterSpacing: '0.05em',
    background: 'linear-gradient(135deg, #FF6B5B 0%, #FBBF24 100%)',
    WebkitBackgroundClip: 'text', backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textTransform: 'none',
  },
  mustHaveGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(168px, 1fr))',
    gap: '8px',
    marginTop: '2px',
  },
  mustHaveBtn: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '11px 14px', borderRadius: '13px',
    border: '1.5px solid rgba(13,148,136,0.14)',
    background: '#FEFBF5', cursor: 'pointer',
    fontFamily: 'inherit', transition: 'all 0.15s',
    textAlign: 'left', position: 'relative',
  },
  mustHaveBtnActive: {
    border: '1.5px solid #0D9488',
    background: 'rgba(13,148,136,0.07)',
    boxShadow: '0 2px 10px rgba(13,148,136,0.12)',
  },
  mustHaveIcon: { fontSize: '18px', flexShrink: 0 },
  mustHaveLabel: { fontSize: '13px', fontWeight: '600', color: '#0C3C38', flex: 1, lineHeight: 1.3 },
  mustHaveCheck: {
    fontSize: '10px', fontWeight: '900', color: '#0D9488',
    background: 'rgba(13,148,136,0.12)', borderRadius: '50%',
    width: '18px', height: '18px', display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },

  // ── Vibe Priorities ────────────────────────────────────────
  priorityCount: {
    background: 'rgba(251,191,36,0.15)', color: '#B45309',
    fontSize: '11px', fontWeight: '800',
    padding: '2px 9px', borderRadius: '999px', fontFamily: 'inherit',
  },
  tagCloud: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' },
  tag: {
    padding: '9px 16px', borderRadius: '999px',
    border: '1.5px solid rgba(13,148,136,0.15)',
    background: '#FEFBF5', color: '#294D4A',
    fontSize: '13px', fontWeight: '600',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
  },
  tagActive: {
    background: 'linear-gradient(135deg, #FF6B5B 0%, #FBBF24 100%)',
    color: '#FFFFFF', border: '1.5px solid transparent',
    boxShadow: '0 3px 10px rgba(255,107,91,0.3)',
  },
  tagDisabled: { opacity: 0.38, cursor: 'not-allowed' },

  // ── Description ────────────────────────────────────────────
  textarea: {
    width: '100%', padding: '14px 16px', borderRadius: '12px',
    border: '1.5px solid rgba(13,148,136,0.15)',
    background: '#FEFBF5', color: '#0C3C38',
    fontSize: '15px', fontFamily: 'inherit', lineHeight: 1.55,
    resize: 'vertical', outline: 'none', marginTop: '12px',
    transition: 'border-color 0.2s, box-shadow 0.2s', boxSizing: 'border-box',
  },
  charCount: { fontSize: '11px', color: '#8FA29F', textAlign: 'right', marginTop: '4px' },

  // ── Submit ─────────────────────────────────────────────────
  submitBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '10px',
    background: 'linear-gradient(135deg, #0C3C38 0%, #0F766E 100%)',
    color: '#FFFFFF', border: 'none', borderRadius: '18px',
    padding: '18px 32px', fontSize: '16px', fontWeight: '800',
    cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.2px',
    boxShadow: '0 8px 28px rgba(12,60,56,0.28)', marginTop: '8px', width: '100%',
  },
  submitArrow: { fontSize: '18px', fontWeight: '400', marginLeft: '4px' },

  // ── Loading ────────────────────────────────────────────────
  loadingHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '12px', padding: '28px 0 16px',
  },
  loadingDot: { width: '10px', height: '10px', borderRadius: '50%', background: '#10B981', flexShrink: 0 },
  loadingText: {
    fontSize: '18px', fontWeight: '700', color: '#0C3C38',
    fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
  },

  // ── Results ────────────────────────────────────────────────
  resultsHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '24px 0 8px', flexWrap: 'wrap', gap: '12px',
  },
  resultsTitle: {
    fontSize: '22px', fontWeight: '800', color: '#0C3C38',
    fontFamily: "'Playfair Display', Georgia, serif",
  },
  resultsSub: { fontSize: '13px', color: '#6B7F7C', marginTop: '2px' },
  searchAgainBtn: {
    background: '#FFFFFF', color: '#0F766E',
    border: '1.5px solid rgba(13,148,136,0.25)',
    padding: '10px 22px', borderRadius: '999px',
    fontWeight: '700', fontSize: '13px', cursor: 'pointer',
    fontFamily: 'inherit', boxShadow: '0 2px 8px rgba(12,60,56,0.07)',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },

  // ── Listing card ───────────────────────────────────────────
  listingCard: {
    background: '#FFFFFF',
    border: '1.5px solid rgba(13,148,136,0.1)',
    borderRadius: '20px', overflow: 'hidden',
    boxShadow: '0 4px 18px rgba(12,60,56,0.07)',
    display: 'flex', flexDirection: 'column',
  },
  listingImg: { width: '100%', height: '160px', objectFit: 'cover', display: 'block' },
  listingImgPlaceholder: {
    width: '100%', height: '160px',
    background: 'linear-gradient(135deg, #F9E7CD 0%, #ECFEFE 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  listingBody: { padding: '16px 18px 10px', flex: 1 },
  listingAddress: { fontSize: '14px', fontWeight: '700', color: '#0C3C38', lineHeight: 1.4, marginBottom: '6px' },
  listingPrice: {
    fontSize: '22px', fontWeight: '900', color: '#D97706',
    fontFamily: "'Playfair Display', Georgia, serif",
    letterSpacing: '-0.5px', marginBottom: '10px',
  },
  listingMeta: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  metaPill: {
    fontSize: '12px', fontWeight: '600', color: '#6B7F7C',
    background: '#F9E7CD', padding: '4px 10px', borderRadius: '999px',
    border: '1px solid rgba(12,60,56,0.08)',
  },

  // ── Must-have indicators on card ──
  mhRow: {
    display: 'flex', flexWrap: 'wrap', gap: '5px',
    padding: '8px 18px 10px',
    borderTop: '1px solid rgba(12,60,56,0.06)',
  },
  mhChip: {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    fontSize: '11px', fontWeight: '600',
    padding: '4px 9px', borderRadius: '8px',
    border: '1px solid transparent',
    whiteSpace: 'nowrap',
  },
  mhEmoji: { fontSize: '12px' },
  mhPass: {
    background: 'rgba(16,185,129,0.1)', color: '#047857',
    border: '1px solid rgba(16,185,129,0.25)',
  },
  mhFail: {
    background: 'rgba(251,191,36,0.12)', color: '#92400E',
    border: '1px solid rgba(251,191,36,0.3)',
  },

  // ── Card footer ────────────────────────────────────────────
  listingFooter: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 18px', borderTop: '1px solid rgba(12,60,56,0.07)', gap: '8px',
  },
  viewBtn: { fontSize: '12px', fontWeight: '700', color: '#0F766E', textDecoration: 'none', letterSpacing: '0.1px' },
  vryfidLink: { fontSize: '10px', fontWeight: '600', color: '#0D9488', textDecoration: 'none', letterSpacing: '0.04em', opacity: 0.75 },
  scoreBadge: {
    fontSize: '12px', fontWeight: '600',
    padding: '5px 12px', borderRadius: '999px',
    border: '1.5px solid transparent', whiteSpace: 'nowrap',
  },

  // ── Error ──────────────────────────────────────────────────
  errorBox: {
    background: '#FFF5F5', border: '1.5px solid #FCA5A5',
    borderRadius: '20px', padding: '28px', textAlign: 'center',
    color: '#991B1B', width: '100%', marginTop: '24px',
  },
  retryBtn: {
    marginTop: '16px',
    background: 'linear-gradient(135deg, #FF6B5B 0%, #EF4444 100%)',
    color: '#fff', border: 'none', padding: '12px 26px',
    borderRadius: '999px', fontWeight: '700', cursor: 'pointer',
    fontSize: '14px', fontFamily: 'inherit',
    boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
  },
};
