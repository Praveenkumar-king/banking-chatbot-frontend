/**
 * pages/ChatHistory.jsx
 * Full paginated chat history table with filtering.
 */

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import InteractionsTable from '../components/InteractionsTable';

const API = '/api';

const ChatHistory = () => {
  const [logs,       setLogs]       = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading,    setLoading]    = useState(true);
  const [filter,     setFilter]     = useState('all');

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/logs`, { params: { page, limit: 15 } });
      setLogs(res.data.data || []);
      setPagination(res.data.pagination || {});
    } catch (err) {
      console.error('Failed to fetch logs', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLogs(1); }, [fetchLogs]);

  const filteredLogs = filter === 'all'
    ? logs
    : logs.filter(l => l.selectedOption === filter);

  const OPTIONS = ['all', 'balance', 'loan', 'credit-card', 'transactions', 'support'];
  const OPTION_EMOJI = { all: '🔍', balance: '💰', loan: '🏠', 'credit-card': '💳', transactions: '📊', support: '🎧' };

  return (
    <div>
      <div className="ad-page-header">
        <h1>Chat History</h1>
        <p>Complete log of all user interactions with the banking chatbot</p>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {OPTIONS.map(opt => (
          <button
            key={opt}
            className="ad-btn"
            style={filter === opt ? {
              background: 'var(--ad-primary)', color: 'white', borderColor: 'var(--ad-primary)'
            } : {}}
            onClick={() => setFilter(opt)}
            aria-pressed={filter === opt}
          >
            {OPTION_EMOJI[opt]} {opt === 'all' ? 'All Options' : opt.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="ad-card" style={{ padding: 0 }}>
        <InteractionsTable logs={filteredLogs} loading={loading} />

        {/* Pagination */}
        <div className="ad-pagination">
          <span className="ad-pagination__info">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="ad-pagination__btns">
            <button
              className="ad-btn"
              disabled={pagination.page <= 1 || loading}
              onClick={() => fetchLogs(pagination.page - 1)}
            >
              ← Prev
            </button>
            <button
              className="ad-btn"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => fetchLogs(pagination.page + 1)}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatHistory;
