/**
 * components/InteractionsTable.jsx
 * Displays paginated chat log entries in a styled table.
 */

import React from 'react';

const OPTION_LABELS = {
  balance:       '💰 Account Balance',
  loan:          '🏠 Loan Details',
  'credit-card': '💳 Credit Card',
  transactions:  '📊 Transactions',
  support:       '🎧 Support',
};

const formatDate = (ts) => {
  try {
    return new Date(ts).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch { return ts; }
};

const truncate = (str, n = 18) =>
  str && str.length > n ? `${str.substring(0, n)}…` : str;

const InteractionsTable = ({ logs, loading }) => {
  if (loading) {
    return (
      <div className="ad-loading">
        <div className="ad-spinner" />
        Loading interactions…
      </div>
    );
  }

  if (!logs?.length) {
    return (
      <div className="ad-loading">No interactions found.</div>
    );
  }

  return (
    <div className="ad-table-wrap">
      <table className="ad-table" aria-label="User interactions table">
        <thead>
          <tr>
            <th>#</th>
            <th>User ID</th>
            <th>Option Selected</th>
            <th>Message</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => (
            <tr key={log._id || i}>
              <td style={{ color: 'var(--ad-text-3)', fontVariantNumeric: 'tabular-nums' }}>
                {i + 1}
              </td>
              <td>
                <code style={{ fontSize: 11, color: 'var(--ad-text-2)', background: 'var(--ad-surface2)', padding: '2px 6px', borderRadius: 4 }}>
                  {truncate(log.userId, 20)}
                </code>
              </td>
              <td>
                <span className={`ad-badge ad-badge--${log.selectedOption}`}>
                  {OPTION_LABELS[log.selectedOption] || log.selectedOption}
                </span>
              </td>
              <td style={{ color: 'var(--ad-text)' }}>{log.message}</td>
              <td style={{ whiteSpace: 'nowrap', color: 'var(--ad-text-3)', fontSize: 12 }}>
                {formatDate(log.timestamp)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InteractionsTable;
