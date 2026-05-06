import { useState } from 'react';
import ShareModal from './ShareModal';

export default function ShareButton({ reportId, address, report, cardRef }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);

  return (
    <>
      <button
        style={{ ...styles.btn, ...(hover ? styles.btnHover : {}) }}
        onClick={() => setOpen(true)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <polyline points="16 6 12 2 8 6" />
          <line x1="12" y1="2" x2="12" y2="15" />
        </svg>
        Share Report
      </button>

      {open && (
        <ShareModal
          reportId={reportId}
          address={address}
          report={report}
          cardRef={cardRef}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

const styles = {
  btn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 22px',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
    letterSpacing: '0.2px',
    boxShadow: '0 4px 14px rgba(13, 148, 136, 0.35)',
    transition: 'transform 0.15s, box-shadow 0.2s',
  },
  btnHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 20px rgba(13, 148, 136, 0.45)',
  },
};
