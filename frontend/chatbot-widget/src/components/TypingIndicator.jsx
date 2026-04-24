/**
 * components/TypingIndicator.jsx
 * Animated three-dot typing indicator shown while API call is in progress.
 */

import React from 'react';

const TypingIndicator = () => (
  <div className="bc-typing" aria-live="polite" aria-label="Bot is typing">
    <div className="bc-msg__avatar" aria-hidden="true">🤖</div>
    <div className="bc-typing__bubble" role="status">
      <span className="bc-typing__dot" />
      <span className="bc-typing__dot" />
      <span className="bc-typing__dot" />
    </div>
  </div>
);

export default TypingIndicator;
