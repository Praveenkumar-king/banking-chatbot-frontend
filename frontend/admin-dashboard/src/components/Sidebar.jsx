/**
 * components/Sidebar.jsx — Admin sidebar with navigation links
 */

import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/overview',  label: 'Overview',      icon: '📊' },
  { to: '/history',   label: 'Chat History',  icon: '💬' },
  { to: '/analytics', label: 'Analytics',     icon: '📈' },
];

const toolItems = [
  { to: '/chatbot', label: 'Live Chatbot', icon: '🤖' },
];

const Sidebar = () => (
  <aside className="ad-sidebar">
    <div className="ad-sidebar__brand">
      <div className="ad-sidebar__logo">
        <span>🏦</span>
        SecureFinance
      </div>
      <div className="ad-sidebar__subtitle">Admin Dashboard</div>
    </div>

    <nav className="ad-sidebar__nav" aria-label="Admin navigation">
      <div className="ad-nav-label">Main Menu</div>
      {navItems.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `ad-nav-link${isActive ? ' active' : ''}`}
          aria-label={item.label}
        >
          <span className="ad-nav-icon">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}

      <div className="ad-nav-label" style={{ marginTop: 16 }}>Tools</div>
      {toolItems.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `ad-nav-link${isActive ? ' active' : ''}`}
          aria-label={item.label}
          style={({ isActive }) => isActive ? { borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.1)', color: '#34D399' } : {}}
        >
          <span className="ad-nav-icon">{item.icon}</span>
          {item.label}
          <span style={{ marginLeft: 'auto', fontSize: 9, background: 'rgba(16,185,129,0.15)', color: '#34D399', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '1px 6px', fontWeight: 700, letterSpacing: '0.05em' }}>LIVE</span>
        </NavLink>
      ))}
    </nav>

    <div className="ad-sidebar__footer">
      <div style={{ fontWeight: 600, marginBottom: 2 }}>SecureFinance Bank</div>
      <div>Chatbot v1.0.0</div>
    </div>
  </aside>
);

export default Sidebar;
