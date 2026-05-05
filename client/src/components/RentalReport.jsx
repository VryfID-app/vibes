import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

function Pill({ label, value, onClick, active }) {
  return (
    <button style={{ ...styles.pill, ...(active ? styles.pillActive : {}) }} onClick={onClick}>
      <span style={{ ...styles.pillLabel, color: active ? 'rgba(255,255,255,0.8)' : '#6B7F7C' }}>{label}</span>
      <span style={{ ...styles.pillVal, color: active ? '#FFFFFF' : '#0D9488' }}>{value}</span>
    </button>
  );
}

export default function RentalReport({ report, loading, error }) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(null);

  if (loading) {
    return (
      <div style={styles.loadingCard}>
        <div style={styles.loadingDot} className="pulse-dot" />
        <span style={styles.loadingText}>Pulling rental data for this area…</span>
      </div>
    );
  }

  if (error || !report) return null;

  const { avgRent, requiredDocs, rentalProcess, fees, requirements, marketTrend, localTips } = report;

  const trendColor = marketTrend === 'Rising' ? '#DC2626' : marketTrend === 'Declining' ? '#059669' : '#D97706';
  const trendBg    = marketTrend === 'Rising' ? '#FFF1F2' : marketTrend === 'Declining' ? '#F0FDF4' : '#FFFBEB';
  const trendEmoji = marketTrend === 'Rising' ? '📈' : marketTrend === 'Declining' ? '📉' : '➡️';

  const rentEntries = [
    ['Studio', avgRent?.studio],
    ['1 Bed',  avgRent?.oneBed],
    ['2 Bed',  avgRent?.twoBed],
    ['3 Bed',  avgRent?.threeBed],
  ].filter(([, v]) => v);

  return (
    <div style={styles.wrap} className="fade-up">
      {/* Header row */}
      <div style={styles.header} onClick={() => setOpen(o => !o)}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIconWrap}>
            <span style={styles.headerEmoji}>🏠</span>
          </div>
          <div>
            <div style={styles.headerTitle}>Rental Breakdown</div>
            <div style={styles.headerSub}>Tap a size to explore</div>
          </div>
        </div>
        <div style={styles.headerRight}>
          <span style={{ ...styles.trend, color: trendColor, background: trendBg, borderColor: trendColor + '33' }}>
            {trendEmoji} {marketTrend}
          </span>
          {open ? <ChevronUp size={16} color="#0D9488" strokeWidth={2.2} /> : <ChevronDown size={16} color="#0D9488" strokeWidth={2.2} />}
        </div>
      </div>

      {/* Rent pills — always visible */}
      <div style={styles.pills}>
        {rentEntries.map(([label, val]) => (
          <Pill
            key={label}
            label={label}
            value={val}
            active={activeTab === label}
            onClick={() => {
              setActiveTab(activeTab === label ? null : label);
              setOpen(true);
            }}
          />
        ))}
      </div>

      {/* Expanded breakdown */}
      {open && (
        <div style={styles.body}>

          {/* Fees & Requirements */}
          {(fees || requirements) && (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>💰 Costs & Requirements</div>
              <div style={styles.feeGrid}>
                {fees && [
                  ['Security Deposit', fees.securityDeposit],
                  ['Broker Fee',       fees.brokerFee],
                  ['Application Fee',  fees.applicationFee],
                  ['First Month Due',  fees.firstMonth],
                ].filter(([,v]) => v).map(([k, v]) => (
                  <div key={k} style={styles.feeRow}>
                    <span style={styles.feeKey}>{k}</span>
                    <span style={styles.feeVal}>{v}</span>
                  </div>
                ))}
                {requirements && [
                  ['Min. Credit Score',    requirements.creditScore],
                  ['Income Requirement',   requirements.incomeRatio],
                  ['Renters Insurance',    requirements.rentersInsurance],
                ].filter(([,v]) => v).map(([k, v]) => (
                  <div key={k} style={styles.feeRow}>
                    <span style={styles.feeKey}>{k}</span>
                    <span style={styles.feeVal}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Required Docs */}
          {requiredDocs?.length > 0 && (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>📋 Documents You'll Need</div>
              <div style={styles.docGrid}>
                {requiredDocs.map((d, i) => (
                  <div key={i} style={styles.docCard}>
                    <div style={styles.docCheck}>✓</div>
                    <div>
                      <div style={styles.docName}>{d.doc}</div>
                      {d.note && <div style={styles.docNote}>{d.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Process */}
          {rentalProcess?.length > 0 && (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>📍 How It Works Here</div>
              <div style={styles.stepList}>
                {rentalProcess.map((s, i) => (
                  <div key={i} style={styles.stepRow}>
                    <div style={styles.stepNum}>{s.step}</div>
                    <div>
                      <div style={styles.stepTitle}>{s.title}</div>
                      {s.detail && <div style={styles.stepDetail}>{s.detail}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Local Tips */}
          {localTips && (
            <div style={styles.tipsCard}>
              <span style={styles.tipsEmoji}>💡</span>
              <p style={styles.tipsText}>{localTips}</p>
            </div>
          )}

          {/* VryfID CTA */}
          <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.vryfidRow}>
            <div style={styles.vryfidRowLeft}>
              <div style={styles.vryfidBadge}>
                <span style={styles.vryfidBadgePulse} className="pulse-dot" />
                VryfID
              </div>
              <div style={styles.vryfidRowText}>
                <span style={styles.vryfidRowTitle}>Stand out — get verified as a tenant.</span>
                <span style={styles.vryfidRowSub}>Landlords trust VryfID-verified applicants.</span>
              </div>
            </div>
            <span style={styles.vryfidRowLink}>Verify me ↗</span>
          </a>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: {
    background: 'linear-gradient(135deg, #F0FDFA 0%, #ECFEFE 100%)',
    border: '1.5px solid #99F6E4',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(12, 60, 56, 0.06)',
  },
  loadingCard: {
    background: 'linear-gradient(135deg, #F0FDFA 0%, #ECFEFE 100%)',
    border: '1.5px solid #99F6E4',
    borderRadius: '20px',
    padding: '18px 22px',
    display: 'flex', alignItems: 'center', gap: '12px',
  },
  loadingDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    background: '#10B981', flexShrink: 0,
  },
  loadingText: { fontSize: '14px', color: '#0F766E', fontStyle: 'italic', fontWeight: '500' },

  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 20px 14px', cursor: 'pointer',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  headerIconWrap: {
    width: '38px',
    height: '38px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)',
  },
  headerEmoji: { fontSize: '20px' },
  headerTitle: {
    fontSize: '15px', fontWeight: '800', color: '#0C3C38',
    letterSpacing: '-0.1px',
  },
  headerSub: { fontSize: '12px', color: '#0F766E', marginTop: '2px', fontWeight: '500' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '10px' },
  trend: {
    fontSize: '11px', fontWeight: '800',
    border: '1px solid', borderRadius: '999px', padding: '4px 11px',
    letterSpacing: '0.1px',
  },

  pills: {
    display: 'flex', gap: '8px', flexWrap: 'wrap',
    padding: '0 20px 18px',
  },
  pill: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    background: '#FFFFFF', border: '1.5px solid #99F6E4',
    borderRadius: '14px', padding: '11px 16px',
    cursor: 'pointer', fontFamily: 'inherit', flex: '1 1 0',
    minWidth: '70px',
    transition: 'all 0.18s',
    boxShadow: '0 1px 3px rgba(12, 60, 56, 0.04)',
  },
  pillActive: {
    background: 'linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)',
    borderColor: '#0D9488',
    boxShadow: '0 4px 14px rgba(13, 148, 136, 0.35)',
    transform: 'translateY(-1px)',
  },
  pillLabel: {
    fontSize: '10px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.08em',
  },
  pillVal: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '16px', fontWeight: '900', marginTop: '3px',
    letterSpacing: '-0.4px',
  },

  body: {
    padding: '4px 20px 20px',
    display: 'flex', flexDirection: 'column', gap: '20px',
  },

  section: { display: 'flex', flexDirection: 'column', gap: '10px' },
  sectionTitle: {
    fontSize: '13px', fontWeight: '800', color: '#0C3C38',
    letterSpacing: '-0.1px',
  },

  feeGrid: {
    background: '#FFFFFF', borderRadius: '14px',
    overflow: 'hidden', border: '1px solid #CCFBF1',
  },
  feeRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    gap: '12px', padding: '11px 16px',
    borderBottom: '1px solid #F0FDFA',
  },
  feeKey: { fontSize: '13px', color: '#6B7F7C', fontWeight: '500' },
  feeVal: { fontSize: '13px', color: '#0C3C38', fontWeight: '800', textAlign: 'right', maxWidth: '55%' },

  docGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' },
  docCard: {
    background: '#FFFFFF', border: '1px solid #CCFBF1', borderRadius: '12px',
    padding: '11px 14px', display: 'flex', gap: '10px', alignItems: 'flex-start',
  },
  docCheck: {
    fontSize: '14px', fontWeight: '900', color: '#FFFFFF',
    background: 'linear-gradient(135deg, #10B981 0%, #0D9488 100%)',
    width: '20px', height: '20px',
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: '1px',
    boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
  },
  docName: { fontSize: '13px', fontWeight: '700', color: '#0C3C38' },
  docNote: { fontSize: '11.5px', color: '#6B7F7C', marginTop: '2px', lineHeight: 1.45 },

  stepList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  stepRow: { display: 'flex', alignItems: 'flex-start', gap: '12px' },
  stepNum: {
    width: '28px', height: '28px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)',
    color: '#FFFFFF', fontSize: '12px', fontWeight: '900',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    boxShadow: '0 3px 8px rgba(13, 148, 136, 0.3)',
  },
  stepTitle: { fontSize: '13.5px', fontWeight: '800', color: '#0C3C38' },
  stepDetail: { fontSize: '12px', color: '#294D4A', lineHeight: 1.5, marginTop: '3px', opacity: 0.85 },

  tipsCard: {
    background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3E4 100%)',
    border: '1px solid #FDE68A',
    borderRadius: '14px', padding: '14px 18px',
    display: 'flex', gap: '12px', alignItems: 'flex-start',
  },
  tipsEmoji: { fontSize: '20px', flexShrink: 0 },
  tipsText: { fontSize: '13px', color: '#78350F', lineHeight: 1.6, fontWeight: '500' },

  vryfidRow: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '14px',
    background: 'linear-gradient(135deg, #0C3C38 0%, #115E59 100%)',
    borderRadius: '14px',
    padding: '14px 18px',
    textDecoration: 'none',
    border: '1px solid rgba(94, 234, 212, 0.2)',
    boxShadow: '0 4px 14px rgba(12, 60, 56, 0.18)',
    overflow: 'hidden',
  },
  vryfidRowLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    flex: 1,
    minWidth: 0,
  },
  vryfidBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '10.5px',
    fontWeight: '800',
    letterSpacing: '0.2px',
    color: '#FBBF24',
    background: 'rgba(251, 191, 36, 0.1)',
    border: '1px solid rgba(251, 191, 36, 0.25)',
    borderRadius: '999px',
    padding: '4px 9px',
    flexShrink: 0,
  },
  vryfidBadgePulse: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    background: '#FBBF24',
  },
  vryfidRowText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  vryfidRowTitle: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#F0FDFA',
    letterSpacing: '-0.1px',
  },
  vryfidRowSub: {
    fontSize: '11.5px',
    color: '#5EEAD4',
    fontWeight: '500',
  },
  vryfidRowLink: {
    fontSize: '12px',
    fontWeight: '800',
    color: '#FBBF24',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    letterSpacing: '0.2px',
  },
};
