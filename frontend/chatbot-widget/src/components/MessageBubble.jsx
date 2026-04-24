/**
 * components/MessageBubble.jsx
 * Renders a single chat message — bot or user.
 * Supports markdown-style bold text (**text**) and option buttons.
 */

import React from 'react';
import OptionButtons from './OptionButtons';

/** Parse **bold** markdown into React elements */
const parseMarkdown = (text) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

/** Format timestamp to HH:MM */
const formatTime = (date) => {
  try {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const MessageBubble = ({ message, onOptionSelect, onReturnToMenu }) => {
  const isBot  = message.type === 'bot';

  return (
    <div className={[
      `bc-msg bc-msg--${message.type}`,
      message.isError       ? 'bc-msg--error'  : '',
      message.isInputPrompt ? 'bc-msg--prompt'  : '',
    ].join(' ').trim()}>
      {/* Bot avatar */}
      {isBot && (
        <div className="bc-msg__avatar" aria-hidden="true">🤖</div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '82%', gap: '4px' }}>
        {/* Message bubble */}
        <div className="bc-msg__bubble">
          {parseMarkdown(message.content)}

          {/* Option buttons shown after the greeting */}
          {message.showOptions && (
            <OptionButtons onSelect={onOptionSelect} />
          )}

          {/* Return to main menu button */}
          {message.showReturnButton && (
            <div>
              <button
                className="bc-return-btn"
                onClick={onReturnToMenu}
                aria-label="Return to main menu"
              >
                ← Back to main menu
              </button>
            </div>
          )}
        </div>

        {/* Timestamp */}
        <div className="bc-msg__time" aria-label={`Sent at ${formatTime(message.timestamp)}`}>
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
