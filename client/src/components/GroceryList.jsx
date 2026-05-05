import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import MapsModal from './MapsModal';

export default function GroceryList({ stores, userAddress, embedded }) {
  const [selected, setSelected] = useState(null);
  const validStores = stores?.filter((s) => s?.name?.trim());

  if (!validStores?.length) return null;

  return (
    <>
      <div style={embedded ? null : styles.card}>
        {!embedded && (
          <div style={styles.heading}>
            <ShoppingCart size={14} color="#D97706" strokeWidth={2} />
            <span>Grocery Stores</span>
          </div>
        )}
        <div style={styles.list}>
          {validStores.map((store, i) => (
            <button
              key={i}
              style={styles.row}
              onClick={() => setSelected(store)}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(251, 191, 36, 0.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={styles.info}>
                <div style={styles.name}>{store.name}</div>
                <div style={styles.meta}>
                  <span style={styles.walkDot}>🚶</span>
                  {store.walkTime} walk · {store.distance}
                </div>
              </div>
              <span style={styles.arrow}>→</span>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <MapsModal
          destination={selected.address || selected.name}
          origin={userAddress}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}

const styles = {
  card: {
    background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3E4 100%)',
    border: '1.5px solid #FDE68A',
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
    color: '#D97706',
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
  meta: {
    fontSize: '12px',
    color: '#6B7F7C',
    marginTop: '3px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },
  walkDot: { fontSize: '11px' },
  arrow: {
    fontSize: '18px',
    color: '#0D9488',
    flexShrink: 0,
    fontWeight: '600',
  },
};
