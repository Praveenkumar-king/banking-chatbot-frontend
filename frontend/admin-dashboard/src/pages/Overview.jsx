/**
 * pages/Overview.jsx
 * Main overview page: stats cards + pie chart + recent interactions table.
 * Auto-refreshes every 30 seconds.
 */

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import StatsCard from '../components/StatsCard';
import OptionsPieChart from '../components/OptionsPieChart';
import InteractionsTable from '../components/InteractionsTable';

const API = '/api';

const Overview = () => {
  const [stats,   setStats]   = useState(null);
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, logsRes] = await Promise.all([
        axios.get(`${API}/logs/stats`),
        axios.get(`${API}/logs?limit=10`),
      ]);
      setStats(statsRes.data.data);
      setLogs(logsRes.data.data || []);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Failed to load overview data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Auto-refresh every 30s
    return () => clearInterval(interval);
  }, [fetchData]);

  const topOption = stats?.optionCounts?.[0];

  return (
    <div>
      <div className="ad-page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1>Overview</h1>
            <p>Real-time banking chatbot interaction summary</p>
          </div>
          <button className="ad-refresh-btn" onClick={fetchData} aria-label="Refresh data">
            🔄 Refresh
            {lastRefresh && (
              <span style={{ color: 'var(--ad-text-3)', marginLeft: 4 }}>
                · {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── Stats Cards ──────────────────────────────────── */}
      {loading ? (
        <div className="ad-loading"><div className="ad-spinner" />Loading stats…</div>
      ) : (
        <div className="ad-stats-grid">
          <StatsCard
            icon="💬"
            label="Total Interactions"
            value={stats?.totalInteractions?.toLocaleString() ?? 0}
            sub="All time"
            accent="#3B82F6"
          />
          <StatsCard
            icon="👥"
            label="Total Users"
            value={stats?.totalUsers?.toLocaleString() ?? 0}
            sub="Unique sessions"
            accent="#8B5CF6"
          />
          <StatsCard
            icon="⚡"
            label="Active Last 24h"
            value={stats?.activeUsersLast24h?.toLocaleString() ?? 0}
            sub="Unique users"
            accent="#10B981"
          />
          <StatsCard
            icon="🏆"
            label="Top Option"
            value={topOption ? topOption._id.replace('-', ' ') : '—'}
            sub={topOption ? `${topOption.count} requests` : 'No data yet'}
            accent="#F59E0B"
          />
        </div>
      )}

      {/* ── Charts Row ───────────────────────────────────── */}
      <div className="ad-charts-grid">
        <div className="ad-card">
          <div className="ad-card__title">📊 Option Distribution</div>
          {stats?.optionCounts?.length ? (
            <OptionsPieChart data={stats.optionCounts} />
          ) : (
            <div className="ad-loading" style={{ padding: '40px 0' }}>No data yet</div>
          )}
        </div>

        <div className="ad-card">
          <div className="ad-card__title">📋 Option Breakdown</div>
          <table className="ad-table" style={{ border: 'none' }}>
            <thead>
              <tr>
                <th>Option</th>
                <th>Count</th>
                <th style={{ width: 120 }}>Share</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.optionCounts || []).map((item) => {
                const pct = stats.totalInteractions
                  ? ((item.count / stats.totalInteractions) * 100).toFixed(1)
                  : 0;
                return (
                  <tr key={item._id}>
                    <td>
                      <span className={`ad-badge ad-badge--${item._id}`}>
                        {item._id}
                      </span>
                    </td>
                    <td style={{ color: 'var(--ad-text)', fontWeight: 600 }}>{item.count}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          height: 6, flex: 1, background: 'var(--ad-surface2)',
                          borderRadius: 3, overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%', width: `${pct}%`,
                            background: 'var(--ad-primary-l)', borderRadius: 3,
                            transition: 'width 0.5s ease',
                          }} />
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--ad-text-3)', width: 36 }}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Recent Interactions ──────────────────────────── */}
      <div className="ad-card" style={{ padding: 0 }}>
        <div className="ad-card__title" style={{ padding: '16px 20px', borderBottom: '1px solid var(--ad-border)', marginBottom: 0 }}>
          🕒 Recent Interactions
        </div>
        <InteractionsTable logs={logs} loading={false} />
      </div>
    </div>
  );
};

export default Overview;
