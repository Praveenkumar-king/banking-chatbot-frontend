/**
 * src/App.jsx — Root widget component
 * Controls the floating button and chat window open/close state.
 */

import React, { useState, useEffect } from 'react';
import ChatWindow from './components/ChatWindow';

const App = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewMsg, setHasNewMsg] = useState(false);

  // Show a notification dot after 3 seconds to nudge the user
  useEffect(() => {
    const timer = setTimeout(() => setHasNewMsg(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleToggle = () => {
    setIsOpen(prev => !prev);
    setHasNewMsg(false);
  };

  return (
    <>
      {/* ── Chat Window ───────────────────────────────────────── */}
      <ChatWindow isOpen={isOpen} onClose={() => setIsOpen(false)} />

      {/* ── Floating Toggle Button ────────────────────────────── */}
      <button
        id="bc-toggle-btn"
        className={`bc-fab ${isOpen ? 'bc-fab--open' : ''}`}
        onClick={handleToggle}
        aria-label={isOpen ? 'Close chat' : 'Open banking chat'}
        title={isOpen ? 'Close chat' : 'Chat with us'}
      >
        {/* Pulse ring (shows when closed) */}
        {!isOpen && <span className="bc-fab__pulse" />}

        {/* Notification dot */}
        {hasNewMsg && !isOpen && <span className="bc-fab__badge" />}

        {/* Icon — bank building when closed, X when open */}
        <span className="bc-fab__icon">
          {isOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7h20L12 2zm0 2.18L18.54 7H5.46L12 4.18zM3 8v12h18V8H3zm2 2h14v8H5v-8zm2 2v4h2v-4H7zm4 0v4h2v-4h-2zm4 0v4h2v-4h-2zM2 21h20v2H2v-2z" />
            </svg>
          )}
        </span>

        {/* Label */}
        {!isOpen && <span className="bc-fab__label">Chat with us</span>}
      </button>
    </>
  );
};

export default App;
