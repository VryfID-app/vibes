import React, { useRef, useState, useEffect } from 'react';
import { VibesShareCardD } from './VibesShareCardD';
import { ShareActions } from './ShareActions';

const NATIVE_W = 1080; // matches VibesShareCardD

export function VibesShareSection({ cardRef: externalRef, ...props }) {
  // The capture ref always points to a hidden full-resolution (1080px) card.
  // html-to-image captures at native size — no CSS transform scaling needed.
  const hiddenRef = useRef(null);
  const captureRef = externalRef || hiddenRef;

  const [width, setWidth] = useState(280);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    const base = window.location.hostname.includes('localhost')
      ? 'https://vryfidvibes.com'
      : window.location.origin;
    setShareUrl(base + window.location.pathname + window.location.search);
  }, []);

  useEffect(() => {
    const update = () => {
      const available = Math.min(window.innerWidth - 32, 340);
      setWidth(Math.max(220, available));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, padding: '16px 16px 28px' }}>
      {/*
        Hidden full-resolution card (1080×1920, scale=1, no transform).
        Positioned way off-screen so it's in the DOM and renderable
        but never visible. This is what html-to-image captures.
      */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: '-1200px',
          width: `${NATIVE_W}px`,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <VibesShareCardD
          ref={captureRef}
          displayWidth={NATIVE_W}
          shareUrl={shareUrl}
          {...props}
        />
      </div>

      {/* Visible scaled-down card for display only (no ref) */}
      <VibesShareCardD displayWidth={width} shareUrl={shareUrl} {...props} />

      <ShareActions cardRef={captureRef} score={props.score} address={props.address} />
    </div>
  );
}
