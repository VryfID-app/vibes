const META = {
  schools:   { emoji: '🎓', label: 'Schools',   bg: 'linear-gradient(135deg, #ECFEFE 0%, #F0FDFA 100%)', border: '#99F6E4', accent: '#0D9488', track: '#CFFAF4' },
  crime:     { emoji: '🛡️', label: 'Safety',     bg: 'linear-gradient(135deg, #F0FDF4 0%, #ECFEFE 100%)', border: '#A7F3D0', accent: '#059669', track: '#D1FAE5' },
  grocery:   { emoji: '🛒', label: 'Grocery',    bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3E4 100%)', border: '#FDE68A', accent: '#D97706', track: '#FEF3C7' },
  parking:   { emoji: '🅿️', label: 'Parking',    bg: 'linear-gradient(135deg, #F0F9FF 0%, #ECFEFE 100%)', border: '#BAE6FD', accent: '#0369A1', track: '#E0F2FE' },
  nightlife: { emoji: '🍹', label: 'Nightlife',  bg: 'linear-gradient(135deg, #FFF1F2 0%, #FFFBEB 100%)', border: '#FECACA', accent: '#FF6B5B', track: '#FEE2E2' },
  transit:   { emoji: '🚆', label: 'Transit',    bg: 'linear-gradient(135deg, #ECFEFE 0%, #EFF6FF 100%)', border: '#A5F3FC', accent: '#0891B2', track: '#CFFAFE' },
  traffic:   { emoji: '🚗', label: 'Traffic',    bg: 'linear-gradient(135deg, #FEF3E4 0%, #FFF1F2 100%)', border: '#FDBA74', accent: '#C2410C', track: '#FED7AA' },
};

function bar(rating, accent, track) {
  return (
    <div style={{ marginTop: '12px', height: '5px', background: track, borderRadius: '99px', overflow: 'hidden' }}>
      <div
        style={{
          width: `${rating}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${accent} 0%, ${accent}DD 100%)`,
          borderRadius: '99px',
          transition: 'width 1s cubic-bezier(0.22, 1, 0.36, 1)',
          boxShadow: `0 0 10px ${accent}55`,
        }}
      />
    </div>
  );
}

export default function CategoryCard({ category, data }) {
  const meta = META[category] || { emoji: '📊', label: category, bg: '#FEFBF5', border: '#E5E0D8', accent: '#0F766E', track: '#F0EBE1' };
  const { emoji, label, bg, border, accent, track } = meta;

  return (
    <div
      style={{ ...styles.card, background: bg, borderColor: border }}
      className="fade-up lift"
    >
      <div style={styles.top}>
        <span style={styles.emoji}>{emoji}</span>
        <span style={{ ...styles.label, color: accent }}>{label}</span>
        <span style={{ ...styles.score, color: accent }}>{data.rating}</span>
      </div>
      {bar(data.rating, accent, track)}
      <p style={styles.desc}>{data.description}</p>
    </div>
  );
}

const styles = {
  card: {
    border: '1.5px solid',
    borderRadius: '18px',
    padding: '17px 18px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 1px 3px rgba(12, 60, 56, 0.04), 0 4px 12px rgba(12, 60, 56, 0.04)',
  },
  top: { display: 'flex', alignItems: 'center', gap: '8px' },
  emoji: { fontSize: '19px', lineHeight: 1, filter: 'saturate(1.1)' },
  label: {
    fontSize: '11px',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    flex: 1,
  },
  score: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '30px',
    fontWeight: '900',
    letterSpacing: '-1px',
    lineHeight: 1,
  },
  desc: {
    fontSize: '12.5px',
    color: '#294D4A',
    lineHeight: 1.55,
    marginTop: '10px',
    opacity: 0.85,
  },
};
