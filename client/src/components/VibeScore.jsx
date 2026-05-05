export default function VibeScore({ score, isLegendary }) {
  const s = Math.min(100, Math.max(0, Number(score) || 0));

  const gradient = isLegendary
    ? 'linear-gradient(135deg, #78350F 0%, #B45309 20%, #D97706 40%, #FBBF24 58%, #FF6B5B 78%, #7C3AED 100%)'
    : s >= 85 ? 'linear-gradient(135deg, #0D9488 0%, #14B8A6 35%, #FBBF24 100%)'
    : s >= 70 ? 'linear-gradient(135deg, #0F766E 0%, #10B981 50%, #FBBF24 100%)'
    : s >= 55 ? 'linear-gradient(135deg, #D97706 0%, #FBBF24 50%, #FF6B5B 100%)'
    : s >= 40 ? 'linear-gradient(135deg, #B45309 0%, #EF4444 55%, #FF6B5B 100%)'
    :           'linear-gradient(135deg, #7C2D6B 0%, #DC2626 55%, #FBBF24 100%)';

  const label = isLegendary ? '👑 LEGENDARY'
    : s >= 85 ? '🌴 Paradise Vibes'
    : s >= 70 ? '✨ Great Vibes'
    : s >= 55 ? '😎 Decent Vibes'
    : s >= 40 ? '🤔 Mixed Vibes'
    :           '⚠️ Rough Vibes';

  const pct = s;
  const ringCirc = 2 * Math.PI * 42;

  return (
    <div
      style={{ ...styles.card, background: gradient }}
      className={`fade-up vibe-score-card${isLegendary ? ' legendary-pulse' : ''}`}
    >
      {/* Glow orb bg */}
      <div style={styles.glowOrb} />
      <div style={styles.glowOrb2} />

      <div style={styles.inner}>
        <div style={styles.left}>
          <div style={styles.labelTop}>
            <span style={styles.labelDot} />
            Neighborhood Vibe Score
          </div>
          <div style={styles.scoreRow}>
            <span style={styles.num} className="score-num">{s}</span>
            <span style={styles.outOf}>/ 100</span>
          </div>
          <div style={styles.verdict}>{label}</div>
        </div>
        <div style={styles.ring} className="score-ring">
          <svg width="104" height="104" viewBox="0 0 104 104">
            <defs>
              <linearGradient id="ringStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%"   stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <circle cx="52" cy="52" r="42" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="7" />
            <circle
              cx="52" cy="52" r="42" fill="none"
              stroke="url(#ringStroke)" strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${ringCirc}`}
              strokeDashoffset={`${ringCirc * (1 - pct / 100)}`}
              transform="rotate(-90 52 52)"
              style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>
          <div style={styles.ringNum}>{s}</div>
        </div>
      </div>

      <div style={styles.bar}>
        <div style={{ ...styles.barFill, width: `${pct}%` }} />
      </div>
    </div>
  );
}

const styles = {
  card: {
    borderRadius: '24px',
    padding: '30px 30px 22px',
    color: '#FFFFFF',
    overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 16px 48px rgba(12, 60, 56, 0.20), 0 4px 14px rgba(251, 191, 36, 0.20)',
  },
  glowOrb: {
    position: 'absolute',
    top: '-80px',
    right: '-60px',
    width: '260px',
    height: '260px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  glowOrb2: {
    position: 'absolute',
    bottom: '-90px',
    left: '-40px',
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  inner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  left: { display: 'flex', flexDirection: 'column', gap: '4px' },
  labelTop: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '10.5px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.14em',
    opacity: 0.85,
    marginBottom: '4px',
  },
  labelDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.9)',
    boxShadow: '0 0 8px rgba(255,255,255,0.6)',
  },
  scoreRow: { display: 'flex', alignItems: 'baseline', gap: '6px' },
  num: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '80px',
    fontWeight: '900',
    lineHeight: 0.95,
    letterSpacing: '-4px',
    textShadow: '0 2px 20px rgba(0,0,0,0.15)',
  },
  outOf: { fontSize: '18px', opacity: 0.7, fontWeight: '500' },
  verdict: {
    fontSize: '15px',
    fontWeight: '700',
    opacity: 0.96,
    marginTop: '6px',
    letterSpacing: '0.1px',
  },
  ring: { position: 'relative', flexShrink: 0 },
  ringNum: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '22px',
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: '-0.5px',
  },
  bar: {
    position: 'relative',
    marginTop: '22px',
    height: '5px',
    background: 'rgba(255,255,255,0.22)',
    borderRadius: '99px',
    overflow: 'hidden',
    zIndex: 1,
  },
  barFill: {
    height: '100%',
    background: 'linear-gradient(90deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.75) 100%)',
    borderRadius: '99px',
    transition: 'width 1.2s cubic-bezier(0.22, 1, 0.36, 1)',
    boxShadow: '0 0 14px rgba(255,255,255,0.45)',
  },
};
