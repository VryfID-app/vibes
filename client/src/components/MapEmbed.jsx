export default function MapEmbed({ address }) {
  if (!address) return null;

  const enc = encodeURIComponent;
  const embedUrl = `https://maps.google.com/maps?q=${enc(address)}&output=embed&z=15`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${enc(address)}`;
  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&parameters&query=${enc(address)}`;

  return (
    <div style={styles.card} className="fade-up">
      <div style={styles.header}>
        <div style={styles.titleRow}>
          <span style={styles.icon}>🗺️</span>
          <span style={styles.label}>Map</span>
        </div>
        <div style={styles.actions}>
          <a href={streetViewUrl} target="_blank" rel="noreferrer" style={styles.actionBtn}>
            Street View
          </a>
          <a href={googleMapsUrl} target="_blank" rel="noreferrer" style={styles.actionBtnPrimary}>
            Open in Maps ↗
          </a>
        </div>
      </div>
      <div style={styles.mapWrap}>
        <iframe
          src={embedUrl}
          width="100%"
          height="300"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          style={styles.iframe}
          title="Neighborhood map"
        />
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: '#FFFFFF',
    border: '1.5px solid #99F6E4',
    borderRadius: '18px',
    overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(12, 60, 56, 0.07)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 18px',
    background: 'linear-gradient(135deg, #F0FDFA 0%, #FFFBEB 100%)',
    borderBottom: '1px solid #CCFBF1',
  },
  titleRow: { display: 'flex', alignItems: 'center', gap: '8px' },
  icon: { fontSize: '16px' },
  label: {
    fontSize: '11px',
    fontWeight: '800',
    color: '#0F766E',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
  },
  actions: { display: 'flex', gap: '8px' },
  actionBtn: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#0F766E',
    background: '#FFFFFF',
    border: '1.5px solid rgba(13, 148, 136, 0.25)',
    borderRadius: '10px',
    padding: '6px 12px',
    textDecoration: 'none',
    letterSpacing: '0.1px',
  },
  actionBtnPrimary: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#FFFFFF',
    background: 'linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)',
    border: 'none',
    borderRadius: '10px',
    padding: '6px 14px',
    textDecoration: 'none',
    letterSpacing: '0.1px',
    boxShadow: '0 2px 8px rgba(13, 148, 136, 0.25)',
  },
  mapWrap: { position: 'relative' },
  iframe: { display: 'block', border: 'none' },
};
