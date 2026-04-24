/**
 * components/InputBar.jsx
 * Text input field with send button for the chatbot widget.
 * Shows different visual states depending on chatState.
 */

import React, { useState, useRef, useEffect } from 'react';

const InputBar = ({ onSend, placeholder, chatState, disabled }) => {
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  // Auto-focus when a prompt appears
  useEffect(() => {
    if (chatState === 'awaiting_input') {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [chatState]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!value.trim() || disabled) return;
    onSend(value);
    setValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isAwaiting = chatState === 'awaiting_input';
  const isProcessing = chatState === 'processing';

  return (
    <form
      className={`bc-input-bar ${isAwaiting ? 'bc-input-bar--active' : ''} ${isProcessing ? 'bc-input-bar--processing' : ''}`}
      onSubmit={handleSubmit}
      role="search"
      aria-label="Chat message input"
    >
      {/* Awaiting indicator */}
      {isAwaiting && (
        <span className="bc-input-bar__hint" aria-live="polite">
          ✏️ Enter details
        </span>
      )}

      <div className="bc-input-bar__row">
        <input
          ref={inputRef}
          className="bc-input-bar__field"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isProcessing ? 'Processing…' : placeholder}
          disabled={isProcessing}
          aria-label="Chat message"
          maxLength={500}
          autoComplete="off"
        />

        <button
          type="submit"
          className={`bc-input-bar__send ${value.trim() ? 'bc-input-bar__send--ready' : ''}`}
          disabled={!value.trim() || isProcessing}
          aria-label="Send message"
        >
          {isProcessing ? (
            <span className="bc-input-bar__spinner" />
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          )}
        </button>
      </div>
    </form>
  );
};

export default InputBar;
