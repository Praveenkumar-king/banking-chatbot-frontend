/**
 * components/StatsCard.jsx — A single metric card for the overview page
 */

import React from 'react';

const StatsCard = ({ icon, label, value, sub, accent }) => (
  <div className="ad-stat-card" style={{ borderTopColor: accent, borderTopWidth: 3 }}>
    <div className="ad-stat-card__icon">{icon}</div>
    <div className="ad-stat-card__label">{label}</div>
    <div className="ad-stat-card__value" style={{ color: accent || 'var(--ad-text)' }}>
      {value ?? '—'}
    </div>
    {sub && <div className="ad-stat-card__sub">{sub}</div>}
  </div>
);

export default StatsCard;
