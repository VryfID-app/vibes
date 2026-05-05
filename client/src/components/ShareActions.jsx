// src/components/ShareActions.jsx
//
// Sits below the share card. Three buttons:
//   • Share        — uses native Web Share API (great on mobile, opens share sheet)
//   • Download     — saves card as PNG to the user's device
//   • Copy link    — copies the page URL to clipboard
//
// Usage:
//   const cardRef = useRef(null);
//   <VibesShareCardD ref={cardRef} score={82} address="104 2nd Ave" />
//   <ShareActions cardRef={cardRef} score={82} address="104 2nd Ave" />

import React, { useState } from 'react';

export function ShareActions({ cardRef, score, address }) {
  const [busy, setBusy] = useState(null); // 'share' | 'download' | 'copy' | null
  const [toast, setToast] = useState(null);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // Lazy-import html-to-image so it doesn't bloat the initial page bundle
  const renderToBlob = async () => {
    const { toBlob } = await import('html-to-image');
    return toBlob(cardRef.current, { cacheBust: true, pixelRatio: 1 });
  };

  const renderToDataUrl = async () => {
    const { toPng } = await import('html-to-image');
    return toPng(cardRef.current, { cacheBust: true, pixelRatio: 1 });
  };

  const handleShare = async () => {
    if (!cardRef.current) return;
    setBusy('share');
    try {
      const shareUrl = window.location.href;
      const shareText = `My block scored ${score}/100 on Vibes. What's yours?`;

      // Try Web Share API with file (best mobile experience)
      if (navigator.share) {
        try {
          const blob = await renderToBlob();
          if (blob) {
            const file = new File([blob], 'vibes.png', { type: 'image/png' });
            if (navigator.canShare?.({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: `Vibes — ${address}`,
                text: shareText,
                url: shareUrl,
              });
              setBusy(null);
              return;
            }
          }
          // Fallback: share text + URL only
          await navigator.share({
            title: `Vibes — ${address}`,
            text: shareText,
            url: shareUrl,
          });
        } catch (err) {
          // User cancelled or share failed silently
        }
      } else {
        // Desktop fallback: copy link
        await navigator.clipboard.writeText(shareUrl);
        flash('Link copied to clipboard');
      }
    } catch (err) {
      console.error(err);
      flash('Share failed — try the download button');
    } finally {
      setBusy(null);
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setBusy('download');
    try {
      const dataUrl = await renderToDataUrl();
      const link = document.createElement('a');
      link.download = `vibes-${address.replace(/\s+/g, '-').toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
      flash('Saved ↓');
    } catch (err) {
      console.error(err);
      flash('Download failed — try a screenshot');
    } finally {
      setBusy(null);
    }
  };

  const handleCopyLink = async () => {
    setBusy('copy');
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash('Link copied');
    } catch {
      flash('Copy failed');
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div style={containerStyle}>
        <button onClick={handleShare} disabled={!!busy} style={primaryBtn}>
          {busy === 'share' ? 'Preparing…' : 'Share ↗'}
        </button>
        <button onClick={handleDownload} disabled={!!busy} style={secondaryBtn}>
          {busy === 'download' ? 'Rendering…' : 'Save image'}
        </button>
        <button onClick={handleCopyLink} disabled={!!busy} style={secondaryBtn}>
          Copy link
        </button>
      </div>
      {toast && <div style={toastStyle}>{toast}</div>}
    </>
  );
}

const containerStyle = {
  display: 'flex',
  gap: 10,
  flexWrap: 'wrap',
  justifyContent: 'center',
  marginTop: 20,
};

const baseBtn = {
  border: 'none',
  borderRadius: 999,
  padding: '12px 24px',
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
  transition: 'opacity 0.15s ease',
};

const primaryBtn = {
  ...baseBtn,
  background: '#0f6e56',
  color: '#fff',
};

const secondaryBtn = {
  ...baseBtn,
  background: '#f3f0e8',
  color: '#1a1d24',
};

const toastStyle = {
  position: 'fixed',
  bottom: 24,
  left: '50%',
  transform: 'translateX(-50%)',
  background: '#0f6e56',
  color: '#fff',
  padding: '12px 20px',
  borderRadius: 999,
  fontSize: 14,
  fontWeight: 500,
  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
  zIndex: 1000,
};
