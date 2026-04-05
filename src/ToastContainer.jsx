import React from 'react';

const TOAST_ICONS = {
  success: (
    <svg width="14" height="14" fill="none" stroke="#4aad7e" strokeWidth="2.2" viewBox="0 0 24 24">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  warn: (
    <svg width="14" height="14" fill="none" stroke="#c89a3a" strokeWidth="2.2" viewBox="0 0 24 24">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  info: (
    <svg width="14" height="14" fill="none" stroke="#5b8fd4" strokeWidth="2.2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  ),
};

export default function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          {TOAST_ICONS[t.type] || null}
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
