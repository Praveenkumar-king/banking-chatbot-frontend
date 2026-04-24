/**
 * pages/Analytics.jsx
 * Analytics page: bar chart of daily activity + line chart of user sessions.
 */

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from 'recharts';

const API = '/api';

const chartTooltipStyle = {
  background: '#0F1E35',
  border: '1px solid rgba(148,163,184,0.15)',
  borderRadius: 10,
  fontSize: 13,
  color: '#F1F5F9',
};

const axisStyle = { fill: '#64748B', fontSize: 12 };

const Analytics = () => {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/logs/stats`);
      setStats(res.data.data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  if (loading) {
    return (
      <div>
        <div className="ad-page-header"><h1>Analytics</h1></div>
        <div className="ad-loading"><div className="ad-spinner" />Loading analytics…</div>
      </div>
    );
  }

  const dailyData = (stats?.dailyActivity || []).map(d => ({
    date:  d._id.slice(5),  // Show MM-DD
    count: d.count,
  }));

  const optionData = (stats?.optionCounts || []).map(d => ({
    option: d._id.replace('-', ' '),
    count:  d.count,
  }));

  return (
    <div>
      <div className="ad-page-header">
        <h1>Analytics</h1>
        <p>14-day activity trends and option usage breakdown</p>
      </div>

      <div className="ad-charts-grid" style={{ gridTemplateColumns: '1fr', gap: 20 }}>

        {/* Daily Activity Bar Chart */}
        <div className="ad-card">
          <div className="ad-card__title">📅 Daily Interactions — Last 14 Days</div>
          {dailyData.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={dailyData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                <YAxis tick={axisStyle} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  cursor={{ fill: 'rgba(37,99,235,0.06)' }}
                  formatter={(v) => [v, 'Interactions']}
                />
                <Bar
                  dataKey="count"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  label={{ position: 'top', fill: '#64748B', fontSize: 11 }}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="ad-loading" style={{ padding: '50px 0' }}>
              No activity in the last 14 days. Start chatting to see data here!
            </div>
          )}
        </div>

        {/* Option Usage Bar Chart */}
        <div className="ad-card">
          <div className="ad-card__title">🎯 Option Usage Breakdown</div>
          {optionData.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={optionData} layout="vertical" barSize={22}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" horizontal={false} />
                <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="option"
                  tick={axisStyle}
                  axisLine={false}
                  tickLine={false}
                  width={100}
                />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  cursor={{ fill: 'rgba(37,99,235,0.06)' }}
                  formatter={(v) => [v, 'Requests']}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="ad-loading" style={{ padding: '50px 0' }}>No data yet.</div>
          )}
        </div>

        {/* Summary stat row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { label: 'Total Interactions', value: stats?.totalInteractions ?? 0, icon: '💬', color: '#3B82F6' },
            { label: 'Unique Users',        value: stats?.totalUsers ?? 0,        icon: '👥', color: '#8B5CF6' },
            { label: 'Active (24h)',         value: stats?.activeUsersLast24h ?? 0, icon: '⚡', color: '#10B981' },
          ].map(item => (
            <div key={item.label} className="ad-card" style={{ textAlign: 'center', borderTop: `3px solid ${item.color}` }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: item.color }}>{item.value}</div>
              <div style={{ fontSize: 12, color: 'var(--ad-text-3)', marginTop: 4 }}>{item.label}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Analytics;
