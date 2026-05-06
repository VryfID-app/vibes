import React, { useRef, useState, useEffect } from 'react';
import { VibesShareCardD } from './VibesShareCardD';
import { ShareActions } from './ShareActions';

export function VibesShareSection({ cardRef: externalRef, ...props }) {
  const internalRef = useRef(null);
  const cardRef = externalRef || internalRef;

  const [width, setWidth] = useState(280);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    // Always use production URL so shared links work for recipients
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
      <VibesShareCardD ref={cardRef} displayWidth={width} shareUrl={shareUrl} {...props} />
      <ShareActions cardRef={cardRef} score={props.score} address={props.address} />
    </div>
  );
}
