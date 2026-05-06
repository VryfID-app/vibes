import { useState, useEffect, useRef } from 'react';
import SearchBar from './components/SearchBar';
import VibesReport from './components/VibesReport';
import VibesLoader from './components/VibesLoader';
import FindMyPlace from './components/FindMyPlace';
import NYCBackground from './components/NYCBackground';
import { encodeSharePayload, decodeSharePayload } from './utils/sharePayload';

const STAGES = [
  'Extracting address...',
  'Searching neighborhood data...',
  'Scraping top results...',
  'Generating your vibe report...',
];

export default function App() {
  const [phase, setPhase] = useState('idle'); // idle | loading | streaming | done | error
  const [statusMessage, setStatusMessage] = useState('');
  const [address, setAddress] = useState('');
  const [summaryText, setSummaryText] = useState('');
  const [report, setReport] = useState(null);
  const [reportId, setReportId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [rentalReport, setRentalReport] = useState(null);
  const [rentalLoading, setRentalLoading] = useState(false);
  const [rentalError, setRentalError] = useState('');
  const abortRef = useRef(null);
  const [activeTab, setActiveTab] = useState('score'); // 'score' | 'find'
  const scoreHintRef = useRef(null); // score pre-computed in FindMyPlace

  function switchTab(tab) {
    if (tab === activeTab) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (phase !== 'idle') handleReset();
    setActiveTab(tab);
  }

  // Handle shared report in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payload = params.get('r');
    const id = params.get('id');
    if (payload) {
      loadSharedPayload(payload);
      return;
    }
    if (id) loadSharedReport(id);
  }, []);

  function loadSharedPayload(payload) {
    try {
      const parsed = decodeSharePayload(payload);
      if (!parsed?.report) throw new Error('Invalid payload');
      setAddress(parsed.address || '');
      setReport(parsed.report);
      setSummaryText(parsed.report.vibeSummary || '');
      setReportId(parsed.id || null);
      setPhase('done');
    } catch {
      setPhase('error');
      setErrorMsg('This shared report link is invalid.');
    }
  }

  function buildShareUrl(id, nextAddress, nextReport) {
    const params = new URLSearchParams();
    if (id) params.set('id', id);
    params.set('r', encodeSharePayload({
      id,
      address: nextAddress,
      report: nextReport,
    }));
    return `?${params.toString()}`;
  }

  async function loadSharedReport(id) {
    setPhase('loading');
    setStatusMessage('Loading shared report...');
    try {
      const res = await fetch(`/api/report/${id}`);
      if (!res.ok) throw new Error('Report not found');
      const { report } = await res.json();
      setReport(report);
      setSummaryText(report.vibeSummary);
      setReportId(id);
      setPhase('done');
    } catch {
      setPhase('error');
      setErrorMsg('This shared report has expired or does not exist.');
    }
  }

  async function handleSearch(input, scoreHint = null) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    scoreHintRef.current = scoreHint;
    // Cancel any in-flight request
    if (abortRef.current) abortRef.current.abort();

    setPhase('loading');
    setStatusMessage('Starting...');
    setAddress('');
    setSummaryText('');
    setReport(null);
    setReportId(null);
    setErrorMsg('');
    setRentalReport(null);
    setRentalLoading(false);
    setRentalError('');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/vibes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6));
            handleEvent(event);
          } catch {}
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setPhase('error');
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    }
  }

  // Auto-fetch rental when address is known (in parallel with vibe generation)
  async function fetchRental(addr) {
    setRentalLoading(true);
    setRentalError('');
    try {
      const res = await fetch('/api/rental', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: addr }),
      });
      if (!res.ok) throw new Error('failed');
      const { report } = await res.json();
      setRentalReport(report);
    } catch {
      setRentalError('Could not load rental data.');
    } finally {
      setRentalLoading(false);
    }
  }

  function handleEvent(event) {
    switch (event.type) {
      case 'status':
        setStatusMessage(event.message);
        break;
      case 'address':
        setAddress(event.address);
        fetchRental(event.address);
        break;
      case 'summary_chunk':
        setPhase('streaming');
        setSummaryText((prev) => prev + event.text);
        break;
      case 'report': {
        const hint = scoreHintRef.current;
        const data = hint != null ? { ...event.data, vibeScore: hint } : event.data;
        scoreHintRef.current = null;
        setReport(data);
        setReportId(event.id);
        setPhase('done');
        window.history.replaceState({}, '', buildShareUrl(event.id, address, data));
        break;
      }
      case 'error':
        setPhase('error');
        setErrorMsg(event.message);
        break;
    }
  }

  function handleReset() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setPhase('idle');
    setAddress('');
    setSummaryText('');
    setReport(null);
    setReportId(null);
    setErrorMsg('');
    setRentalReport(null);
    setRentalLoading(false);
    setRentalError('');
    window.history.replaceState({}, '', '/');
  }

  const showSkeleton = phase === 'loading';
  const showStreaming = phase === 'streaming';
  const showReport = phase === 'done' && report;

  return (
    <div style={styles.page}>
      <NYCBackground />

      {/* Header */}
      <header style={styles.header} className="site-header">
        <div style={styles.logo} onClick={handleReset}>
          <img src="/vryfid-logo.jpeg" alt="VryfID" style={styles.logoImg} />
          <span style={styles.vibesText}>Vibes</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="header-right">
          <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.poweredBy} className="powered-by-pill">
            <span style={styles.poweredByInner}>
              <span style={styles.poweredByPulse} />
              <span style={styles.poweredByText} className="powered-by-label">Powered by</span>
              <span className="powered-by-badge" style={styles.poweredByBrand}>VryfID</span>
              <span style={styles.poweredByArrow} className="powered-by-arr">↗</span>
            </span>
          </a>
          {phase !== 'idle' && (
            <button style={styles.newSearch} onClick={handleReset}>
              New search
            </button>
          )}
        </div>
      </header>

      {/* Full-bleed city hero — only on idle score tab */}
      {phase === 'idle' && activeTab === 'score' && (
        <>
          <div style={styles.cityHero} className="fade-up">
            <div style={styles.cityHeroOverlay} />
            <div style={styles.cityHeroContent}>
              <div style={styles.heroBadge}>
                <span style={styles.heroBadgeDot} className="pulse-dot" />
                Free &nbsp;·&nbsp; Instant &nbsp;·&nbsp; Any Address
              </div>
              <h1 style={styles.heroTitle} className="hero-title">
                Find your dream home.<br />
                <span style={styles.heroAccent}>Get your vibe score.</span>
              </h1>
              <p style={styles.heroSub} className="hero-sub">
                The real vibe on any neighborhood — schools, safety, nightlife, transit, and the nearest beach (or airport). Everything your realtor conveniently forgot to mention.
              </p>
              <div style={styles.heroSearchWrap}>
                <SearchBar onSearch={handleSearch} loading={phase === 'loading' || phase === 'streaming'} />
              </div>
            </div>
            <div style={styles.cityLabelsTop}>
              {['Miami', 'Los Angeles', 'New York', 'Chicago', 'Austin'].map(city => (
                <span key={city} style={styles.cityLabelTop}>
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
                  {city}
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      <main style={styles.main} className="site-main">
        {/* Tab toggle */}
        <div style={tabStyles.row}>
          <button
            style={{ ...tabStyles.tab, ...(activeTab === 'score' ? tabStyles.tabActive : {}) }}
            onClick={() => switchTab('score')}
          >
            Score an Address
          </button>
          <button
            style={{ ...tabStyles.tab, ...(activeTab === 'find' ? tabStyles.tabFindActive : {}) }}
            onClick={() => switchTab('find')}
          >
            Find My Place
          </button>
        </div>

        {/* Find My Place mode */}
        {activeTab === 'find' && <FindMyPlace onScoreClick={(addr, scoreData) => { setActiveTab('score'); handleSearch(addr, scoreData?.score ?? null); }} />}

        {/* Score an Address mode */}
        {activeTab === 'score' && <>

        {/* Search bar — shown in main only after search starts */}
        {phase !== 'idle' && (
          <div style={styles.searchWrapTop}>
            <SearchBar onSearch={handleSearch} loading={phase === 'loading' || phase === 'streaming'} />
          </div>
        )}

        {/* Status message — only shown during streaming (loader handles loading phase) */}
        {phase === 'streaming' && statusMessage && (
          <p style={styles.status}>{statusMessage}</p>
        )}

        {/* Address pill */}
        {address && phase !== 'idle' && (
          <div style={styles.addressPill} className="fade-up address-pill">
            <span style={styles.addressIcon}>📍</span> {address}
          </div>
        )}

        {/* Error */}
        {phase === 'error' && (
          <div style={styles.errorBox} className="fade-up">
            <strong>Something went wrong</strong>
            <p>{errorMsg}</p>
            <button style={styles.retryBtn} onClick={handleReset}>Try again</button>
          </div>
        )}

        {/* Skeleton loading */}
        {showSkeleton && <VibesLoader statusMessage={statusMessage} />}

        {/* Report (streaming or done) */}
        {(showStreaming || showReport) && (
          <VibesReport
            report={report}
            summaryText={summaryText}
            streaming={showStreaming}
            reportId={reportId}
            address={address}
            shareReport={report}
            rentalReport={rentalReport}
            rentalLoading={rentalLoading}
            rentalError={rentalError}
          />
        )}

        </> /* end Score an Address */}
      </main>

      <footer style={styles.footer} className="footer-wrap">
        <div style={styles.footerTop} className="footer-top">
          {/* Brand */}
          <div style={styles.footerBrand} className="footer-brand">
            <img src="/vryfid-full-logo.jpeg" alt="VryfID" style={styles.footerLogo} />
            <p style={styles.footerTagline}>Your verified digital profile, simplified. Protecting every party in trust-dependent transactions.</p>
            <div style={styles.footerSocials} className="footer-socials">
              <a href="https://www.linkedin.com/company/vryfidllc/" target="_blank" rel="noreferrer" style={styles.socialIcon} aria-label="LinkedIn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
              <a href="https://www.instagram.com/gabe_einhorn/" target="_blank" rel="noreferrer" style={styles.socialIcon} aria-label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
              </a>
            </div>
          </div>

          {/* Verticals */}
          <div style={styles.footerCol}>
            <div style={styles.footerColLabel}>Verticals</div>
            {[
              ['Real Estate', 'https://vryfidinsights.com/real-estate/'],
              ['Insurance',   'https://vryfidinsights.com/insurance/'],
              ['Lending',     'https://vryfidinsights.com/lending/'],
              ['Brokerage',   'https://vryfidinsights.com/brokerage/'],
              ['Gig Economy', 'https://vryfidinsights.com/gig-economy/'],
            ].map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" style={styles.footerColLink}>{label}</a>
            ))}
          </div>

          {/* VryfID */}
          <div style={styles.footerCol}>
            <div style={styles.footerColLabel}>VryfID</div>
            <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.footerColLink}>Main Site</a>
            <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.footerColLink}>Verify a Tenant</a>
            <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.footerColLink}>Verify a Landlord</a>
            <a href="https://www.vryfid.com/" target="_blank" rel="noreferrer" style={styles.footerColLink}>For Managers</a>
          </div>

          {/* Vibes */}
          <div style={styles.footerCol}>
            <div style={styles.footerColLabel}>Vibes</div>
            <a href="https://VryfIDVibes.com" target="_blank" rel="noreferrer" style={styles.footerColLink}>Neighborhood Vibes</a>
          </div>

          {/* Founders */}
          <div style={styles.footerCol} className="footer-founders">
            <div style={styles.footerColLabel}>Meet Our Founders</div>
            <p style={styles.footerFounderDesc}>Brothers on a mission to make identity verification simple, secure, and universal.</p>
            <div style={styles.founderRow}>
              <img src="/gabe.jpeg" alt="Gabe Einhorn" style={styles.founderAvatar} />
              <div>
                <div style={styles.founderName}>Gabe Einhorn</div>
                <div style={styles.founderTitle}>Co-Founder, VryfID</div>
                <div style={styles.founderLinks}>
                  <a href="https://www.linkedin.com/in/gabe-einhorn-55b74822b/" target="_blank" rel="noreferrer" style={styles.founderLink}>LinkedIn ↗</a>
                  <a href="https://www.instagram.com/gabe_einhorn/" target="_blank" rel="noreferrer" style={styles.founderLink}>Instagram ↗</a>
                </div>
              </div>
            </div>
            <div style={styles.founderRow}>
              <img src="/aiden.jpeg" alt="Aiden Einhorn" style={styles.founderAvatar} />
              <div>
                <div style={styles.founderName}>Aiden Einhorn</div>
                <div style={styles.founderTitle}>Co-Founder, VryfID</div>
                <div style={styles.founderLinks}>
                  <a href="https://www.linkedin.com/in/aiden-einhorn-370095292/" target="_blank" rel="noreferrer" style={styles.founderLink}>LinkedIn ↗</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.footerBottom} className="footer-bottom">
          <span>© 2026 VryfID LLC. All rights reserved.</span>
          <a href="https://VryfIDVibes.com" style={styles.footerBottomLink}>VryfIDVibes.com</a>
        </div>
      </footer>
    </div>
  );
}

const tabStyles = {
  row: {
    display: 'flex',
    gap: '8px',
    background: 'rgba(255,255,255,0.6)',
    border: '1.5px solid rgba(13,148,136,0.12)',
    borderRadius: '999px',
    padding: '5px',
    marginTop: '16px',
    marginBottom: '8px',
    backdropFilter: 'blur(8px)',
    boxShadow: '0 2px 12px rgba(12,60,56,0.06)',
    width: 'fit-content',
    alignSelf: 'center',
  },
  tab: {
    padding: '10px 22px',
    borderRadius: '999px',
    border: 'none',
    background: 'transparent',
    color: '#6B7F7C',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
    letterSpacing: '0.1px',
    whiteSpace: 'nowrap',
  },
  tabActive: {
    background: '#0C3C38',
    color: '#FFFFFF',
    boxShadow: '0 4px 14px rgba(12,60,56,0.22)',
  },
  tabFindActive: {
    background: 'linear-gradient(135deg, #FF6B5B 0%, #FBBF24 100%)',
    color: '#FFFFFF',
    boxShadow: '0 4px 14px rgba(255,107,91,0.3)',
  },
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 32px',
    borderBottom: '1px solid rgba(12, 60, 56, 0.08)',
    position: 'sticky',
    top: 0,
    background: 'rgba(253, 245, 230, 0.85)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    zIndex: 10,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  logoImg: {
    height: '34px',
    width: 'auto',
    borderRadius: '6px',
    objectFit: 'contain',
  },
  vibesText: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontWeight: '700',
    fontSize: '22px',
    background: 'linear-gradient(135deg, #FF6B5B 0%, #FBBF24 60%, #0D9488 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.8px',
    fontStyle: 'italic',
  },
  newSearch: {
    background: '#FFFFFF',
    color: '#0F766E',
    border: '1.5px solid rgba(13, 148, 136, 0.25)',
    padding: '8px 18px',
    borderRadius: '999px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    letterSpacing: '0.1px',
    boxShadow: '0 1px 3px rgba(12, 60, 56, 0.06)',
  },
  poweredBy: {
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #0C3C38 0%, #115E59 100%)',
    border: '1px solid rgba(251, 191, 36, 0.35)',
    borderRadius: '999px',
    padding: '7px 16px 7px 11px',
    boxShadow: '0 0 20px rgba(251, 191, 36, 0.18), inset 0 1px 0 rgba(255,255,255,0.08)',
    whiteSpace: 'nowrap',
    transition: 'box-shadow 0.2s, transform 0.2s',
  },
  poweredByInner: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
  },
  poweredByPulse: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: '#FBBF24',
    boxShadow: '0 0 8px #FBBF24',
    flexShrink: 0,
  },
  poweredByText: {
    fontSize: '11px',
    color: '#99F6E4',
    fontWeight: '500',
    letterSpacing: '0.3px',
  },
  poweredByBrand: {
    fontSize: '13px',
    fontWeight: '800',
    letterSpacing: '-0.2px',
  },
  poweredByArrow: {
    fontSize: '11px',
    color: '#FBBF24',
    fontWeight: '700',
  },
  main: {
    flex: 1,
    width: '100%',
    maxWidth: '760px',
    margin: '0 auto',
    padding: '0 24px 80px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  cityHero: {
    position: 'relative',
    width: '100%',
    height: '96vh',
    minHeight: '580px',
    backgroundImage: "url('/cities-hero.jpg')",
    backgroundSize: 'cover',
    backgroundPosition: 'center 30%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cityHeroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(180deg, rgba(5,10,22,0.12) 0%, rgba(5,10,22,0.30) 35%, rgba(5,10,22,0.78) 80%, #07051A 100%)',
    pointerEvents: 'none',
  },
  cityHeroContent: {
    position: 'relative',
    zIndex: 2,
    textAlign: 'center',
    padding: '0 24px 24px',
    maxWidth: '820px',
    width: '100%',
  },
  heroSearchWrap: {
    marginTop: '28px',
    width: '100%',
    maxWidth: '640px',
    margin: '28px auto 0',
  },
  cityLabelsTop: {
    position: 'absolute',
    bottom: '28px',
    left: 0,
    right: 0,
    zIndex: 3,
    display: 'flex',
    justifyContent: 'space-around',
    padding: '0 32px',
    pointerEvents: 'none',
  },
  cityLabelTop: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '0.13em',
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.75)',
    background: 'rgba(0,0,0,0.30)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    padding: '5px 11px',
    borderRadius: '999px',
    border: '1px solid rgba(255,255,255,0.12)',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.75)',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '1.2px',
    padding: '8px 18px',
    borderRadius: '999px',
    marginBottom: '28px',
    textTransform: 'uppercase',
    border: '1px solid rgba(255,255,255,0.14)',
    backdropFilter: 'blur(6px)',
  },
  heroBadgeDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: '#10B981',
    flexShrink: 0,
  },
  heroTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'clamp(38px, 6vw, 68px)',
    fontWeight: '900',
    letterSpacing: '-2px',
    color: '#fff',
    lineHeight: 1.08,
    marginBottom: '20px',
  },
  heroAccent: {
    background: 'linear-gradient(135deg, #FF6B5B 0%, #FBBF24 55%, #10B981 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontStyle: 'italic',
    display: 'inline-block',
    paddingBottom: '6px',
  },
  heroSub: {
    fontSize: '17px',
    color: 'rgba(255,255,255,0.62)',
    fontWeight: '400',
    lineHeight: 1.65,
    maxWidth: '540px',
    margin: '0 auto',
  },
  searchWrapCenter: {
    width: '100%',
    paddingBottom: '32px',
  },
  searchWrapTop: {
    width: '100%',
    paddingTop: '32px',
    paddingBottom: '8px',
  },
  status: {
    fontSize: '14px',
    color: '#6B7F7C',
    textAlign: 'center',
    marginBottom: '8px',
    fontStyle: 'italic',
  },
  addressPill: {
    background: 'linear-gradient(135deg, rgba(13,148,136,0.08) 0%, rgba(251,191,36,0.08) 100%)',
    color: '#0F766E',
    padding: '10px 20px',
    borderRadius: '999px',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    border: '1px solid rgba(13, 148, 136, 0.2)',
    boxShadow: '0 1px 3px rgba(12, 60, 56, 0.05)',
  },
  addressIcon: { fontSize: '14px' },
  errorBox: {
    background: '#FFF5F5',
    border: '1.5px solid #FCA5A5',
    borderRadius: '20px',
    padding: '28px',
    textAlign: 'center',
    color: '#991B1B',
    width: '100%',
    marginTop: '24px',
  },
  retryBtn: {
    marginTop: '16px',
    background: 'linear-gradient(135deg, #FF6B5B 0%, #EF4444 100%)',
    color: '#fff',
    border: 'none',
    padding: '12px 26px',
    borderRadius: '999px',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '14px',
    fontFamily: 'inherit',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
  },
  footer: {
    borderTop: '1px solid rgba(12, 60, 56, 0.08)',
    background: 'linear-gradient(180deg, #0C3C38 0%, #0F2E2B 100%)',
    color: '#8FA29F',
    padding: '56px 32px 28px',
    position: 'relative',
    overflow: 'hidden',
  },
  footerTop: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr',
    gap: '32px',
    maxWidth: '1100px',
    margin: '0 auto 40px',
  },
  footerBrand: { display: 'flex', flexDirection: 'column', gap: '12px' },
  footerLogo: { height: '44px', width: 'auto', borderRadius: '8px', objectFit: 'contain' },
  footerTagline: { fontSize: '13px', color: '#8FA29F', lineHeight: 1.65, margin: 0 },
  footerSocials: { display: 'flex', gap: '10px', marginTop: '4px' },
  socialIcon: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: '34px', height: '34px', borderRadius: '10px',
    background: 'rgba(255,255,255,0.06)', color: '#CFFAF4',
    textDecoration: 'none', transition: 'all 0.2s',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  footerCol: { display: 'flex', flexDirection: 'column', gap: '8px' },
  footerColLabel: {
    fontSize: '11px', fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: '0.12em', color: '#FBBF24', marginBottom: '6px',
  },
  footerColLink: {
    fontSize: '13px', color: '#A8BDB9', textDecoration: 'none',
    lineHeight: 1.7, transition: 'color 0.2s',
  },
  footerFounderDesc: { fontSize: '12px', color: '#6B7F7C', lineHeight: 1.55, margin: '0 0 12px' },
  founderRow: { display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' },
  founderAvatar: {
    width: '42px', height: '42px', borderRadius: '50%',
    objectFit: 'cover', flexShrink: 0,
    border: '2px solid rgba(251, 191, 36, 0.3)',
  },
  founderName: { fontSize: '13px', fontWeight: '700', color: '#F9E7CD' },
  founderTitle: { fontSize: '11px', color: '#6B7F7C', marginBottom: '4px' },
  founderLinks: { display: 'flex', gap: '10px' },
  founderLink: { fontSize: '11px', color: '#5EEAD4', textDecoration: 'none', fontWeight: '700' },
  footerBottom: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    maxWidth: '1100px', margin: '0 auto',
    paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.06)',
    fontSize: '12px', color: '#6B7F7C',
  },
  footerBottomLink: { color: '#5EEAD4', textDecoration: 'none', fontSize: '12px', fontWeight: '600' },
};
