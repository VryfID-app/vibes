import { useState } from 'react';
import { Wine } from 'lucide-react';
import MapsModal from './MapsModal';

function cityFromAddress(address) {
  if (!address) return '';
  const parts = address.split(',').map((s) => s.trim());
  if (parts.length >= 3) {
    const stateZip = parts[2].replace(/\s*\d{5}(-\d{4})?/, '').trim();
    return `${parts[1]}, ${stateZip}`;
  }
  if (parts.length === 2) return parts[1];
  const words = address.trim().split(/\s+/);
  return words.length >= 3 ? words.slice(-2).join(', ') : address;
}

export default function NightlifeList({ spots, userAddress, embedded }) {
  const [selected, setSelected] = useState(null);
  const city = cityFromAddress(userAddress);
  const validSpots = spots?.filter((s) => s?.name?.trim());

  if (!validSpots?.length) return null;

  return (
    <>
      <div style={embedded ? null : styles.card}>
        {!embedded && (
          <div style={styles.heading}>
            <Wine size={14} color="#FF6B5B" strokeWidth={2} />
            <span>Nightlife Spots</span>
          </div>
        )}
        <div style={styles.list}>
          {validSpots.map((spot, i) => (
            <button
              key={i}
              style={styles.row}
              onClick={() => setSelected(spot)}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 107, 91, 0.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={styles.info}>
                <div style={styles.name}>{spot.name}</div>
                <div style={styles.vibe}>{spot.vibe}</div>
              </div>
              <span style={styles.arrow}>→</span>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <MapsModal
          destination={selected.address || `${selected.name}${city ? `, ${city}` : ''}`}
          origin={userAddress}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}

const styles = {
  card: {
    background: 'linear-gradient(135deg, #FFF1F2 0%, #FFFBEB 100%)',
    border: '1.5px solid #FECACA',
    borderRadius: '16px',
    padding: '20px',
  },
  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    color: '#FF6B5B',
    textTransform: 'uppercase',
    marginBottom: '14px',
  },
  list: { display: 'flex', flexDirection: 'column' },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '12px 14px',
    borderRadius: '10px',
    cursor: 'pointer',
    textAlign: 'left',
    width: '100%',
    fontFamily: 'inherit',
    background: 'transparent',
    border: 'none',
    transition: 'background 0.15s',
  },
  info: { flex: 1, minWidth: 0 },
  name: {
    fontWeight: '700',
    fontSize: '14px',
    color: '#0C3C38',
    letterSpacing: '-0.1px',
  },
  vibe: {
    fontSize: '12px',
    color: '#6B7F7C',
    marginTop: '3px',
    fontStyle: 'italic',
  },
  arrow: {
    fontSize: '18px',
    color: '#FF6B5B',
    flexShrink: 0,
    fontWeight: '600',
  },
};
