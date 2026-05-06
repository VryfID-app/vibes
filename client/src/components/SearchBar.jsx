import { useState } from 'react';

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    onSearch(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form} className="search-form">
      <div style={{ ...styles.inputWrap, ...(focused ? styles.inputWrapFocused : {}) }}>
        <span style={styles.icon}>
          {loading ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2">
              <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="32">
                <animate attributeName="stroke-dashoffset" dur="0.8s" repeatCount="indefinite" from="32" to="0" />
              </circle>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          )}
        </span>
        <input
          type="text"
          style={styles.input}
          placeholder="Paste a Zillow URL or type any address..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={loading}
          autoFocus
        />
        {value && !loading && (
          <button
            type="button"
            style={styles.clearBtn}
            onClick={() => setValue('')}
            aria-label="Clear"
          >
            ×
          </button>
        )}
      </div>
      <button type="submit" style={loading ? { ...styles.btn, ...styles.btnDisabled } : styles.btn} disabled={loading} className="search-btn">
        {loading ? 'Analyzing…' : <>Get Vibes <span style={styles.btnSparkle}>✨</span></>}
      </button>
    </form>
  );
}

const styles = {
  form: {
    display: 'flex',
    gap: '12px',
    width: '100%',
  },
  inputWrap: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    border: '1.5px solid rgba(13, 148, 136, 0.2)',
    borderRadius: '16px',
    padding: '0 18px',
    gap: '12px',
    background: '#FFFFFF',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxShadow: '0 2px 12px rgba(12, 60, 56, 0.06)',
    minHeight: '52px',
  },
  inputWrapFocused: {
    borderColor: '#0D9488',
    boxShadow: '0 0 0 4px rgba(13, 148, 136, 0.12), 0 4px 20px rgba(12, 60, 56, 0.08)',
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '16px',
    color: '#0C3C38',
    background: 'transparent',
    padding: '18px 0',
    fontFamily: 'inherit',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '20px',
    color: '#6B7F7C',
    padding: '0 2px',
    lineHeight: 1,
    flexShrink: 0,
  },
  btn: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    background: 'linear-gradient(135deg, #FF6B5B 0%, #FBBF24 100%)',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '16px',
    padding: '0 28px',
    minHeight: '52px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontFamily: 'inherit',
    letterSpacing: '0.2px',
    transition: 'transform 0.15s, box-shadow 0.2s',
    boxShadow: '0 6px 20px rgba(255, 107, 91, 0.35), 0 2px 4px rgba(251, 191, 36, 0.2)',
  },
  btnSparkle: {
    fontSize: '14px',
    filter: 'brightness(1.1)',
  },
  btnDisabled: {
    background: 'linear-gradient(135deg, #6B7F7C 0%, #8FA29F 100%)',
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
};
