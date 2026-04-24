/**
 * hooks/useAdminChat.js
 * Conversation state machine for the admin dashboard inline preview.
 * Mirrors the widget's useChat.js — same flows, same validation.
 */

import { useState, useCallback } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const BANKING_OPTIONS = [
  { id: 'balance',      label: 'Account Balance',    icon: '💰', endpoint: '/balance',      color: '#3B82F6' },
  { id: 'loan',         label: 'Loan Details',        icon: '🏠', endpoint: '/loan',         color: '#8B5CF6' },
  { id: 'credit-card',  label: 'Credit Card Info',    icon: '💳', endpoint: '/credit-card',  color: '#EC4899' },
  { id: 'transactions', label: 'Transaction History', icon: '📊', endpoint: '/transactions', color: '#10B981' },
  { id: 'support',      label: 'Customer Support',    icon: '🎧', endpoint: '/support',      color: '#F59E0B' },
];

// ─── Per-option collection flows ─────────────────────────────────────────
const COLLECTION_FLOWS = {
  balance: {
    question: "To fetch your account balance, please enter your **Account Number** or **Registered Mobile Number**.",
    placeholder: "e.g. 9876543210 or ACC-7821",
    validate: (v) => v.trim().length >= 5 ? null : "Please enter at least 5 characters.",
  },
  loan: {
    question: "To view your loan details, please enter your **Loan ID** or **Registered Mobile Number**.",
    placeholder: "e.g. HL-20230045 or 9876543210",
    validate: (v) => v.trim().length >= 4 ? null : "Please enter a valid Loan ID or mobile number.",
  },
  'credit-card': {
    question: "For security, please enter the **last 4 digits** of your registered credit card.",
    placeholder: "e.g. 4521",
    validate: (v) => /^\d{4}$/.test(v.trim()) ? null : "Please enter exactly 4 digits.",
  },
  transactions: {
    question: "Please enter your **Account Number** to fetch your last 10 transactions.",
    placeholder: "e.g. SBIN00001234",
    validate: (v) => v.trim().length >= 6 ? null : "Please enter a valid account number (at least 6 characters).",
  },
  support: {
    question: "Please describe your **issue** below. Include your registered email or phone number for faster resolution.",
    placeholder: "Type your issue here (min. 10 characters)...",
    validate: (v) => v.trim().length >= 10 ? null : "Please provide more details (at least 10 characters).",
  },
};

// ─── Keyword-based free-text matching ────────────────────────────────────
const handleFreeText = (text) => {
  const t = text.toLowerCase();
  if (/balance|account|saving|current|deposit/.test(t))
    return "I can help with **Account Balance** 💰! Click the button above or type your account number here.";
  if (/loan|emi|mortgage|home loan|car loan/.test(t))
    return "For **Loan Details** 🏠, click the option above. I'll show outstanding amount, EMI, and due dates.";
  if (/credit card|card|limit|reward|points|due/.test(t))
    return "For **Credit Card Info** 💳, click the option above. You'll need the last 4 digits for verification.";
  if (/transaction|history|payment|transfer|debit|credit/.test(t))
    return "To view **Transaction History** 📊, click the option above and provide your account number.";
  if (/support|help|problem|issue|complaint|contact/.test(t))
    return "**Customer Support** 🎧 is here to help! Click the option above to raise a ticket.";
  if (/hi|hello|hey|good/.test(t))
    return "👋 Hello! I'm your SecureFinance virtual assistant. Select an option above or type your query!";
  if (/thank|bye|goodbye/.test(t))
    return "Thank you for banking with **SecureFinance** 🏦! Have a great day. 😊";
  return "Please select one of the options above, or ask me about:\n\n• **Account Balance** 💰\n• **Loan Details** 🏠\n• **Credit Card Info** 💳\n• **Transaction History** 📊\n• **Customer Support** 🎧";
};

// ─── Response formatters ──────────────────────────────────────────────────
const formatters = {
  balance: (d, input) =>
    `✅ Verified for **${input}**\n\n👤 **${d.accountHolder}** (${d.customerId})\n\n` +
    d.accounts.map(a => `**${a.type}** (${a.accountNumber})\n  ₹${a.balance.toLocaleString('en-IN')} · ${a.status}`).join('\n\n'),

  loan: (d, input) =>
    `✅ Records for **${input}**\n\n` +
    d.loans.map(l =>
      `**${l.type}** (${l.loanId})\n  Outstanding: ₹${l.outstandingAmount.toLocaleString('en-IN')}\n  EMI: ₹${l.emiAmount.toLocaleString('en-IN')} · Due: ${l.nextEmiDate}\n  Rate: ${l.interestRate}`
    ).join('\n\n'),

  'credit-card': (d, input) =>
    `✅ Card **${input}** verified\n\n` +
    d.cards.map(c =>
      `**${c.cardName}** (${c.cardNumber})\n  Limit: ₹${c.creditLimit.toLocaleString('en-IN')} · Available: ₹${c.availableLimit.toLocaleString('en-IN')}\n  🎁 Points: ${c.rewardPoints.toLocaleString('en-IN')}`
    ).join('\n\n'),

  transactions: (d, input) =>
    `✅ Transactions for **${input}**\n\n` +
    d.transactions.slice(0, 5).map(t =>
      `${t.type === 'Debit' ? '🔴' : '🟢'} **${t.description}** · ${t.date}\n  ₹${t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} · ${t.category}`
    ).join('\n\n'),

  support: (d, input) =>
    `✅ Ticket **${d.ticketId}** raised!\n${d.message}\n\nQuery: _"${input.slice(0, 60)}${input.length > 60 ? '…' : ''}"_\n\n📞 ${d.contactOptions.toll_free}\n📧 ${d.contactOptions.email}`,
};

// ─── Initial state ────────────────────────────────────────────────────────
const GREETING = {
  id: 'greeting', type: 'bot', timestamp: new Date(),
  content: "👋 Hello! Welcome to **SecureFinance Bank**.\nI'm your virtual banking assistant. How can I help you today?",
  showOptions: true,
};

// ═══════════════════════════════════════════════════════════════════════════
// HOOK
// ═══════════════════════════════════════════════════════════════════════════
const useAdminChat = () => {
  const [messages,         setMessages]         = useState([GREETING]);
  const [isTyping,         setIsTyping]         = useState(false);
  const [chatState,        setChatState]        = useState('menu');
  const [pendingOption,    setPendingOption]    = useState(null);
  const [inputPlaceholder, setInputPlaceholder] = useState('Type a message or ask anything…');
  const [sessionLog,       setSessionLog]       = useState([]);
  const [optionCount,      setOptionCount]      = useState({});

  const addMessage = useCallback((msg) => {
    setMessages(prev => [...prev, { id: Date.now() + Math.random(), timestamp: new Date(), ...msg }]);
  }, []);

  // ── Fetch from backend ──────────────────────────────────────────────────
  const fetchData = useCallback(async (option, userInput) => {
    setIsTyping(true);
    setChatState('processing');
    try {
      await new Promise(r => setTimeout(r, 700));
      const { data } = await axios.post(`${API_BASE}${option.endpoint}`, { userInput }, {
        headers: { 'x-user-id': 'admin-preview', 'x-session-id': 'admin-session' },
      });
      const content = formatters[option.id]?.(data.data, userInput) ?? JSON.stringify(data.data);
      setIsTyping(false);
      addMessage({ type: 'bot', content, showReturnButton: true });
    } catch {
      setIsTyping(false);
      addMessage({ type: 'bot', content: '⚠️ Backend not reachable. Make sure the API server is running on port 5000.', showReturnButton: true, isError: true });
    } finally {
      setChatState('menu');
      setPendingOption(null);
      setInputPlaceholder('Type a message or ask anything…');
    }
  }, [addMessage]);

  // ── Option button clicked ───────────────────────────────────────────────
  const handleOptionSelect = useCallback(async (option) => {
    setSessionLog(prev => [...prev, { option, time: new Date() }]);
    setOptionCount(prev => ({ ...prev, [option.id]: (prev[option.id] || 0) + 1 }));

    addMessage({ type: 'user', content: `${option.icon} ${option.label}` });

    const flow = COLLECTION_FLOWS[option.id];
    setTimeout(() => {
      addMessage({ type: 'bot', content: flow.question, isInputPrompt: true });
    }, 300);
    setPendingOption({ option, flow });
    setChatState('awaiting_input');
    setInputPlaceholder(flow.placeholder);
  }, [addMessage]);

  // ── Free-text / collected input submitted ───────────────────────────────
  const handleSendMessage = useCallback(async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (chatState === 'awaiting_input' && pendingOption) {
      const { option, flow } = pendingOption;
      const error = flow.validate?.(trimmed);
      addMessage({ type: 'user', content: trimmed });

      if (error) {
        setTimeout(() => {
          addMessage({ type: 'bot', content: `⚠️ ${error}\n\nPlease try again.`, isInputPrompt: true });
        }, 200);
        return;
      }
      await fetchData(option, trimmed);
    } else {
      addMessage({ type: 'user', content: trimmed });
      setIsTyping(true);
      await new Promise(r => setTimeout(r, 600));
      setIsTyping(false);
      addMessage({ type: 'bot', content: handleFreeText(trimmed) });
    }
  }, [chatState, pendingOption, addMessage, fetchData]);

  // ── Reset ───────────────────────────────────────────────────────────────
  const resetChat = useCallback(() => {
    setMessages([GREETING]);
    setIsTyping(false);
    setChatState('menu');
    setPendingOption(null);
    setInputPlaceholder('Type a message or ask anything…');
  }, []);

  const clearSession = useCallback(() => {
    resetChat();
    setSessionLog([]);
    setOptionCount({});
  }, [resetChat]);

  return {
    messages, isTyping, chatState, inputPlaceholder,
    sessionLog, optionCount,
    handleOptionSelect, handleSendMessage, resetChat, clearSession,
  };
};

export default useAdminChat;
