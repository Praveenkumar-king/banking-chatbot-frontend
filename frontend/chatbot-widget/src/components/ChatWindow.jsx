/**
 * components/ChatWindow.jsx
 * Main chat panel — includes messages, typing indicator, and the input bar.
 */

import React, { useRef, useEffect } from 'react';
import useChat from '../hooks/useChat';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import InputBar from './InputBar';

const ChatWindow = ({ isOpen, onClose }) => {
  const {
    messages,
    isTyping,
    chatState,
    inputPlaceholder,
    handleOptionSelect,
    handleSendMessage,
    resetChat,
  } = useChat();

  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="bc-window" role="dialog" aria-label="Banking Chat Assistant">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="bc-header">
        <div className="bc-header__avatar">🏦</div>
        <div className="bc-header__info">
          <div className="bc-header__name">SecureFinance Bank</div>
          <div className="bc-header__status">
            <span className="bc-header__status-dot" />
            <span>
              {chatState === 'awaiting_input'  ? 'Waiting for your input…' :
               chatState === 'processing'      ? 'Processing your request…' :
               'Online · Instant replies'}
            </span>
          </div>
        </div>
        <button
          className="bc-header__close"
          onClick={onClose}
          aria-label="Close chat"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* ── Security Badge ──────────────────────────────────── */}
      <div className="bc-security-badge">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
        </svg>
        256-bit SSL Encrypted · Your data is safe
      </div>

      {/* ── Messages ───────────────────────────────────────── */}
      <div className="bc-messages" role="log" aria-live="polite">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            onOptionSelect={handleOptionSelect}
            onReturnToMenu={resetChat}
          />
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Input Bar ──────────────────────────────────────── */}
      <InputBar
        onSend={handleSendMessage}
        placeholder={inputPlaceholder}
        chatState={chatState}
        disabled={chatState === 'processing'}
      />

      {/* ── Footer ─────────────────────────────────────────── */}
      <div className="bc-footer">
        <p className="bc-footer__text">
          Powered by <strong>SecureFinance AI</strong> · <a href="#" tabIndex={-1}>Privacy Policy</a>
        </p>
      </div>
    </div>
  );
};

export default ChatWindow;
