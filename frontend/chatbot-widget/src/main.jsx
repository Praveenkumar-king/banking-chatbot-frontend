/**
 * src/main.jsx — Widget Entry Point
 *
 * Auto-initializes the chatbot on any page when chatbot.js is included.
 * Injects Google Fonts and mounts the React app into an isolated container.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Inject Google Fonts into the host page's <head>
const injectFonts = () => {
  if (document.getElementById('bc-fonts')) return;
  const link = document.createElement('link');
  link.id = 'bc-fonts';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';
  document.head.appendChild(link);
};

// Create the widget container and mount React
const init = () => {
  injectFonts();

  // Use existing root in dev, or create a new one for embed
  let container = document.getElementById('banking-chatbot-root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'banking-chatbot-root';
    container.style.cssText = 'position:fixed;z-index:2147483647;bottom:0;right:0;';
    document.body.appendChild(container);
  }

  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
};

// Run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
