// src/components/VibesShareSection.jsx
//
// Convenience wrapper: renders the card + the share buttons together.
// This is what you'll most likely import into your existing Vibes score page.
//
// Replace whatever you currently render when a Vibe score loads with:
//
//   <VibesShareSection
//     score={82}
//     address="104 2nd Ave"
//     city="Passaic, NJ"
//     percentile={82}
//     safety={87}
//     quiet={79}
//     charm={83}
//   />

import React, { useRef, useState, useEffect } from 'react';
import { VibesShareCardD } from './VibesShareCardD';
import { ShareActions } from './ShareActions';

export function VibesShareSection(props) {
  const cardRef = useRef(null);
  const [width, setWidth] = useState(280);

  // Responsive: shrink on small screens, cap at 420 on desktop
  useEffect(() => {
    const update = () => {
      const available = Math.min(window.innerWidth - 32, 280);
      setWidth(Math.max(220, available));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0,
        padding: '24px 16px 32px',
      }}
    >
      <VibesShareCardD ref={cardRef} displayWidth={width} {...props} />
      <ShareActions
        cardRef={cardRef}
        score={props.score}
        address={props.address}
      />
    </div>
  );
}
