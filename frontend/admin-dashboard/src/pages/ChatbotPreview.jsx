/**
 * pages/ChatbotPreview.jsx
 * Admin dashboard page — embeds the banking chatbot in a split-pane layout
 * alongside a live session analytics panel. Now includes text input collection.
 */

import React, { useRef, useEffect, useState } from 'react';
import useAdminChat, { BANKING_OPTIONS } from '../hooks/useAdminChat';

// ── Markdown bold parser ────────────────────────────────────────────────────
const parseMarkdown = (text) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') && p.endsWith('**')
      ? <strong key={i} style={{ color: '#60A5FA' }}>{p.slice(2, -2)}</strong>
      : p
  );

const formatTime = (d) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// ── Typing dots ─────────────────────────────────────────────────────────────
const TypingDots = () => (
  <div className="cp-msg cp-msg--bot">
    <div className="cp-avatar">🤖</div>
    <div className="cp-bubble cp-bubble--bot">
      <div className="cp-typing"><span /><span /><span /></div>
    </div>
  </div>
);

// ── Option buttons (rendered in the greeting message) ───────────────────────
let _onSelectGlobal = null;
const OptionBtns = () => (
  <div className="cp-options">
    {BANKING_OPTIONS.map(opt => (
      <button
        key={opt.id}
        className="cp-opt-btn"
        onClick={() => _onSelectGlobal?.(opt)}
        style={{ '--opt-color': opt.color }}
      >
        <span className="cp-opt-icon" style={{ background: `${opt.color}18` }}>{opt.icon}</span>
        <span className="cp-opt-label">
          {opt.label}
          <small>{{ balance: 'View all balances', loan: 'Home, car & personal', 'credit-card': 'Cards, limits & rewards', transactions: 'Last 10 transactions', support: 'FAQs & contact' }[opt.id]}</small>
        </span>
        <span className="cp-opt-arrow">›</span>
      </button>
    ))}
  </div>
);

// ── Message bubble ──────────────────────────────────────────────────────────
const MsgBubble = ({ msg, onReturn }) => (
  <div className={`cp-msg cp-msg--${msg.type} ${msg.isError ? 'cp-msg--error' : ''} ${msg.isInputPrompt ? 'cp-msg--prompt' : ''}`}>
    {msg.type === 'bot' && <div className="cp-avatar">🤖</div>}
    <div className="cp-msg-inner">
      <div className={`cp-bubble cp-bubble--${msg.type}`}>
        <span style={{ whiteSpace: 'pre-wrap' }}>{parseMarkdown(msg.content)}</span>
        {msg.showOptions && <OptionBtns />}
        {msg.showReturnButton && (
          <button className="cp-return-btn" onClick={onReturn}>← Back to main menu</button>
        )}
      </div>
      <div className="cp-time">{formatTime(msg.timestamp)}</div>
    </div>
  </div>
);

// ── Inline InputBar ─────────────────────────────────────────────────────────
const ChatInputBar = ({ onSend, placeholder, chatState }) => {
  const [value, setValue] = useState('');
  const inputRef = useRef(null);
  const isAwaiting   = chatState === 'awaiting_input';
  const isProcessing = chatState === 'processing';

  useEffect(() => {
    if (isAwaiting) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isAwaiting]);

  const submit = () => {
    if (!value.trim() || isProcessing) return;
    onSend(value);
    setValue('');
  };

  return (
    <div className={`cp-input-bar ${isAwaiting ? 'cp-input-bar--active' : ''} ${isProcessing ? 'cp-input-bar--processing' : ''}`}>
      {isAwaiting && <span className="cp-input-bar__hint">✏️ Enter your details below</span>}
      <div className="cp-input-bar__row">
        <input
          ref={inputRef}
          className="cp-input-bar__field"
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }}}
          placeholder={isProcessing ? 'Processing…' : placeholder}
          disabled={isProcessing}
          maxLength={500}
          autoComplete="off"
          aria-label="Chat message input"
        />
        <button
          className={`cp-input-bar__send ${value.trim() ? 'cp-input-bar__send--ready' : ''}`}
          onClick={submit}
          disabled={!value.trim() || isProcessing}
          aria-label="Send message"
        >
          {isProcessing
            ? <span className="cp-input-bar__spinner" />
            : <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          }
        </button>
      </div>
    </div>
  );
};

// ── Badge colors for analytics panel ───────────────────────────────────────
const BADGE_COLORS = {
  balance:       { bg: 'rgba(59,130,246,0.15)',  text: '#60A5FA' },
  loan:          { bg: 'rgba(139,92,246,0.15)',  text: '#A78BFA' },
  'credit-card': { bg: 'rgba(236,72,153,0.15)',  text: '#F472B6' },
  transactions:  { bg: 'rgba(16,185,129,0.15)',  text: '#34D399' },
  support:       { bg: 'rgba(245,158,11,0.15)',  text: '#FCD34D' },
};

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════
const ChatbotPreview = () => {
  const {
    messages, isTyping, chatState, inputPlaceholder,
    sessionLog, optionCount,
    handleOptionSelect, handleSendMessage, resetChat, clearSession,
  } = useAdminChat();

  const messagesEndRef = useRef(null);
  _onSelectGlobal = handleOptionSelect;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const totalClicks = sessionLog.length;

  return (
    <div className="cp-page">
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className="ad-page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1>Live Chatbot Preview</h1>
            <p>Interact with the banking chatbot and monitor the session in real time</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="ad-refresh-btn" onClick={resetChat}>↩ Reset Chat</button>
            <button className="ad-refresh-btn" onClick={clearSession} style={{ borderColor: 'rgba(239,68,68,0.3)', color: '#F87171' }}>
              🗑 Clear Session
            </button>
          </div>
        </div>
      </div>

      {/* ── Split Layout ─────────────────────────────────────────── */}
      <div className="cp-layout">

        {/* ── LEFT: Browser-framed chatbot ──────────────────────── */}
        <div className="cp-frame-wrap">
          {/* Browser chrome */}
          <div className="cp-browser-chrome">
            <div className="cp-browser-dots">
              <span style={{ background: '#EF4444' }} />
              <span style={{ background: '#F59E0B' }} />
              <span style={{ background: '#10B981' }} />
            </div>
            <div className="cp-browser-address">
              <span className="cp-browser-lock">🔒</span>
              app.securefinance.com/chat
            </div>
          </div>

          {/* Chat widget */}
          <div className="cp-widget-panel">
            {/* Header */}
            <div className="cp-widget-header">
              <div className="cp-widget-avatar">🏦</div>
              <div className="cp-widget-header-info">
                <div className="cp-widget-name">SecureFinance Bank</div>
                <div className="cp-widget-status">
                  <span className="cp-status-dot" />
                  <span>
                    {chatState === 'awaiting_input' ? 'Waiting for your input…' :
                     chatState === 'processing'     ? 'Processing your request…' :
                     'Online · Instant replies'}
                  </span>
                </div>
              </div>
              <div className="cp-widget-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#10B981">
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                </svg>
                256-bit SSL
              </div>
            </div>

            {/* Messages */}
            <div className="cp-messages" role="log">
              {messages.map(msg => (
                <MsgBubble key={msg.id} msg={msg} onReturn={resetChat} />
              ))}
              {isTyping && <TypingDots />}
              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <ChatInputBar
              onSend={handleSendMessage}
              placeholder={inputPlaceholder}
              chatState={chatState}
            />

            {/* Footer */}
            <div className="cp-widget-footer">
              Powered by <strong>SecureFinance AI</strong> · End-to-end encrypted
            </div>
          </div>
        </div>

        {/* ── RIGHT: Session Analytics Panel ────────────────────── */}
        <div className="cp-analytics">

          {/* Session Info */}
          <div className="cp-analytics-card">
            <div className="cp-analytics-title">🔵 Active Session</div>
            <div className="cp-session-row"><span>Session ID</span><code className="cp-session-id">admin-session</code></div>
            <div className="cp-session-row"><span>User</span><code className="cp-session-id">admin-preview</code></div>
            <div className="cp-session-row">
              <span>Chat State</span>
              <span style={{
                padding: '2px 8px', borderRadius: 10, fontSize: 11.5, fontWeight: 700,
                background: chatState === 'awaiting_input' ? 'rgba(37,99,235,0.15)' : chatState === 'processing' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
                color:      chatState === 'awaiting_input' ? '#60A5FA'              : chatState === 'processing' ? '#FCD34D'               : '#34D399',
              }}>
                {chatState === 'awaiting_input' ? '⌨️ Awaiting Input' : chatState === 'processing' ? '⚙️ Processing' : '✅ Ready'}
              </span>
            </div>
            <div className="cp-session-row"><span>Total Interactions</span><strong style={{ color: '#3B82F6', fontSize: 20 }}>{totalClicks}</strong></div>
            <div className="cp-session-row"><span>Messages in Chat</span><strong style={{ color: '#F1F5F9' }}>{messages.length}</strong></div>
          </div>

          {/* Option usage bars */}
          <div className="cp-analytics-card">
            <div className="cp-analytics-title">📊 Option Clicks (This Session)</div>
            {BANKING_OPTIONS.map(opt => {
              const count  = optionCount[opt.id] || 0;
              const pct    = totalClicks ? (count / totalClicks) * 100 : 0;
              const colors = BADGE_COLORS[opt.id];
              return (
                <div key={opt.id} className="cp-option-row">
                  <div className="cp-option-row-label">
                    <span style={{ background: colors.bg, color: colors.text, padding: '2px 8px', borderRadius: 10, fontSize: 12, fontWeight: 600 }}>
                      {opt.icon} {opt.label}
                    </span>
                  </div>
                  <div className="cp-option-row-bar">
                    <div className="cp-bar-track">
                      <div className="cp-bar-fill" style={{ width: `${pct}%`, background: opt.color }} />
                    </div>
                    <span className="cp-bar-count">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interaction log */}
          <div className="cp-analytics-card cp-log-card">
            <div className="cp-analytics-title">📋 Interaction Log</div>
            {sessionLog.length === 0 ? (
              <div className="cp-log-empty">
                <span>💬</span>
                <p>No interactions yet.<br/>Click an option or type a message.</p>
              </div>
            ) : (
              <div className="cp-log-list">
                {[...sessionLog].reverse().map((entry, i) => {
                  const opt    = BANKING_OPTIONS.find(o => o.id === entry.option.id);
                  const colors = BADGE_COLORS[entry.option.id];
                  return (
                    <div key={i} className="cp-log-item">
                      <span style={{ background: colors?.bg, color: colors?.text, padding: '2px 8px', borderRadius: 10, fontSize: 11.5, fontWeight: 600 }}>
                        {opt?.icon} {opt?.label}
                      </span>
                      <span className="cp-log-time">{formatTime(entry.time)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Embed snippet */}
          <div className="cp-analytics-card">
            <div className="cp-analytics-title">🔗 Embed Snippet</div>
            <div className="cp-embed-box"><code>{`<script src="chatbot.js"></script>`}</code></div>
            <p style={{ fontSize: 11.5, color: 'var(--ad-text-3)', marginTop: 8 }}>
              Add this one line to any website to embed the chatbot widget.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPreview;
