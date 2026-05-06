import { useState } from 'react';

const PROD_ORIGIN = 'https://vryfidvibes.com';

// Real brand SVG logos
const WhatsAppLogo = () => (
  <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#25D366"/>
    <path d="M34.6 13.3A14.7 14.7 0 0 0 24 9C16.3 9 10 15.3 10 23c0 2.5.7 4.9 1.9 7L10 38l8.2-1.9c2 1.1 4.3 1.7 6.6 1.7h.1C32.6 37.8 38 31.5 38 23.8c0-4-1.5-7.7-4.3-10.5zM24 35.4c-2.1 0-4.2-.6-6-1.6l-.4-.3-4.2 1 1-4-.3-.4a12.5 12.5 0 1 1 9.9 5.3zm6.9-9.4c-.4-.2-2.3-1.1-2.6-1.2-.4-.1-.6-.2-.9.2-.2.4-.9 1.2-1.1 1.4-.2.2-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.7.4-.6v-.6l-1.3-3c-.3-.8-.7-.7-.9-.7h-.8c-.3 0-.7.1-1 .4C17 17.3 16 18.4 16 20.5s1.5 4 1.7 4.2c.2.3 2.9 4.4 7 6.2 1 .4 1.7.6 2.3.8.9.3 1.8.3 2.4.2.7-.1 2.3-.9 2.6-1.8.4-.9.4-1.7.3-1.9-.1-.1-.3-.2-.7-.4z" fill="white"/>
  </svg>
);

const IMessageLogo = () => (
  <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#34C759"/>
    <path d="M24 10C16.3 10 10 15.8 10 23c0 4 1.9 7.6 5 10.1l-1.5 4.4 4.8-1.6C19.9 36.6 21.9 37 24 37c7.7 0 14-5.8 14-13S31.7 10 24 10z" fill="white"/>
  </svg>
);

const GmailLogo = () => (
  <svg width="28" height="21" viewBox="52 42 88 66" xmlns="http://www.w3.org/2000/svg">
    <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/>
    <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/>
    <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/>
    <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/>
    <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/>
  </svg>
);

const InstagramLogo = () => (
  <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
    <defs>
      <radialGradient id="ig-grad" cx="30%" cy="107%" r="130%">
        <stop offset="0%" stopColor="#FED373"/>
        <stop offset="30%" stopColor="#F15245"/>
        <stop offset="55%" stopColor="#D92E7F"/>
        <stop offset="75%" stopColor="#9B36B7"/>
        <stop offset="100%" stopColor="#515ECF"/>
      </radialGradient>
    </defs>
    <rect width="48" height="48" rx="12" fill="url(#ig-grad)"/>
    <rect x="13" y="13" width="22" height="22" rx="6" stroke="white" strokeWidth="2.2" fill="none"/>
    <circle cx="24" cy="24" r="5.5" stroke="white" strokeWidth="2.2" fill="none"/>
    <circle cx="31" cy="17" r="1.5" fill="white"/>
  </svg>
);

const SnapchatLogo = () => (
  <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
    <rect width="48" height="48" rx="24" fill="#FFFC00"/>
    <path d="M24 10c-3.9 0-7 3.4-7 7.5v1.3c-.6.2-1.4.1-2-.1-.2 0-.3 0-.4.1-.1.1-.2.3-.1.5.2.7.8 1.3 1.5 1.7-.1.3-.2.7-.3 1.1-1.1 1.8-3 3-3 3s.5.3 1.5.5c.7.1 1 .5 1.1.8.1.5-.1 1-.4 1.4-.3.3-.7.6-1.2.7-.5.1-.7.3-.7.5 0 .3.5.5 1.2.7.3.1.6.2.8.4.3.2.5.5.5.9 0 .3-.1.6-.2.8.9.4 2 .6 3 .3.7-.2 1.5-.1 2.1.2.5.3 1 .5 1.6.5s1.1-.2 1.6-.5c.6-.3 1.4-.4 2.1-.2 1 .3 2.1.1 3-.3-.1-.2-.2-.5-.2-.8 0-.4.2-.7.5-.9.2-.2.5-.3.8-.4.7-.2 1.2-.4 1.2-.7 0-.2-.2-.4-.7-.5-.5-.1-.9-.4-1.2-.7-.3-.4-.5-.9-.4-1.4.1-.3.4-.7 1.1-.8 1-.2 1.5-.5 1.5-.5s-1.9-1.2-3-3c-.1-.4-.2-.8-.3-1.1.7-.4 1.3-1 1.5-1.7.1-.2 0-.4-.1-.5-.1-.1-.2-.1-.4-.1-.6.2-1.4.3-2 .1v-1.3C31 13.4 27.9 10 24 10z" fill="#1A1A1A"/>
  </svg>
);

const SaveImageIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0C3C38" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <path d="M21 15l-5-5L5 21"/>
  </svg>
);

const CopyLinkIcon = ({ copied }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={copied ? '#2D9E6B' : '#4A4A6A'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {copied
      ? <polyline points="20 6 9 17 4 12"/>
      : <>
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
        </>
    }
  </svg>
);

export default function ShareModal({ reportId, address, report, cardRef, onClose }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [savingImg, setSavingImg] = useState(false);
  const [toast, setToast] = useState(null);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  // Always share production URL so recipients can open it
  const cats = report?.categories || {};
  const shareParams = new URLSearchParams();
  shareParams.set('score', report?.vibeScore || 0);
  shareParams.set('address', address);
  if (report?.city) shareParams.set('city', report.city);
  if (cats.crime?.rating !== undefined)    shareParams.set('safety', cats.crime.rating);
  if (cats.traffic?.rating !== undefined)  shareParams.set('quiet',  cats.traffic.rating);
  if (cats.nightlife?.rating !== undefined) shareParams.set('charm', cats.nightlife.rating);
  if (reportId) shareParams.set('id', reportId);
  const shareUrl  = `${PROD_ORIGIN}/api/share?${shareParams.toString()}`;
  const shareText = `My block scored ${report?.vibeScore || 0}/100 on Vibes 🏙️ What's yours?`;
  const enc = encodeURIComponent;

  const handleSaveImage = async () => {
    if (!cardRef?.current) {
      flash('Card not ready — scroll up to the score card first');
      return;
    }
    setSavingImg(true);
    try {
      const { toBlob } = await import('html-to-image');
      const blob = await toBlob(cardRef.current, { cacheBust: true, pixelRatio: 1 });
      if (!blob) throw new Error('render failed');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.download = `vibes-${(address || 'score').replace(/[\s,]+/g, '-').toLowerCase()}.png`;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      flash('Image saved ↓ — now attach it anywhere');
    } catch (err) {
      console.error(err);
      flash('Could not render — try scrolling to the card and using "Save PNG"');
    } finally {
      setSavingImg(false);
    }
  };

  const options = [
    {
      label: savingImg ? 'Saving…' : 'Save Image',
      logo: <SaveImageIcon />,
      bg: '#E8F5F0',
      border: '#A8DCC8',
      action: handleSaveImage,
    },
    {
      label: copiedLink ? 'Copied!' : 'Copy Link',
      logo: <CopyLinkIcon copied={copiedLink} />,
      bg: copiedLink ? '#D4F4E4' : '#FAF7F0',
      border: copiedLink ? '#7FD9A8' : '#E8E0D0',
      action: () => {
        navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      },
    },
    {
      label: 'WhatsApp',
      logo: <WhatsAppLogo />,
      bg: '#E8F8EF',
      border: '#B2E8CC',
      action: async () => {
        // Save image first so user can attach it, then open WhatsApp
        if (cardRef?.current) {
          try {
            const { toBlob } = await import('html-to-image');
            const blob = await toBlob(cardRef.current, { cacheBust: true, pixelRatio: 1 });
            if (blob) {
              // Try native share with file (works on iOS/Android)
              const file = new File([blob], 'vibes.png', { type: 'image/png' });
              if (navigator.share && navigator.canShare?.({ files: [file] })) {
                await navigator.share({ files: [file], text: shareText, url: shareUrl });
                return;
              }
              // Desktop: download the image, then open WhatsApp web
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.download = `vibes-${(address || 'score').replace(/[\s,]+/g, '-').toLowerCase()}.png`;
              a.href = url;
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 5000);
              flash('📎 Image saved — attach it in WhatsApp now');
            }
          } catch (err) {
            if (err?.name !== 'AbortError') flash('Tip: use "Save Image" first, then attach it in WhatsApp');
          }
        }
        window.open(`https://wa.me/?text=${enc(shareText + '\n' + shareUrl)}`, '_blank');
      },
    },
    {
      label: 'iMessage',
      logo: <IMessageLogo />,
      bg: '#E8F9EE',
      border: '#A8E8BC',
      action: async () => {
        if (cardRef?.current) {
          try {
            const { toBlob } = await import('html-to-image');
            const blob = await toBlob(cardRef.current, { cacheBust: true, pixelRatio: 1 });
            if (blob) {
              const file = new File([blob], 'vibes.png', { type: 'image/png' });
              if (navigator.share && navigator.canShare?.({ files: [file] })) {
                await navigator.share({ files: [file], text: shareText, url: shareUrl });
                return;
              }
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.download = `vibes-${(address || 'score').replace(/[\s,]+/g, '-').toLowerCase()}.png`;
              a.href = url; a.click();
              setTimeout(() => URL.revokeObjectURL(url), 5000);
              flash('📎 Image saved — attach it in iMessage now');
            }
          } catch {}
        }
        window.open(`sms:?&body=${enc(shareText + '\n' + shareUrl)}`, '_self');
      },
    },
    {
      label: 'Gmail',
      logo: <GmailLogo />,
      bg: '#FEF0EE',
      border: '#FBBBB3',
      href: `https://mail.google.com/mail/?view=cm&fs=1&su=${enc('Neighborhood Vibe Report: ' + address)}&body=${enc(shareText + '\n\n' + shareUrl)}`,
    },
    {
      label: 'Instagram',
      logo: <InstagramLogo />,
      bg: '#FDF0F8',
      border: '#F0B8DC',
      action: async () => {
        await handleSaveImage();
        onClose();
      },
    },
    {
      label: 'Snapchat',
      logo: <SnapchatLogo />,
      bg: '#FEFCE8',
      border: '#FDE68A',
      href: `https://www.snapchat.com/scan?attachmentUrl=${enc(shareUrl)}`,
    },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <div style={styles.title}>Share this Report</div>
            <div style={styles.sub}>{address}</div>
          </div>
          <button style={styles.close} onClick={onClose}>×</button>
        </div>

        <div style={styles.hint}>
          Tap <strong>WhatsApp</strong> or <strong>iMessage</strong> — image downloads automatically, then attach it.
        </div>

        <div style={styles.grid}>
          {options.map((opt) => {
            const inner = (
              <div style={{ ...styles.option, background: opt.bg, border: `1.5px solid ${opt.border}` }}>
                <div style={styles.logoWrap}>{opt.logo}</div>
                <span style={styles.optLabel}>{opt.label}</span>
              </div>
            );

            if (opt.href) {
              return (
                <a key={opt.label} href={opt.href} target="_blank" rel="noreferrer"
                  style={{ textDecoration: 'none' }} onClick={onClose}>
                  {inner}
                </a>
              );
            }

            return (
              <button key={opt.label}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: 'inherit' }}
                onClick={opt.action}>
                {inner}
              </button>
            );
          })}
        </div>

        {toast && <div style={styles.toast}>{toast}</div>}
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontWeight: '900', fontSize: '20px', color: '#0C3C38',
    letterSpacing: '-0.3px',
  },
  sub: { fontSize: '13px', color: '#6B7F7C', marginTop: '4px', fontWeight: '500' },
  hint: {
    fontSize: '12px',
    color: '#6B7F7C',
    marginBottom: '16px',
    padding: '8px 12px',
    background: '#F0F9F6',
    borderRadius: '8px',
    textAlign: 'center',
  },
  close: {
    background: 'rgba(12, 60, 56, 0.06)',
    border: 'none',
    fontSize: '22px',
    color: '#0C3C38',
    cursor: 'pointer',
    lineHeight: 1,
    padding: '0',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
  },
  option: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '16px 8px',
    minHeight: '80px',
    borderRadius: '16px',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
  },
  optLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#0C3C38',
    letterSpacing: '0.2px',
  },
  toast: {
    marginTop: '14px',
    textAlign: 'center',
    fontSize: '13px',
    fontWeight: '600',
    color: '#0f6e56',
    padding: '8px',
    background: '#E8F5F0',
    borderRadius: '8px',
  },
};
