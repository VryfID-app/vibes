import React, { useRef, useState, useEffect } from 'react';
import { VibesShareCardD } from './VibesShareCardD';
import { ShareActions } from './ShareActions';

const NATIVE_W = 1080; // matches VibesShareCardD

export function VibesShareSection({ cardRef: externalRef, ...props }) {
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
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, padding: '16px 16px 28px', width: '100%' }}>
      {/*
        Hidden full-resolution card (1080×1920, scale=1, no CSS transform).
        position:fixed + 0×0 + overflow:hidden keeps it out of document flow
        so iOS Safari never triggers horizontal scroll, but the element
        is still fully in the DOM so html-to-image can capture it.
      */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: -9999,
        }}
      >
        <VibesShareCardD
          ref={captureRef}
          displayWidth={NATIVE_W}
          shareUrl={shareUrl}
          {...props}
        />
      </div>

      {/* Visible scaled-down card for display */}
      <VibesShareCardD displayWidth={width} shareUrl={shareUrl} {...props} />

      <ShareActions cardRef={captureRef} score={props.score} address={props.address} />
    </div>
  );
}
