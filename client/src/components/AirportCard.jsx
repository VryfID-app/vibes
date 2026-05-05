import { useState } from 'react';
import { Plane } from 'lucide-react';
import MapsModal from './MapsModal';

export default function AirportCard({ airport, userAddress }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);

  if (!airport) return null;

  return (
    <>
      <button
        style={{ ...styles.card, ...(hover ? styles.cardHover : {}) }}
        className="fade-up"
        onClick={() => setOpen(true)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <div style={styles.left}>
          <div style={styles.iconWrap}>
            <Plane size={20} color="#FFFFFF" strokeWidth={2} />
          </div>
          <div>
            <div style={styles.airportName}>{airport.name}</div>
            <div style={styles.airportMeta}>
              <span style={styles.metaDot}>🧭</span>
              {airport.distance} &nbsp;·&nbsp; {airport.driveTime}
            </div>
          </div>
        </div>
        <div style={styles.right}>
          <div style={styles.code}>{airport.code}</div>
          <div style={styles.cta}>Get directions →</div>
        </div>
      </button>

      {open && (
        <MapsModal
          destination={`${airport.name} Airport`}
          origin={userAddress}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

const styles = {
  card: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    background: 'linear-gradient(135deg, #FFFFFF 0%, #ECFEFE 100%)',
    border: '1.5px solid #99F6E4',
    borderRadius: '16px',
    padding: '18px 22px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    textAlign: 'left',
    gap: '12px',
    transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
    boxShadow: '0 2px 10px rgba(12, 60, 56, 0.05)',
  },
  cardHover: {
    borderColor: '#0D9488',
    boxShadow: '0 8px 24px rgba(13, 148, 136, 0.15)',
    transform: 'translateY(-2px)',
  },
  left: { display: 'flex', alignItems: 'center', gap: '14px' },
  iconWrap: {
    width: '46px',
    height: '46px',
    background: 'linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 4px 12px rgba(13, 148, 136, 0.35)',
  },
  airportName: {
    fontWeight: '800',
    fontSize: '14px',
    color: '#0C3C38',
    lineHeight: 1.3,
    letterSpacing: '-0.1px',
  },
  airportMeta: {
    fontSize: '12px',
    color: '#6B7F7C',
    marginTop: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },
  metaDot: { fontSize: '11px' },
  right: { textAlign: 'right', flexShrink: 0 },
  code: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '30px',
    fontWeight: '900',
    color: '#0D9488',
    letterSpacing: '-1.5px',
    lineHeight: 1,
  },
  cta: {
    fontSize: '11px',
    color: '#0F766E',
    marginTop: '5px',
    fontWeight: '700',
    letterSpacing: '0.2px',
  },
};
