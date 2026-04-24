/**
 * components/OptionButtons.jsx
 * Renders the 5 banking option buttons for the user to choose from.
 */

import React from 'react';
import { BANKING_OPTIONS } from '../hooks/useChat';

const optionMeta = {
  balance:       { subtitle: 'View all account balances',  color: '#3B82F6' },
  loan:          { subtitle: 'Home, car & personal loans', color: '#8B5CF6' },
  'credit-card': { subtitle: 'Cards, limits & rewards',    color: '#EC4899' },
  transactions:  { subtitle: 'Last 10 transactions',       color: '#10B981' },
  support:       { subtitle: 'FAQs, tickets & contact',    color: '#F59E0B' },
};

const OptionButtons = ({ onSelect }) => {
  return (
    <div className="bc-options" role="group" aria-label="Banking options">
      {BANKING_OPTIONS.map((option) => {
        const meta = optionMeta[option.id] || {};
        return (
          <button
            key={option.id}
            id={`bc-option-${option.id}`}
            className="bc-option-btn"
            onClick={() => onSelect(option)}
            aria-label={`${option.label} - ${meta.subtitle}`}
          >
            <span
              className="bc-option-btn__icon"
              style={{ background: `${meta.color}18`, color: meta.color }}
              aria-hidden="true"
            >
              {option.icon}
            </span>
            <span className="bc-option-btn__text">
              {option.label.replace(/^\S+\s/, '')}
              <span>{meta.subtitle}</span>
            </span>
            <span className="bc-option-btn__arrow" aria-hidden="true">›</span>
          </button>
        );
      })}
    </div>
  );
};

export default OptionButtons;
