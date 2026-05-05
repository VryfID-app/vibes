const SPOT_META = {
  grocery: { icon: '🛒', label: 'Grocery' },
  coffee:  { icon: '☕', label: 'Coffee' },
  bars:    { icon: '🍺', label: 'Bars' },
  gym:     { icon: '🏋️', label: 'Gym' },
};

export default function NearbySpots({ spots }) {
  return (
    <div style={styles.card} className="fade-up">
      <h3 style={styles.heading}>Nearby</h3>
      <div style={styles.grid}>
        {Object.entries(SPOT_META).map(([key, { icon, label }]) => {
          const spot = spots[key];
          if (!spot) return null;
          return (
            <div key={key} style={styles.spot}>
              <div style={styles.iconBox}>{icon}</div>
              <div style={styles.spotLabel}>{label}</div>
              <div style={styles.spotName}>{spot.name}</div>
              <div style={styles.spotDist}>{spot.walkTime} walk</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: '#fff',
    border: '1px solid #f3f4f6',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,.04)',
  },
  heading: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
    marginBottom: '16px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '12px',
  },
  spot: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '4px',
  },
  iconBox: {
    width: '44px',
    height: '44px',
    background: '#eff6ff',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    marginBottom: '4px',
  },
  spotLabel: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
  },
  spotName: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#111827',
    lineHeight: 1.3,
  },
  spotDist: {
    fontSize: '12px',
    color: '#3b82f6',
    fontWeight: '500',
  },
};
