/**
 * src/hooks/useChat.js
 * Full conversation state machine with text input collection.
 *
 * Flow:
 *  1. User clicks option → bot asks for specific details (account #, etc.)
 *  2. Input bar appears → user types → basic validation
 *  3. If valid → API call with user-provided context → response shown
 *  4. Free-text in menu mode → keyword matching → helpful guidance
 */

import { useState, useCallback } from 'react';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

// ─── Constants ────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const BANKING_OPTIONS = [
  { id: 'balance',      label: '💰 Account Balance',     icon: '💰', endpoint: '/balance',      color: '#3B82F6' },
  { id: 'loan',         label: '🏠 Loan Details',         icon: '🏠', endpoint: '/loan',         color: '#8B5CF6' },
  { id: 'credit-card',  label: '💳 Credit Card Info',     icon: '💳', endpoint: '/credit-card',  color: '#EC4899' },
  { id: 'transactions', label: '📊 Transaction History',  icon: '📊', endpoint: '/transactions', color: '#10B981' },
  { id: 'support',      label: '🎧 Customer Support',     icon: '🎧', endpoint: '/support',      color: '#F59E0B' },
];

// ─── Collection flows — what the bot asks before each API call ────────────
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

// ─── Keyword-based free-text responses ────────────────────────────────────
const handleFreeText = (text) => {
  const t = text.toLowerCase();
  if (/balance|account|saving|current|deposit/.test(t))
    return "I can help you check your **Account Balance**! 💰\n\nPlease click the **Account Balance** button above, or re-select it to proceed with verification.";
  if (/loan|emi|mortgage|home loan|car loan|personal/.test(t))
    return "For **Loan Details** 🏠, click the Loan Details option above. I'll guide you through checking your outstanding amount, EMI, and due dates.";
  if (/credit card|card|limit|reward|points|due/.test(t))
    return "For **Credit Card Info** 💳, please click the Credit Card Info option. You'll need the last 4 digits of your card for verification.";
  if (/transaction|history|payment|transfer|debit|credit/.test(t))
    return "To view **Transaction History** 📊, click the Transaction History option above and provide your account number.";
  if (/support|help|problem|issue|complaint|report|contact/.test(t))
    return "Our **Customer Support** team 🎧 is here to help! Click the Customer Support option above to raise a ticket and get assistance.";
  if (/hi|hello|hey|good morning|good afternoon/.test(t))
    return "👋 Hello! I'm your SecureFinance virtual banking assistant.\n\nI can help you with Account Balance, Loan Details, Credit Card Info, Transaction History, and Customer Support.\n\nPlease select an option above to get started!";
  if (/thank|thanks|bye|goodbye/.test(t))
    return "Thank you for banking with **SecureFinance** 🏦! Have a great day. Feel free to reach out anytime. 😊";
  return "I'm here to help with your banking needs! Please select one of the options above, or ask me about:\n\n• **Account Balance** 💰\n• **Loan Details** 🏠\n• **Credit Card Info** 💳\n• **Transaction History** 📊\n• **Customer Support** 🎧";
};

// ─── Response formatters ──────────────────────────────────────────────────
const formatters = {
  balance: (d, input) =>
    `✅ Verification successful for **${input}**\n\n👤 **${d.accountHolder}** (${d.customerId})\n\n` +
    d.accounts.map(a =>
      `**${a.type}** (${a.accountNumber})\n  Balance: ₹${a.balance.toLocaleString('en-IN')} | ${a.status}`
    ).join('\n\n'),

  loan: (d, input) =>
    `✅ Records found for **${input}**\n\n` +
    d.loans.map(l =>
      `**${l.type}** (${l.loanId})\n  Outstanding: ₹${l.outstandingAmount.toLocaleString('en-IN')}\n  EMI: ₹${l.emiAmount.toLocaleString('en-IN')} | Next Due: ${l.nextEmiDate}\n  Rate: ${l.interestRate} | Progress: ${l.completedMonths}/${l.tenureMonths} months`
    ).join('\n\n'),

  'credit-card': (d, input) =>
    `✅ Card ending **${input}** verified\n\n` +
    d.cards.map(c =>
      `**${c.cardName}** (${c.cardNumber})\n  Limit: ₹${c.creditLimit.toLocaleString('en-IN')} | Available: ₹${c.availableLimit.toLocaleString('en-IN')}\n  Outstanding: ₹${c.outstandingAmount.toLocaleString('en-IN')} | Due: ${c.dueDate}\n  🎁 Reward Points: ${c.rewardPoints.toLocaleString('en-IN')}`
    ).join('\n\n'),

  transactions: (d, input) =>
    `✅ Transactions for account **${input}**\n\n` +
    d.transactions.slice(0, 6).map(t =>
      `${t.type === 'Debit' ? '🔴' : '🟢'} **${t.description}** · ${t.date}\n  ₹${t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} · ${t.category}`
    ).join('\n\n'),

  support: (d, input) =>
    `✅ Ticket **${d.ticketId}** raised!\n${d.message}\n\nYour query: _"${input.slice(0, 60)}${input.length > 60 ? '…' : ''}"_\n\n📞 ${d.contactOptions.toll_free}\n📧 ${d.contactOptions.email}`,
};

// ─── Session helpers ──────────────────────────────────────────────────────
const getOrCreate = (key, prefix) => {
  let v = localStorage.getItem(key);
  if (!v) { v = `${prefix}_${uuidv4()}`; localStorage.setItem(key, v); }
  return v;
};

// ─── Initial messages ─────────────────────────────────────────────────────
const INITIAL_MESSAGES = [{
  id: 'greeting',
  type: 'bot',
  content: "👋 Hello! Welcome to **SecureFinance Bank**.\nI'm your virtual banking assistant. How can I help you today?",
  timestamp: new Date(),
  showOptions: true,
}];

// ═══════════════════════════════════════════════════════════════════════════
// HOOK
// ═══════════════════════════════════════════════════════════════════════════
const useChat = () => {
  const [messages,      setMessages]      = useState(INITIAL_MESSAGES);
  const [isTyping,      setIsTyping]      = useState(false);
  const [chatState,     setChatState]     = useState('menu');      // 'menu' | 'awaiting_input' | 'processing'
  const [pendingOption, setPendingOption] = useState(null);        // { option, flow }
  const [inputPlaceholder, setInputPlaceholder] = useState('Type a message…');

  const userId    = getOrCreate('bc_userId',    'user');
  const sessionId = getOrCreate('bc_sessionId', 'sess');

  const addMessage = useCallback((msg) => {
    setMessages(prev => [...prev, { id: uuidv4(), timestamp: new Date(), ...msg }]);
  }, []);

  // ── Fetch data from backend ─────────────────────────────────────────────
  const fetchData = useCallback(async (option, userInput) => {
    setIsTyping(true);
    setChatState('processing');
    try {
      await new Promise(r => setTimeout(r, 800));
      const { data } = await axios.post(
        `${API_BASE}${option.endpoint}`,
        { userInput },
        { headers: { 'x-user-id': userId, 'x-session-id': sessionId } }
      );
      const content = formatters[option.id]?.(data.data, userInput) ?? JSON.stringify(data.data, null, 2);
      setIsTyping(false);
      addMessage({ type: 'bot', content, showReturnButton: true });
    } catch {
      setIsTyping(false);
      addMessage({ type: 'bot', content: '⚠️ Unable to fetch data right now. Please try again or call **1800-XXX-XXXX**.', showReturnButton: true, isError: true });
    } finally {
      setChatState('menu');
      setPendingOption(null);
      setInputPlaceholder('Type a message…');
    }
  }, [addMessage, userId, sessionId]);

  // ── User clicks an option button ────────────────────────────────────────
  const handleOptionSelect = useCallback(async (option) => {
    addMessage({ type: 'user', content: `${option.icon} ${option.label}` });

    const flow = COLLECTION_FLOWS[option.id];
    if (flow) {
      // Ask for user input first
      setTimeout(() => {
        addMessage({ type: 'bot', content: flow.question, isInputPrompt: true });
      }, 300);
      setPendingOption({ option, flow });
      setChatState('awaiting_input');
      setInputPlaceholder(flow.placeholder);
    } else {
      await fetchData(option, '');
    }
  }, [addMessage, fetchData]);

  // ── User submits text from the input bar ────────────────────────────────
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
        return; // Stay in awaiting_input
      }

      // Valid — fetch data
      await fetchData(option, trimmed);

    } else {
      // Free text in menu state — keyword matching
      addMessage({ type: 'user', content: trimmed });
      setIsTyping(true);
      await new Promise(r => setTimeout(r, 600));
      setIsTyping(false);
      addMessage({ type: 'bot', content: handleFreeText(trimmed), showOptions: chatState === 'menu' ? false : false });
    }
  }, [chatState, pendingOption, addMessage, fetchData]);

  // ── Reset ───────────────────────────────────────────────────────────────
  const resetChat = useCallback(() => {
    setMessages(INITIAL_MESSAGES);
    setIsTyping(false);
    setChatState('menu');
    setPendingOption(null);
    setInputPlaceholder('Type a message…');
  }, []);

  return {
    messages,
    isTyping,
    chatState,
    inputPlaceholder,
    handleOptionSelect,
    handleSendMessage,
    resetChat,
  };
};

export default useChat;
