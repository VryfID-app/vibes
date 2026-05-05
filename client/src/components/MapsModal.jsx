export default function MapsModal({ destination, origin, onClose }) {
  const enc = encodeURIComponent;

  const googleUrl = origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${enc(origin)}&destination=${enc(destination)}`
    : `https://www.google.com/maps/search/?api=1&query=${enc(destination)}`;

  const appleUrl = origin
    ? `https://maps.apple.com/?saddr=${enc(origin)}&daddr=${enc(destination)}`
    : `https://maps.apple.com/?q=${enc(destination)}`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.pinWrap}>
            <span style={styles.pin}>📍</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.title}>Get Directions</div>
            <div style={styles.dest}>{destination}</div>
          </div>
          <button style={styles.close} onClick={onClose}>×</button>
        </div>

        <div style={styles.options}>
          <a href={googleUrl} target="_blank" rel="noreferrer" style={styles.mapBtn} onClick={onClose}>
            <img
              src="https://www.google.com/favicon.ico"
              width="22" height="22"
              style={{ borderRadius: 5 }}
              alt=""
            />
            <div>
              <div style={styles.mapBtnTitle}>Google Maps</div>
              <div style={styles.mapBtnSub}>Opens in browser or app</div>
            </div>
            <span style={styles.arrow}>→</span>
          </a>

          <a href={appleUrl} target="_blank" rel="noreferrer" style={styles.mapBtn} onClick={onClose}>
            <span style={{ fontSize: 22 }}>🗺️</span>
            <div>
              <div style={styles.mapBtnTitle}>Apple Maps</div>
              <div style={styles.mapBtnSub}>Opens in Maps app</div>
            </div>
            <span style={styles.arrow}>→</span>
          </a>
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '22px',
  },
  pinWrap: {
    width: '38px',
    height: '38px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)',
  },
  pin: { fontSize: '18px' },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontWeight: '900',
    fontSize: '18px',
    color: '#0C3C38',
    letterSpacing: '-0.2px',
  },
  dest: {
    fontSize: '12.5px',
    color: '#6B7F7C',
    marginTop: '3px',
    lineHeight: 1.4,
    fontWeight: '500',
  },
  close: {
    background: 'rgba(12, 60, 56, 0.06)',
    border: 'none',
    fontSize: '22px',
    color: '#0C3C38',
    cursor: 'pointer',
    flexShrink: 0,
    lineHeight: 1,
    padding: '0',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: { display: 'flex', flexDirection: 'column', gap: '10px' },
  mapBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '14px 16px',
    background: 'linear-gradient(135deg, #FEFBF5 0%, #F0FDFA 100%)',
    border: '1.5px solid #99F6E4',
    borderRadius: '14px',
    textDecoration: 'none',
    color: '#0C3C38',
    cursor: 'pointer',
    transition: 'border-color 0.15s, transform 0.15s',
  },
  mapBtnTitle: { fontWeight: '700', fontSize: '14px', color: '#0C3C38' },
  mapBtnSub: { fontSize: '12px', color: '#6B7F7C', marginTop: '2px', fontWeight: '500' },
  arrow: {
    marginLeft: 'auto',
    color: '#0D9488',
    fontSize: '18px',
    fontWeight: '700',
  },
};
