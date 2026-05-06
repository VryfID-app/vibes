import { useState, useCallback, useRef, useEffect } from 'react';
import { fetchListings } from '../services/apifyService';
import { savePreferences } from '../firebase';

const MANHATTAN_HOODS = [
  'West Village', 'East Village', 'SoHo', 'Tribeca', 'FiDi',
  'Upper East Side', 'Upper West Side', 'Murray Hill', 'Chelsea',
  'Midtown', 'Harlem', 'Washington Heights', 'Lower East Side',
];

const BROOKLYN_HOODS = [
  'Williamsburg', 'DUMBO', 'Park Slope', 'Cobble Hill',
  'Brooklyn Heights', 'Bushwick', 'Crown Heights', 'Downtown Brooklyn',
];

const VIBES = [
  'Chill & residential', 'Nightlife & social', 'Young professional',
  'Artsy & creative', 'Family friendly', 'Foodie scene',
  'Quiet & safe', 'Trendy & walkable',
];

const PRIORITIES = [
  'Close to subway', 'Pet friendly', 'Doorman building', 'Outdoor space',
  'Gym in building', 'Laundry in unit', 'Parking', 'Views',
  'Near parks', 'Good schools',
];

function scoreBadgeStyle(score) {
  if (score == null) return { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)' };
  if (score >= 80) return { background: 'rgba(16,185,129,0.18)', color: '#34D399', border: '1px solid rgba(16,185,129,0.3)' };
  if (score >= 60) return { background: 'rgba(110,231,183,0.12)', color: '#6EE7B7', border: '1px solid rgba(110,231,183,0.22)' };
  if (score >= 40) return { background: 'rgba(251,191,36,0.13)', color: '#FCD34D', border: '1px solid rgba(251,191,36,0.28)' };
  return { background: 'rgba(239,68,68,0.1)', color: '#FCA5A5', border: '1px solid rgba(239,68,68,0.22)' };
}

function ChipGroup({ items, selected, onToggle, single = false }) {
  return (
    <div style={s.chipGroup}>
      {items.map(item => {
        const active = single ? selected === item : Array.isArray(selected) && selected.includes(item);
        return (
          <button
            key={item}
            type="button"
            onClick={() => onToggle(item)}
            style={{ ...s.chip, ...(active ? s.chipActive : {}) }}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}

function SectionLabel({ children, hint }) {
  return (
    <div style={s.sectionLabel}>
      <span>{children}</span>
      {hint && <span style={s.sectionHint}>{hint}</span>}
    </div>
  );
}

function Divider() {
  return <div style={s.divider} />;
}

const RENT_MIN = 500;
const RENT_MAX = 15000;
const RENT_STEP = 250;

function fmtRent(v) {
  if (v <= RENT_MIN) return 'Any min';
  if (v >= RENT_MAX) return 'No max';
  return `$${v.toLocaleString()}`;
}

function RangeSlider({ value, onChange }) {
  const { min, max } = value;
  const pct = v => ((v - RENT_MIN) / (RENT_MAX - RENT_MIN)) * 100;

  return (
    <>
      {/* Inject thumb styles once — inline styles can't target pseudo-elements */}
      <style>{`
        .vr-range { position:absolute; width:100%; height:100%; margin:0; padding:0;
          -webkit-appearance:none; appearance:none; background:none; outline:none; pointer-events:none; }
        .vr-range::-webkit-slider-thumb { -webkit-appearance:none; appearance:none;
          pointer-events:all; width:20px; height:20px; border-radius:50%;
          background:#0D9488; border:2.5px solid rgba(255,255,255,0.88);
          cursor:grab; box-shadow:0 2px 8px rgba(0,0,0,0.5); }
        .vr-range::-moz-range-thumb { pointer-events:all; width:20px; height:20px; border-radius:50%;
          background:#0D9488; border:2.5px solid rgba(255,255,255,0.88);
          cursor:grab; box-shadow:0 2px 8px rgba(0,0,0,0.5); border:none; }
        .vr-range::-webkit-slider-runnable-track { background:transparent; }
        .vr-range::-moz-range-track { background:transparent; }
      `}</style>

      {/* Price labels */}
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'14px' }}>
        <div>
          <div style={s.priceKey}>Min</div>
          <div style={s.priceVal}>{fmtRent(min)}</div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={s.priceKey}>Max</div>
          <div style={s.priceVal}>{fmtRent(max)}</div>
        </div>
      </div>

      {/* Track + dual thumbs */}
      <div style={{ position:'relative', height:'28px', display:'flex', alignItems:'center' }}>
        {/* Track background */}
        <div style={{ position:'absolute', width:'100%', height:'4px', background:'rgba(255,255,255,0.1)', borderRadius:'2px' }}>
          {/* Filled segment */}
          <div style={{
            position:'absolute',
            left:`${pct(min)}%`,
            width:`${pct(max) - pct(min)}%`,
            height:'100%',
            background:'#0D9488',
            borderRadius:'2px',
          }} />
        </div>

        {/* Min thumb */}
        <input
          type="range" className="vr-range"
          min={RENT_MIN} max={RENT_MAX} step={RENT_STEP}
          value={min}
          onChange={e => onChange({ min: Math.min(Number(e.target.value), max - RENT_STEP), max })}
        />
        {/* Max thumb */}
        <input
          type="range" className="vr-range"
          min={RENT_MIN} max={RENT_MAX} step={RENT_STEP}
          value={max}
          onChange={e => onChange({ min, max: Math.max(Number(e.target.value), min + RENT_STEP) })}
        />
      </div>

      {/* Tick labels */}
      <div style={{ display:'flex', justifyContent:'space-between', marginTop:'8px' }}>
        {[1000, 3000, 5000, 8000, 12000, 15000].map(v => (
          <span key={v} style={{ ...s.tick, ...(min <= v && v <= max ? s.tickOn : {}) }}>
            {v >= 15000 ? 'Any' : `$${v >= 1000 ? `${v/1000}k` : v}`}
          </span>
        ))}
      </div>
    </>
  );
}

function SkeletonCard() {
  return (
    <div style={s.card}>
      <div style={s.cardImgPlaceholder} />
      <div style={{ padding: '16px 18px 14px' }}>
        <div style={{ ...s.skeletonBlock, width: '65%', height: '13px', marginBottom: '10px' }} />
        <div style={{ ...s.skeletonBlock, width: '42%', height: '22px', marginBottom: '12px' }} />
        <div style={{ display: 'flex', gap: '6px' }}>
          <div style={{ ...s.skeletonBlock, width: '44px', height: '22px', borderRadius: '999px' }} />
          <div style={{ ...s.skeletonBlock, width: '52px', height: '22px', borderRadius: '999px' }} />
        </div>
      </div>
    </div>
  );
}

function scoreCtaStyle(score) {
  if (score == null) return {
    background: 'linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)',
    color: '#fff',
    boxShadow: '0 4px 16px rgba(13,148,136,0.45)',
  };
  if (score >= 80) return {
    background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
    color: '#fff',
    boxShadow: '0 4px 16px rgba(16,185,129,0.4)',
  };
  if (score >= 60) return {
    background: 'linear-gradient(135deg, #0D9488 0%, #34D399 100%)',
    color: '#fff',
    boxShadow: '0 4px 16px rgba(52,211,153,0.35)',
  };
  if (score >= 40) return {
    background: 'linear-gradient(135deg, #B45309 0%, #F59E0B 100%)',
    color: '#fff',
    boxShadow: '0 4px 16px rgba(245,158,11,0.35)',
  };
  return {
    background: 'linear-gradient(135deg, #DC2626 0%, #F87171 100%)',
    color: '#fff',
    boxShadow: '0 4px 16px rgba(239,68,68,0.35)',
  };
}

function ListingCard({ listing, scoreData, scoreLoading, onScoreClick }) {
  const score = scoreData?.score;
  const ctaStyle = scoreCtaStyle(score);

  return (
    <div style={s.card} className="fade-up">
      {listing.imageUrl ? (
        <img
          src={listing.imageUrl}
          alt={listing.address}
          style={s.cardImg}
          onError={e => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div style={s.cardImgPlaceholder}>
          <span style={{ fontSize: '30px' }}>🏙️</span>
        </div>
      )}
      <div style={s.cardBody}>
        <div style={s.cardAddress}>{listing.address}</div>
        <div style={s.cardPrice}>{listing.price}</div>
        <div style={s.cardMeta}>
          {listing.beds && <span style={s.metaPill}>{listing.beds}</span>}
          {listing.baths && <span style={s.metaPill}>{listing.baths}</span>}
          <span style={{ ...s.metaPill, color: '#5EEAD4', borderColor: 'rgba(94,234,212,0.2)' }}>
            {listing.source}
          </span>
        </div>
        {listing.isSearch && (
          <div style={{ fontSize: 11, opacity: 0.4, marginTop: 6 }}>
            Filtered search — click ↗ for live results
          </div>
        )}
      </div>

      {/* Vibe score CTA — full width, unmissable */}
      <div style={{ padding: '0 12px 12px' }}>
        <button
          onClick={() => onScoreClick(listing.address, scoreData)}
          style={{
            ...ctaStyle,
            width: '100%',
            padding: '13px 16px',
            borderRadius: '12px',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontWeight: '700',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            letterSpacing: '0.2px',
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = ctaStyle.boxShadow?.replace('16px', '22px') || ''; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ctaStyle.boxShadow || ''; }}
        >
          {scoreLoading
            ? <><span style={{ opacity: 0.8 }}>Checking vibes…</span></>
            : score != null
            ? <><span>✦ {score}/100</span><span style={{ opacity: 0.75 }}>— See full breakdown →</span></>
            : <><span>✨ Check vibe score</span><span style={{ fontSize: 16 }}>→</span></>
          }
        </button>
      </div>

      <div style={{ ...s.cardFooter, paddingTop: 0, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <a href={listing.sourceUrl} target="_blank" rel="noreferrer" style={{ ...s.vryfidLink, fontSize: 12, opacity: 0.6 }}>
          View on {listing.source} ↗
        </a>
      </div>
    </div>
  );
}

export default function FindMyPlace({ onScoreClick }) {
  const [form, setForm] = useState({
    borough: '',
    neighborhoods: [],
    bedrooms: '',
    bathrooms: '',
    rent: { min: RENT_MIN, max: 6000 },
    vibes: [],
    priorities: [],
  });
  const [phase, setPhase] = useState('form');
  const [listings, setListings] = useState([]);
  const [scores, setScores] = useState({});
  const [scoreLoading, setScoreLoading] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const topRef = useRef(null);

  const showManhattan = form.borough === 'Manhattan' || form.borough === 'Either';
  const showBrooklyn  = form.borough === 'Brooklyn'  || form.borough === 'Either';

  function toggleBorough(b) {
    setForm(f => ({
      ...f,
      borough: f.borough === b ? '' : b,
      neighborhoods: [],
    }));
  }

  function toggleHood(h) {
    setForm(f => ({
      ...f,
      neighborhoods: f.neighborhoods.includes(h)
        ? f.neighborhoods.filter(x => x !== h)
        : [...f.neighborhoods, h],
    }));
  }

  function toggleMulti(key, val) {
    setForm(f => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter(x => x !== val) : [...f[key], val],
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
      if (!res.ok) throw new Error();
      const data = await res.json();
      setScores(prev => ({ ...prev, [address]: data }));
    } catch { /* non-fatal */ } finally {
      setScoreLoading(prev => ({ ...prev, [address]: false }));
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    const fallback =
      form.borough === 'Brooklyn'  ? BROOKLYN_HOODS.slice(0, 4) :
      form.borough === 'Either'    ? [...MANHATTAN_HOODS.slice(0, 2), ...BROOKLYN_HOODS.slice(0, 2)] :
      MANHATTAN_HOODS.slice(0, 4);

    const targets = form.neighborhoods.length ? form.neighborhoods : fallback;

    setPhase('loading');
    setListings([]);
    setScores({});
    setScoreLoading({});
    setErrorMsg('');

    try {
      await savePreferences({
        ...form,
        neighborhoods: targets,
        rentMin: form.rent.min <= RENT_MIN ? '' : String(form.rent.min),
        rentMax: form.rent.max >= RENT_MAX ? '' : String(form.rent.max),
        timestamp: new Date().toISOString(),
        sessionId: crypto.randomUUID(),
      });
    } catch { /* Firebase stub — non-fatal */ }

    try {
      const results = await fetchListings({
        ...form,
        neighborhoods: targets,
        rentMin: form.rent.min <= RENT_MIN ? '' : String(form.rent.min),
        rentMax: form.rent.max >= RENT_MAX ? '' : String(form.rent.max),
      });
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

  // ── Loading ───────────────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div style={s.wrap} ref={topRef}>
        <div style={{ ...s.card, padding: '20px 22px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={s.loadingDot} className="pulse-dot" />
          <span style={s.loadingText}>Finding your vibe matches…</span>
        </div>
        <div style={s.grid}>
          {[0,1,2,3].map(i => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  // ── Error ─────────────────────────────────────────────────────────────
  if (phase === 'error') {
    return (
      <div style={s.wrap}>
        <div style={{ ...s.card, padding: '36px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', marginBottom: '14px' }}>😕</div>
          <div style={{ color: '#FCA5A5', fontWeight: '700', fontSize: '16px', marginBottom: '8px' }}>Something went wrong</div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', marginBottom: '22px' }}>{errorMsg}</div>
          <button style={{ ...s.submitBtn, marginTop: 0 }} onClick={handleReset}>Try again</button>
        </div>
      </div>
    );
  }

  // ── Results ───────────────────────────────────────────────────────────
  if (phase === 'results') {
    return (
      <div style={s.wrap} ref={topRef}>
        <div style={s.resultsHeader}>
          <div>
            <div style={s.resultsTitle}>✨ {listings.length} match{listings.length !== 1 ? 'es' : ''} found</div>
            <div style={s.resultsSub}>
              Vibe scores by{' '}
              <a href="https://vryfid.com" target="_blank" rel="noreferrer" style={{ color: '#5EEAD4', textDecoration: 'none', fontWeight: '700' }}>VryfID</a>
            </div>
          </div>
          <button style={s.backBtn} onClick={handleReset}>← Search again</button>
        </div>
        <div style={s.grid}>
          {listings.map(l => (
            <ListingCard
              key={l.address}
              listing={l}
              scoreData={scores[l.address]}
              scoreLoading={!!scoreLoading[l.address]}
              onScoreClick={onScoreClick}
            />
          ))}
        </div>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────
  return (
    <div style={s.wrap}>
      <form onSubmit={handleSubmit} style={s.formCard}>

        {/* Header */}
        <div style={s.formHeader}>
          <div style={{ flex: 1 }}>
            <div style={s.formTitle}>Find your NYC neighborhood.</div>
            <div style={s.formSubtitle}>Tell us your vibe. We'll find the place made for you.</div>
          </div>
          <div style={s.vibeBadge}>⚡ VryfID Vibes</div>
        </div>

        <Divider />

        {/* Apartment basics */}
        <SectionLabel>Apartment basics</SectionLabel>
        <div style={s.row2}>
          <div style={s.field}>
            <label style={s.fieldLabel}>Bedrooms</label>
            <select
              value={form.bedrooms}
              onChange={e => setForm(f => ({ ...f, bedrooms: e.target.value }))}
              style={s.select}
            >
              <option value="">Any</option>
              <option value="Studio">Studio</option>
              <option value="1BR">1 bed</option>
              <option value="2BR">2 beds</option>
              <option value="3BR+">3+ beds</option>
            </select>
          </div>
          <div style={s.field}>
            <label style={s.fieldLabel}>Bathrooms</label>
            <select
              value={form.bathrooms}
              onChange={e => setForm(f => ({ ...f, bathrooms: e.target.value }))}
              style={s.select}
            >
              <option value="">Any</option>
              <option value="1ba">1 bath</option>
              <option value="1.5ba">1.5 baths</option>
              <option value="2ba">2 baths</option>
              <option value="3ba+">3+ baths</option>
            </select>
          </div>
        </div>

        {/* Monthly rent */}
        <SectionLabel>Monthly rent</SectionLabel>
        <RangeSlider
          value={form.rent}
          onChange={rent => setForm(f => ({ ...f, rent }))}
        />

        {/* Borough */}
        <SectionLabel>Borough</SectionLabel>
        <ChipGroup
          items={['Manhattan', 'Brooklyn', 'Either']}
          selected={form.borough}
          onToggle={toggleBorough}
          single
        />

        {/* Manhattan neighborhoods */}
        {showManhattan && (
          <>
            <SectionLabel hint="pick any">Manhattan</SectionLabel>
            <ChipGroup items={MANHATTAN_HOODS} selected={form.neighborhoods} onToggle={toggleHood} />
          </>
        )}

        {/* Brooklyn neighborhoods */}
        {showBrooklyn && (
          <>
            <SectionLabel hint="pick any">Brooklyn</SectionLabel>
            <ChipGroup items={BROOKLYN_HOODS} selected={form.neighborhoods} onToggle={toggleHood} />
          </>
        )}

        <Divider />

        {/* Vibe */}
        <SectionLabel hint="pick any">Vibe</SectionLabel>
        <ChipGroup items={VIBES} selected={form.vibes} onToggle={v => toggleMulti('vibes', v)} />

        {/* Priorities */}
        <SectionLabel hint="pick any">Priorities</SectionLabel>
        <ChipGroup items={PRIORITIES} selected={form.priorities} onToggle={p => toggleMulti('priorities', p)} />

        {/* Submit */}
        <button type="submit" style={s.submitBtn} className="lift">
          Find my neighborhood →
        </button>

      </form>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────────
const s = {
  wrap: {
    width: '100%',
    paddingBottom: '48px',
  },

  // ── Form card ──────────────────────────────────────────────────────────
  formCard: {
    background: 'rgba(5, 7, 22, 0.80)',
    backdropFilter: 'blur(28px)',
    WebkitBackdropFilter: 'blur(28px)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '24px',
    padding: '28px 28px 24px',
    width: '100%',
    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
  },
  formHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '16px',
  },
  formTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: '-0.4px',
    lineHeight: 1.2,
  },
  formSubtitle: {
    fontSize: '14px',
    color: 'rgba(255,255,255,0.45)',
    marginTop: '6px',
    lineHeight: 1.5,
  },
  vibeBadge: {
    fontSize: '11px',
    fontWeight: '700',
    padding: '5px 13px',
    borderRadius: '999px',
    background: 'rgba(13,148,136,0.14)',
    color: '#5EEAD4',
    border: '1px solid rgba(13,148,136,0.22)',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    marginTop: '2px',
  },
  divider: {
    height: '1px',
    background: 'rgba(255,255,255,0.07)',
    margin: '22px 0 0',
  },

  // ── Form fields ────────────────────────────────────────────────────────
  sectionLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: '#0D9488',
    marginTop: '20px',
    marginBottom: '10px',
  },
  sectionHint: {
    fontSize: '10px',
    fontWeight: '500',
    color: 'rgba(255,255,255,0.25)',
    textTransform: 'none',
    letterSpacing: '0',
  },
  row2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: 1,
  },
  fieldLabel: {
    fontSize: '12px',
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '500',
  },
  select: {
    height: '48px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.11)',
    background: 'rgba(255,255,255,0.05)',
    color: '#ffffff',
    padding: '0 32px 0 12px',
    fontSize: '16px', /* 16px prevents iOS auto-zoom on focus */
    fontFamily: 'inherit',
    width: '100%',
    outline: 'none',
    cursor: 'pointer',
    appearance: 'none',
    colorScheme: 'dark',
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='rgba(255,255,255,0.35)' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 12px center',
  },

  // ── Chips ──────────────────────────────────────────────────────────────
  chipGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  chip: {
    padding: '10px 18px',
    minHeight: '44px',
    borderRadius: '999px',
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.05)',
    color: 'rgba(255,255,255,0.65)',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.14s',
    lineHeight: 1,
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
  },
  chipActive: {
    background: 'rgba(13,148,136,0.22)',
    borderColor: 'rgba(13,148,136,0.55)',
    color: '#5EEAD4',
    boxShadow: '0 0 12px rgba(13,148,136,0.18)',
  },

  // ── Rent slider ────────────────────────────────────────────────────────
  priceKey: {
    fontSize: '11px',
    color: 'rgba(255,255,255,0.38)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '3px',
  },
  priceVal: {
    fontSize: '17px',
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: '-0.3px',
    fontFamily: "'Playfair Display', Georgia, serif",
  },
  tick: {
    fontSize: '11px',
    color: 'rgba(255,255,255,0.22)',
    fontWeight: '500',
  },
  tickOn: {
    color: '#0D9488',
    fontWeight: '700',
  },

  // ── Submit ─────────────────────────────────────────────────────────────
  submitBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    marginTop: '26px',
    padding: '15px 24px',
    borderRadius: '14px',
    background: 'linear-gradient(135deg, #0C3C38 0%, #0F766E 100%)',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '700',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    letterSpacing: '0.1px',
    boxShadow: '0 8px 24px rgba(13,148,136,0.22)',
  },

  // ── Loading ────────────────────────────────────────────────────────────
  loadingDot: {
    width: '9px',
    height: '9px',
    borderRadius: '50%',
    background: '#10B981',
    display: 'block',
    flexShrink: 0,
  },
  loadingText: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
    fontStyle: 'italic',
    fontFamily: "'Playfair Display', Georgia, serif",
  },

  // ── Results ────────────────────────────────────────────────────────────
  resultsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '4px',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  resultsTitle: {
    fontSize: '20px',
    fontWeight: '800',
    color: '#ffffff',
    fontFamily: "'Playfair Display', Georgia, serif",
  },
  resultsSub: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.4)',
    marginTop: '3px',
  },
  backBtn: {
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.6)',
    border: '1px solid rgba(255,255,255,0.1)',
    padding: '8px 18px',
    borderRadius: '999px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },

  // ── Listing cards ──────────────────────────────────────────────────────
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
    gap: '14px',
  },
  card: {
    background: 'rgba(5, 7, 22, 0.80)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '18px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  },
  cardImg: {
    width: '100%',
    height: '148px',
    objectFit: 'cover',
    display: 'block',
  },
  cardImgPlaceholder: {
    width: '100%',
    height: '148px',
    background: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: '16px 18px 10px',
    flex: 1,
  },
  cardAddress: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 1.4,
    marginBottom: '6px',
  },
  cardPrice: {
    fontSize: '21px',
    fontWeight: '800',
    color: '#FBBF24',
    letterSpacing: '-0.3px',
    marginBottom: '10px',
    fontFamily: "'Playfair Display', Georgia, serif",
  },
  cardMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '5px',
  },
  metaPill: {
    fontSize: '11px',
    fontWeight: '600',
    color: 'rgba(255,255,255,0.4)',
    background: 'rgba(255,255,255,0.05)',
    padding: '3px 9px',
    borderRadius: '999px',
    border: '1px solid rgba(255,255,255,0.07)',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 18px',
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },
  scoreBadge: {
    fontSize: '12px',
    fontWeight: '700',
    padding: '5px 12px',
    borderRadius: '999px',
    whiteSpace: 'nowrap',
    background: 'none',
    fontFamily: 'inherit',
  },
  vryfidLink: {
    fontSize: '11px',
    fontWeight: '600',
    color: 'rgba(94,234,212,0.5)',
    textDecoration: 'none',
  },

  // ── Skeleton ───────────────────────────────────────────────────────────
  skeletonBlock: {
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '6px',
    display: 'block',
  },
};
