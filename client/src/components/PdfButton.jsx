import { useState } from 'react';
import { Download } from 'lucide-react';
import { exportReportPdf } from '../utils/exportPdf';

export default function PdfButton({ address }) {
  const [loading, setLoading] = useState(false);
  const [hover, setHover] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      await exportReportPdf('vibes-report-export', address);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      style={{ ...styles.btn, ...(hover && !loading ? styles.btnHover : {}) }}
      onClick={handleExport}
      disabled={loading}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Download size={14} strokeWidth={2.4} />
      {loading ? 'Generating PDF…' : 'Download PDF'}
    </button>
  );
}

const styles = {
  btn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'linear-gradient(135deg, #FF6B5B 0%, #FBBF24 100%)',
    color: '#FFFFFF',
    border: 'none',
    padding: '12px 22px',
    borderRadius: '12px',
    fontWeight: '700',
    fontSize: '13px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    letterSpacing: '0.2px',
    boxShadow: '0 4px 14px rgba(255, 107, 91, 0.35), 0 2px 4px rgba(251, 191, 36, 0.2)',
    transition: 'transform 0.15s, box-shadow 0.2s',
  },
  btnHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 20px rgba(255, 107, 91, 0.45), 0 4px 8px rgba(251, 191, 36, 0.25)',
  },
};
