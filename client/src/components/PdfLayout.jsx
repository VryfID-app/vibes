/* Dedicated high-contrast layout rendered off-screen and captured for PDF */

const TEAL   = '#0D9488';
const INK    = '#0F172A';
const MUTED  = '#64748B';
const BORDER = '#E2E8F0';
const WHITE  = '#FFFFFF';

const CAT_META = {
  schools:   { emoji: '🎓', label: 'Schools',   color: '#2563EB', bg: '#EFF6FF' },
  crime:     { emoji: '🛡️', label: 'Safety',     color: '#16A34A', bg: '#F0FDF4' },
  grocery:   { emoji: '🛒', label: 'Grocery',    color: '#D97706', bg: '#FFFBEB' },
  parking:   { emoji: '🅿️', label: 'Parking',    color: '#7C3AED', bg: '#F5F3FF' },
  nightlife: { emoji: '🍹', label: 'Nightlife',  color: '#EA580C', bg: '#FFF7ED' },
  transit:   { emoji: '🚆', label: 'Transit',    color: '#0891B2', bg: '#ECFEFF' },
  traffic:   { emoji: '🚗', label: 'Traffic',    color: '#E11D48', bg: '#FFF1F2' },
};

function scoreGradient(s) {
  if (s >= 70) return 'linear-gradient(135deg, #0D9488, #16A34A)';
  if (s >= 40) return 'linear-gradient(135deg, #D97706, #F97316)';
  return 'linear-gradient(135deg, #DC2626, #DB2777)';
}

function scoreLabel(s) {
  if (s >= 85) return '🌴 Paradise Vibes';
  if (s >= 70) return '✨ Great Vibes';
  if (s >= 55) return '😎 Decent Vibes';
  if (s >= 40) return '🤔 Mixed Vibes';
  return '⚠️ Rough Vibes';
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: MUTED, marginBottom: 10, paddingBottom: 6, borderBottom: `2px solid ${TEAL}` }}>
        {title}
      </div>
      {children}
    </div>
  );
}

export default function PdfLayout({ report, rentalReport, address, summaryText }) {
  if (!report) return null;
  const score = report.vibeScore || 0;
  const cats = report.categories || {};

  return (
    <div style={{ fontFamily: 'Inter, -apple-system, sans-serif', background: WHITE, color: INK, width: 720, padding: '0 0 32px' }}>

      {/* Header */}
      <div style={{ background: INK, padding: '20px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ color: WHITE, fontWeight: 900, fontSize: 20, letterSpacing: '-0.5px' }}>VryfID <span style={{ color: TEAL }}>Vibes</span></div>
          <div style={{ color: '#94A3B8', fontSize: 12, marginTop: 3 }}>{address}</div>
        </div>
        <div style={{ color: '#475569', fontSize: 11 }}>vryfidvibes.com</div>
      </div>

      <div style={{ padding: '28px 32px 0' }}>

        {/* Score card */}
        <div style={{ background: scoreGradient(score), borderRadius: 16, padding: '24px 28px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Neighborhood Vibe Score</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ color: WHITE, fontSize: 80, fontWeight: 900, lineHeight: 1, letterSpacing: '-4px' }}>{score}</span>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 20 }}>/100</span>
            </div>
            <div style={{ color: WHITE, fontWeight: 700, fontSize: 18, marginTop: 8 }}>{scoreLabel(score)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            {/* Bar */}
            <div style={{ width: 140, height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ width: `${score}%`, height: '100%', background: 'rgba(255,255,255,0.85)', borderRadius: 99 }} />
            </div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 8 }}>{score} out of 100</div>
          </div>
        </div>

        {/* Summary */}
        {summaryText && (
          <div style={{ background: '#F0FDFA', border: `2px solid #99F6E4`, borderRadius: 14, padding: '18px 22px', marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>The Vibe</div>
            <p style={{ color: '#134E4A', fontSize: 15, lineHeight: 1.7, fontStyle: 'italic', margin: 0 }}>{summaryText}</p>
          </div>
        )}

        {/* Category grid */}
        <Section title="Category Breakdown">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {Object.entries(cats).map(([key, data]) => {
              const m = CAT_META[key];
              if (!m) return null;
              return (
                <div key={key} style={{ background: m.bg, border: `2px solid ${m.color}33`, borderRadius: 12, padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 16 }}>{m.emoji}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: m.color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{m.label}</span>
                    </div>
                    <span style={{ fontSize: 30, fontWeight: 900, color: m.color, letterSpacing: '-1px' }}>{data.rating}</span>
                  </div>
                  <div style={{ height: 5, background: '#E5E7EB', borderRadius: 99, overflow: 'hidden', marginBottom: 8 }}>
                    <div style={{ width: `${data.rating}%`, height: '100%', background: m.color, borderRadius: 99 }} />
                  </div>
                  <p style={{ fontSize: 12, color: '#374151', lineHeight: 1.5, margin: 0 }}>{data.description}</p>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Grocery */}
        {report.nearbyGrocery?.length > 0 && (
          <Section title="🛒 Nearby Grocery">
            {report.nearbyGrocery.map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: i % 2 === 0 ? '#F8FAFC' : WHITE, borderRadius: 8, marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: INK }}>{s.name}</span>
                <span style={{ fontSize: 12, color: MUTED }}>{s.distance} · {s.walkTime} walk</span>
              </div>
            ))}
          </Section>
        )}

        {/* Nightlife */}
        {report.nearbyNightlife?.length > 0 && (
          <Section title="🍹 Nearby Nightlife">
            {report.nearbyNightlife.map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: i % 2 === 0 ? '#FFF7ED' : WHITE, borderRadius: 8, marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: INK }}>{s.name}</span>
                <span style={{ fontSize: 12, color: '#EA580C', fontStyle: 'italic' }}>{s.vibe}</span>
              </div>
            ))}
          </Section>
        )}

        {/* Airport */}
        {report.nearestAirport && (
          <Section title="✈️ Nearest Airport">
            <div style={{ background: '#F8FAFC', border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: INK }}>{report.nearestAirport.name}</div>
                <div style={{ fontSize: 12, color: MUTED, marginTop: 3 }}>{report.nearestAirport.distance} · {report.nearestAirport.driveTime}</div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: TEAL, letterSpacing: '-1px' }}>{report.nearestAirport.code}</div>
            </div>
          </Section>
        )}

        {/* Hidden gem */}
        {report.hiddenGem && (
          <div style={{ background: '#FFFBEB', border: '2px solid #FDE68A', borderRadius: 14, padding: '14px 18px', marginBottom: 24, display: 'flex', gap: 10 }}>
            <span style={{ fontSize: 20 }}>✨</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#B45309', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Hidden Gem</div>
              <p style={{ fontSize: 13, color: '#78350F', lineHeight: 1.6, margin: 0 }}>{report.hiddenGem}</p>
            </div>
          </div>
        )}

        {/* Rental section */}
        {rentalReport && (
          <>
            {/* Rent prices */}
            <Section title="🏠 Rental Market">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 16 }}>
                {[['Studio', rentalReport.avgRent?.studio], ['1 Bed', rentalReport.avgRent?.oneBed], ['2 Bed', rentalReport.avgRent?.twoBed], ['3 Bed', rentalReport.avgRent?.threeBed]].filter(([,v]) => v).map(([label, val]) => (
                  <div key={label} style={{ background: '#F0FDFA', border: '2px solid #99F6E4', borderRadius: 10, padding: '12px 10px', textAlign: 'center' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: TEAL, letterSpacing: '-0.5px' }}>{val}</div>
                  </div>
                ))}
              </div>

              {/* Fees */}
              {rentalReport.fees && (
                <div style={{ borderRadius: 10, overflow: 'hidden', border: `1.5px solid ${BORDER}`, marginBottom: 12 }}>
                  {[['Security Deposit', rentalReport.fees.securityDeposit], ['Broker Fee', rentalReport.fees.brokerFee], ['Application Fee', rentalReport.fees.applicationFee], ['Min. Credit Score', rentalReport.requirements?.creditScore], ['Income Requirement', rentalReport.requirements?.incomeRatio]].filter(([,v]) => v).map(([k, v], i) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 14px', background: i % 2 === 0 ? '#F8FAFC' : WHITE }}>
                      <span style={{ fontSize: 12, color: MUTED, fontWeight: 500 }}>{k}</span>
                      <span style={{ fontSize: 12, color: INK, fontWeight: 700, textAlign: 'right', maxWidth: '55%' }}>{v}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Docs */}
              {rentalReport.requiredDocs?.length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Documents You'll Need</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {rentalReport.requiredDocs.map((d, i) => (
                      <div key={i} style={{ background: '#F0FDFA', border: '1px solid #CCFBF1', borderRadius: 8, padding: '8px 10px', display: 'flex', gap: 8 }}>
                        <span style={{ color: TEAL, fontWeight: 800, fontSize: 12, flexShrink: 0 }}>✓</span>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: INK }}>{d.doc}</div>
                          {d.note && <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{d.note}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Local tips */}
              {rentalReport.localTips && (
                <div style={{ background: '#FFFBEB', border: '2px solid #FDE68A', borderRadius: 10, padding: '12px 14px', marginTop: 12, display: 'flex', gap: 8 }}>
                  <span style={{ fontSize: 16 }}>💡</span>
                  <p style={{ fontSize: 12, color: '#78350F', lineHeight: 1.6, margin: 0 }}>{rentalReport.localTips}</p>
                </div>
              )}
            </Section>
          </>
        )}

      </div>

      {/* Footer */}
      <div style={{ background: INK, margin: '20px 0 0', padding: '14px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#475569', fontSize: 11 }}>Generated by VryfID Vibes</span>
        <span style={{ color: TEAL, fontSize: 11, fontWeight: 700 }}>vryfidvibes.com</span>
      </div>
    </div>
  );
}
