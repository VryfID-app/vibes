import React, { useState } from 'react';

export function ShareActions({ cardRef, score, address }) {
  const [busy, setBusy] = useState(null);
  const [toast, setToast] = useState(null);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const renderBlob = async () => {
    const { toBlob } = await import('html-to-image');
    // pixelRatio 1 is correct — the card's native DOM size is already 1080×1920
    return toBlob(cardRef.current, { cacheBust: true, pixelRatio: 1 });
  };

  const downloadPng = async (blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = `vibes-${(address || 'score').replace(/[\s,]+/g, '-').toLowerCase()}.png`;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const handleShare = async () => {
    if (!cardRef.current) return;
    setBusy('share');
    try {
      const blob = await renderBlob();
      if (!blob) throw new Error('render failed');

      const file = new File([blob], 'vibes.png', { type: 'image/png' });
      const shareText = `My block scored ${score}/100 on Vibes 🔥 What's yours?`;
      const shareUrl = window.location.href;

      // Mobile: native share sheet with image file
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Vibes — ${address}`,
          text: shareText,
          url: shareUrl,
        });
        flash('Shared ✓');
        return;
      }

      // Desktop / unsupported: download the image instead
      await downloadPng(blob);
      flash('Image saved — post it anywhere ↓');
    } catch (err) {
      if (err?.name === 'AbortError') { setBusy(null); return; } // user cancelled
      console.error(err);
      flash('Could not render — try "Save image"');
    } finally {
      setBusy(null);
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setBusy('download');
    try {
      const blob = await renderBlob();
      if (!blob) throw new Error('render failed');
      await downloadPng(blob);
      flash('Saved ↓');
    } catch (err) {
      console.error(err);
      flash('Download failed — screenshot it instead');
    } finally {
      setBusy(null);
    }
  };

  const handleCopyLink = async () => {
    setBusy('copy');
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash('Link copied ✓');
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
          {busy === 'share' ? 'Rendering…' : '↑ Share image'}
        </button>
        <button onClick={handleDownload} disabled={!!busy} style={secondaryBtn}>
          {busy === 'download' ? 'Rendering…' : '↓ Save PNG'}
        </button>
        <button onClick={handleCopyLink} disabled={!!busy} style={secondaryBtn}>
          {busy === 'copy' ? '…' : 'Copy link'}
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
  whiteSpace: 'nowrap',
};
