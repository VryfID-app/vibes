export default function SkeletonCards() {
  return (
    <div style={styles.wrap}>
      {/* Score skeleton */}
      <div style={styles.scoreCard}>
        <div style={styles.scoreRow}>
          <div style={styles.scoreLeft}>
            <div className="skeleton" style={{ width: '140px', height: '12px', marginBottom: '14px', background: 'linear-gradient(90deg, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.15) 75%)' }} />
            <div className="skeleton" style={{ width: '110px', height: '54px', marginBottom: '12px', background: 'linear-gradient(90deg, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.15) 75%)' }} />
            <div className="skeleton" style={{ width: '90px', height: '14px', background: 'linear-gradient(90deg, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.15) 75%)' }} />
          </div>
          <div className="skeleton" style={{ width: '104px', height: '104px', borderRadius: '50%', background: 'linear-gradient(90deg, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.15) 75%)' }} />
        </div>
        <div className="skeleton" style={{ width: '100%', height: '5px', marginTop: '22px', background: 'linear-gradient(90deg, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.15) 75%)' }} />
      </div>

      {/* Summary skeleton */}
      <div style={styles.summaryCard}>
        <div className="skeleton" style={{ width: '100%', height: '14px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ width: '94%', height: '14px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ width: '76%', height: '14px' }} />
      </div>

      {/* Map skeleton */}
      <div className="skeleton" style={{ height: '260px', borderRadius: '18px' }} />

      {/* Category cards skeleton */}
      <div style={styles.catGrid}>
        {[0,1,2,3,4,5,6].map(i => (
          <div key={i} style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div className="skeleton" style={{ width: '80px', height: '12px' }} />
              <div className="skeleton" style={{ width: '44px', height: '28px', borderRadius: '6px' }} />
            </div>
            <div className="skeleton" style={{ width: '100%', height: '5px', borderRadius: '99px', marginBottom: '12px' }} />
            <div className="skeleton" style={{ width: '100%', height: '12px', marginBottom: '5px' }} />
            <div className="skeleton" style={{ width: '82%', height: '12px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  wrap: { width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' },
  card: {
    background: 'linear-gradient(135deg, #FEFBF5 0%, #FDF5E6 100%)',
    border: '1.5px solid #F9E7CD',
    borderRadius: '18px',
    padding: '17px 18px',
  },
  scoreCard: {
    background: 'linear-gradient(135deg, #0F766E 0%, #10B981 50%, #FBBF24 100%)',
    borderRadius: '24px',
    padding: '30px',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 16px 48px rgba(12, 60, 56, 0.18)',
  },
  scoreRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreLeft: { display: 'flex', flexDirection: 'column' },
  summaryCard: {
    background: 'linear-gradient(135deg, #FFFBEB 0%, #F0FDFA 100%)',
    border: '1.5px solid #99F6E4',
    borderRadius: '20px',
    padding: '26px 28px',
  },
  catGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
  },
};
