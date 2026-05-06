import { useEffect, useRef } from 'react';
import { GraduationCap, Shield, ShoppingCart, CircleParking, Wine, Train, Car, Sparkles } from 'lucide-react';
import { VibesShareSection } from './VibesShareSection';
import CategoryCard from './CategoryCard';
import ShareButton from './ShareButton';
import GroceryList from './GroceryList';
import NightlifeList from './NightlifeList';
import MapEmbed from './MapEmbed';
import AirportCard from './AirportCard';
import RentalReport from './RentalReport';
import PdfButton from './PdfButton';
import PdfLayout from './PdfLayout';

const CONFETTI = [
  { left:  '3%', color: '#FBBF24', w: 10, h: 10, dur: 2.8, delay: 0.00 },
  { left:  '8%', color: '#FF6B5B', w:  8, h: 12, dur: 2.3, delay: 0.10 },
  { left: '14%', color: '#5EEAD4', w: 12, h:  8, dur: 2.6, delay: 0.30 },
  { left: '20%', color: '#FBBF24', w:  7, h:  7, dur: 2.1, delay: 0.05 },
  { left: '27%', color: '#10B981', w: 11, h:  9, dur: 3.0, delay: 0.40 },
  { left: '34%', color: '#FF6B5B', w:  9, h: 11, dur: 2.4, delay: 0.15 },
  { left: '41%', color: '#FBBF24', w:  8, h:  8, dur: 2.7, delay: 0.25 },
  { left: '48%', color: '#5EEAD4', w: 13, h:  7, dur: 2.2, delay: 0.35 },
  { left: '55%', color: '#FBBF24', w:  7, h: 10, dur: 2.9, delay: 0.10 },
  { left: '62%', color: '#FF6B5B', w: 10, h:  8, dur: 2.5, delay: 0.45 },
  { left: '68%', color: '#10B981', w:  8, h: 12, dur: 2.3, delay: 0.20 },
  { left: '74%', color: '#FBBF24', w: 12, h:  7, dur: 2.6, delay: 0.30 },
  { left: '80%', color: '#5EEAD4', w:  9, h:  9, dur: 2.1, delay: 0.00 },
  { left: '87%', color: '#FF6B5B', w: 11, h:  8, dur: 2.8, delay: 0.40 },
  { left: '93%', color: '#FBBF24', w:  7, h: 11, dur: 2.4, delay: 0.15 },
  { left:  '6%', color: '#5EEAD4', w:  9, h:  7, dur: 3.1, delay: 0.50 },
  { left: '18%', color: '#FBBF24', w: 11, h: 10, dur: 2.7, delay: 0.60 },
  { left: '32%', color: '#FF6B5B', w:  8, h:  8, dur: 3.2, delay: 0.55 },
  { left: '50%', color: '#10B981', w: 10, h:  9, dur: 2.9, delay: 0.70 },
  { left: '66%', color: '#FBBF24', w:  7, h: 12, dur: 2.6, delay: 0.65 },
  { left: '78%', color: '#5EEAD4', w: 12, h:  8, dur: 3.0, delay: 0.80 },
  { left: '91%', color: '#FF6B5B', w:  9, h: 10, dur: 2.3, delay: 0.45 },
];

function ConfettiOverlay() {
  const mountedRef = useRef(false);
  useEffect(() => { mountedRef.current = true; }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 200, overflow: 'hidden' }}>
      {CONFETTI.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: '-14px',
            left: p.left,
            width: p.w,
            height: p.h,
            borderRadius: p.w === p.h ? '50%' : '2px',
            background: p.color,
            animation: `confettiDrop ${p.dur}s ${p.delay}s ease-in forwards`,
          }}
        />
      ))}
    </div>
  );
}

function LegendaryBanner() {
  return (
    <div style={legendaryStyles.banner} className="legendary-banner-in">
      <div style={legendaryStyles.glow1} />
      <div style={legendaryStyles.glow2} />
      <div style={legendaryStyles.inner} className="legendary-inner">
        <span style={legendaryStyles.crown} className="crown-drop">👑</span>
        <div style={legendaryStyles.textBlock}>
          <div style={legendaryStyles.title}>Nachum Weinstock Lives Here</div>
          <div style={legendaryStyles.sub}>3907 Ave S · Brooklyn, NY · The Most Legendary Address in the Borough</div>
        </div>
        <div style={legendaryStyles.badge} className="legendary-badge">PERFECT 100</div>
      </div>
    </div>
  );
}

const legendaryStyles = {
  banner: {
    position: 'relative',
    background: 'linear-gradient(135deg, #1C1003 0%, #78350F 30%, #B45309 60%, #D97706 100%)',
    border: '1.5px solid rgba(251, 191, 36, 0.5)',
    borderRadius: '22px',
    padding: '24px 26px',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(251, 191, 36, 0.30), 0 2px 8px rgba(0,0,0,0.3)',
  },
  glow1: {
    position: 'absolute', top: '-60px', right: '-40px',
    width: '220px', height: '220px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(251,191,36,0.35) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  glow2: {
    position: 'absolute', bottom: '-50px', left: '-30px',
    width: '180px', height: '180px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,107,91,0.25) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  inner: {
    display: 'flex', alignItems: 'center', gap: '18px',
    position: 'relative', zIndex: 1,
  },
  crown: { fontSize: '40px', flexShrink: 0, lineHeight: 1 },
  textBlock: { flex: 1 },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '22px', fontWeight: '900', color: '#FEF3C7',
    letterSpacing: '-0.4px', lineHeight: 1.2, marginBottom: '6px',
  },
  sub: {
    fontSize: '12px', fontWeight: '600', color: '#FCD34D',
    letterSpacing: '0.5px', textTransform: 'uppercase', opacity: 0.85,
  },
  badge: {
    background: 'linear-gradient(135deg, #FBBF24 0%, #FF6B5B 100%)',
    color: '#FFFFFF', fontSize: '11px', fontWeight: '900',
    padding: '8px 16px', borderRadius: '999px',
    letterSpacing: '1px', textTransform: 'uppercase', flexShrink: 0,
    boxShadow: '0 4px 14px rgba(255,107,91,0.5)',
    whiteSpace: 'nowrap',
  },
};

const CATEGORY_META = {
  schools:   { Icon: GraduationCap, label: 'Schools',       bg: 'linear-gradient(135deg, #ECFEFE 0%, #F0FDFA 100%)', border: '#99F6E4', accent: '#0D9488' },
  crime:     { Icon: Shield,        label: 'Crime & Safety', bg: 'linear-gradient(135deg, #F0FDF4 0%, #ECFEFE 100%)', border: '#A7F3D0', accent: '#059669' },
  grocery:   { Icon: ShoppingCart,  label: 'Grocery Access', bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3E4 100%)', border: '#FDE68A', accent: '#D97706' },
  parking:   { Icon: CircleParking, label: 'Parking',        bg: 'linear-gradient(135deg, #F0F9FF 0%, #ECFEFE 100%)', border: '#BAE6FD', accent: '#0369A1' },
  nightlife: { Icon: Wine,          label: 'Nightlife',      bg: 'linear-gradient(135deg, #FFF1F2 0%, #FFFBEB 100%)', border: '#FECACA', accent: '#FF6B5B' },
  transit:   { Icon: Train,         label: 'Public Transit', bg: 'linear-gradient(135deg, #ECFEFE 0%, #EFF6FF 100%)', border: '#A5F3FC', accent: '#0891B2' },
  traffic:   { Icon: Car,           label: 'Traffic',        bg: 'linear-gradient(135deg, #FEF3E4 0%, #FFF1F2 100%)', border: '#FDBA74', accent: '#C2410C' },
};

function scoreColor(r) {
  if (r >= 70) return '#059669';
  if (r >= 40) return '#D97706';
  return '#DC2626';
}

function ExpandedCategory({ categoryKey, data, children }) {
  const meta = CATEGORY_META[categoryKey];
  const { Icon, label, bg, border, accent } = meta;
  const color = scoreColor(data.rating);

  return (
    <div style={{ ...styles.expandedCard, background: bg, borderColor: border }} className="fade-up">
      <div style={styles.expandedTop}>
        <div style={styles.expandedLeft}>
          {Icon && (
            <div style={{ ...styles.expandedIconWrap, background: accent }}>
              <Icon size={16} color="#FFFFFF" strokeWidth={2.2} />
            </div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ ...styles.expandedLabel, color: accent }}>{label}</div>
            <p style={styles.expandedDesc}>{data.description}</p>
          </div>
        </div>
        <div style={{ ...styles.ratingNum, color }}>{data.rating}</div>
      </div>
      <div style={styles.divider} />
      {children}
    </div>
  );
}

export default function VibesReport({ report, summaryText, streaming, reportId, address, shareReport, rentalReport, rentalLoading, rentalError }) {
  const cats = report?.categories || {};
  const standaloneKeys = ['schools', 'crime', 'parking', 'transit', 'traffic'];
  const isLegendary = !!report?.__easterEgg;
  const cardRef = useRef(null);

  return (
    <div style={styles.wrap} id="vibes-report-export">

      {isLegendary && <ConfettiOverlay />}

      {/* VryfID top CTA — only when report is ready and not easter egg */}
      {report && !isLegendary && (
        <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.vryfidBanner} className="fade-up vibe-banner">
          <span style={styles.vryfidBannerLeft}>
            <span style={styles.vryfidDot} />
            <span>Screen tenants and get verified — before anyone signs.</span>
          </span>
          <span style={styles.vryfidBannerCta}>Check out VryfID →</span>
        </a>
      )}

      {isLegendary && <LegendaryBanner />}

      {report ? (
        <VibesShareSection
          cardRef={cardRef}
          score={report.vibeScore}
          address={address}
          city={report.city}
          percentile={report.vibeScore}
          safety={cats.crime?.rating}
          quiet={cats.traffic?.rating}
          charm={cats.nightlife?.rating}
          transit={cats.transit?.rating}
          nightlife={cats.nightlife?.rating}
          schools={cats.schools?.rating}
        />
      ) : (
        <div style={styles.scorePlaceholder} className="skeleton" />
      )}

      <div style={styles.summaryCard} className="fade-up">
        <div style={styles.quoteAccent}>"</div>
        <p style={styles.summaryText}>
          {summaryText}
          {streaming && <span className="cursor" />}
        </p>
      </div>

      {report && (
        <>
          <MapEmbed address={address} />

          {cats.grocery && (
            <ExpandedCategory categoryKey="grocery" data={cats.grocery}>
              <GroceryList stores={report.nearbyGrocery} userAddress={address} embedded />
            </ExpandedCategory>
          )}

          {cats.nightlife && (
            <ExpandedCategory categoryKey="nightlife" data={cats.nightlife}>
              <NightlifeList spots={report.nearbyNightlife} userAddress={address} embedded />
            </ExpandedCategory>
          )}

          <div style={styles.catGrid} className="cat-grid">
            {standaloneKeys.map((key) => cats[key] ? (
              <CategoryCard key={key} category={key} data={cats[key]} />
            ) : null)}
          </div>

          {report.nearestAirport && (
            <AirportCard airport={report.nearestAirport} userAddress={address} />
          )}

          {report.hiddenGem && (
            <div style={styles.gemCard} className="fade-up">
              <div style={styles.gemGlow} />
              <div style={styles.gemHeader}>
                <div style={styles.gemIconWrap}>
                  <Sparkles size={14} color="#FFFFFF" strokeWidth={2.4} />
                </div>
                <span style={styles.gemLabel}>Hidden Gem</span>
              </div>
              <p style={styles.gemText}>{report.hiddenGem}</p>
            </div>
          )}

          <RentalReport
            report={rentalReport}
            loading={rentalLoading}
            error={rentalError}
          />

          <div style={styles.shareRow} className="fade-up">
            {reportId && <ShareButton reportId={reportId} address={address} report={shareReport} cardRef={cardRef} />}
            <PdfButton address={address} />
          </div>

          <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.vryfidBottomCard} className="fade-up vibe-bottom-card">
            <div style={styles.vryfidBottomOrb} />
            <div style={styles.vryfidBottomLeft}>
              <div style={styles.vryfidBottomTitle}>Ready to move? Get verified first.</div>
              <div style={styles.vryfidBottomSub}>VryfID makes you the tenant every landlord wants to pick.</div>
            </div>
            <div style={styles.vryfidBottomBtn} className="vibe-bottom-btn">Visit VryfID ↗</div>
          </a>
        </>
      )}

      {/* Hidden high-contrast layout for PDF capture */}
      {report && (
        <div id="pdf-layout-capture" style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
          <PdfLayout report={report} rentalReport={rentalReport} address={address} summaryText={summaryText} />
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: { width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' },
  scorePlaceholder: { height: '120px', borderRadius: '24px' },

  summaryCard: {
    background: 'linear-gradient(135deg, #FFFBEB 0%, #F0FDFA 100%)',
    border: '1.5px solid #99F6E4',
    borderRadius: '22px',
    padding: '28px 32px',
    position: 'relative',
    boxShadow: '0 4px 16px rgba(12, 60, 56, 0.06)',
  },
  quoteAccent: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '64px',
    lineHeight: 0.7,
    color: '#5EEAD4',
    marginBottom: '6px',
    display: 'block',
    userSelect: 'none',
    opacity: 0.6,
  },
  summaryText: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px',
    lineHeight: '1.65',
    color: '#0C3C38',
    fontWeight: '500',
    fontStyle: 'italic',
  },

  expandedCard: {
    border: '1.5px solid',
    borderRadius: '18px',
    padding: '20px 22px',
    boxShadow: '0 2px 10px rgba(12, 60, 56, 0.05)',
  },
  expandedTop: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '14px',
  },
  expandedLeft: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
    flex: 1,
  },
  expandedIconWrap: {
    width: '32px',
    height: '32px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 2px 8px rgba(12, 60, 56, 0.15)',
  },
  expandedLabel: {
    fontSize: '11px',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '5px',
  },
  expandedDesc: {
    fontSize: '13.5px',
    color: '#294D4A',
    lineHeight: 1.55,
    opacity: 0.9,
  },
  ratingNum: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '52px',
    fontWeight: '900',
    lineHeight: 1,
    letterSpacing: '-2px',
    flexShrink: 0,
  },
  divider: {
    borderTop: '1px solid rgba(12, 60, 56, 0.08)',
    marginBottom: '8px',
  },

  catGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
  },

  gemCard: {
    position: 'relative',
    background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3E4 55%, #FFF1F2 100%)',
    border: '1.5px solid #FDE68A',
    borderRadius: '20px',
    padding: '22px 24px',
    overflow: 'hidden',
    boxShadow: '0 4px 14px rgba(251, 191, 36, 0.12)',
  },
  gemGlow: {
    position: 'absolute',
    top: '-60px',
    right: '-40px',
    width: '180px',
    height: '180px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(251, 191, 36, 0.22) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  gemHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    marginBottom: '12px',
    position: 'relative',
    zIndex: 1,
  },
  gemIconWrap: {
    width: '26px',
    height: '26px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, #FBBF24 0%, #D97706 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(251, 191, 36, 0.35)',
  },
  gemLabel: {
    fontSize: '11px',
    fontWeight: '800',
    color: '#92400E',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
  },
  gemText: {
    fontSize: '15px',
    color: '#0C3C38',
    lineHeight: 1.65,
    position: 'relative',
    zIndex: 1,
    fontWeight: '500',
  },

  shareRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '10px',
    paddingTop: '10px',
    paddingBottom: '16px',
    flexWrap: 'wrap',
  },

  vryfidBanner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'linear-gradient(135deg, #0C3C38 0%, #115E59 100%)',
    borderRadius: '14px',
    padding: '14px 20px',
    textDecoration: 'none',
    gap: '12px',
    border: '1px solid rgba(94, 234, 212, 0.18)',
    boxShadow: '0 2px 12px rgba(12, 60, 56, 0.15)',
  },
  vryfidBannerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '13px',
    color: '#CFFAF4',
    fontWeight: '500',
  },
  vryfidDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: '#5EEAD4',
    flexShrink: 0,
    boxShadow: '0 0 10px #5EEAD4',
  },
  vryfidBannerCta: {
    fontSize: '12px',
    fontWeight: '800',
    color: '#5EEAD4',
    whiteSpace: 'nowrap',
    letterSpacing: '0.2px',
  },

  vryfidBottomCard: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'linear-gradient(135deg, #0C3C38 0%, #115E59 50%, #0F766E 100%)',
    borderRadius: '20px',
    padding: '24px 26px',
    textDecoration: 'none',
    gap: '16px',
    marginBottom: '8px',
    overflow: 'hidden',
    border: '1px solid rgba(251, 191, 36, 0.2)',
    boxShadow: '0 8px 24px rgba(12, 60, 56, 0.25), 0 0 0 1px rgba(94, 234, 212, 0.08)',
  },
  vryfidBottomOrb: {
    position: 'absolute',
    top: '-60px',
    right: '-40px',
    width: '220px',
    height: '220px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(251, 191, 36, 0.18) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  vryfidBottomLeft: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
  },
  vryfidBottomTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px',
    fontWeight: '900',
    color: '#FEFBF5',
    letterSpacing: '-0.3px',
    marginBottom: '5px',
  },
  vryfidBottomSub: {
    fontSize: '13px',
    color: '#99F6E4',
    lineHeight: 1.5,
    fontWeight: '500',
  },
  vryfidBottomBtn: {
    background: 'linear-gradient(135deg, #FBBF24 0%, #FF6B5B 100%)',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: '800',
    padding: '11px 20px',
    borderRadius: '12px',
    whiteSpace: 'nowrap',
    letterSpacing: '0.2px',
    flexShrink: 0,
    position: 'relative',
    zIndex: 1,
    boxShadow: '0 4px 14px rgba(255, 107, 91, 0.4)',
  },
};
