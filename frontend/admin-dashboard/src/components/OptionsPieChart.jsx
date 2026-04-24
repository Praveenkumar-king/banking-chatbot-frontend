/**
 * components/OptionsPieChart.jsx
 * Recharts PieChart showing distribution of selected options.
 */

import React from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const COLORS = {
  balance:       '#3B82F6',
  loan:          '#8B5CF6',
  'credit-card': '#EC4899',
  transactions:  '#10B981',
  support:       '#F59E0B',
};

const LABELS = {
  balance:       'Account Balance',
  loan:          'Loan Details',
  'credit-card': 'Credit Card',
  transactions:  'Transactions',
  support:       'Support',
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div style={{
      background: '#0F1E35', border: '1px solid rgba(148,163,184,0.15)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13,
    }}>
      <div style={{ color: d.payload.fill, fontWeight: 600 }}>{d.name}</div>
      <div style={{ color: '#F1F5F9', marginTop: 2 }}>{d.value} interactions</div>
    </div>
  );
};

const OptionsPieChart = ({ data = [] }) => {
  const chartData = data.map(d => ({
    name:  LABELS[d._id] || d._id,
    value: d.count,
    fill:  COLORS[d._id] || '#64748B',
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={65}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
          labelLine={false}
        >
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span style={{ color: '#94A3B8', fontSize: 12 }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default OptionsPieChart;
