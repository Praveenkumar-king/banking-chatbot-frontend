/**
 * App.jsx — Admin Dashboard root with React Router navigation
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Overview from './pages/Overview';
import ChatHistory from './pages/ChatHistory';
import Analytics from './pages/Analytics';
import ChatbotPreview from './pages/ChatbotPreview';

const App = () => (
  <BrowserRouter>
    <div className="ad-layout">
      <Sidebar />
      <main className="ad-content">
        <Routes>
          <Route path="/"           element={<Navigate to="/overview" replace />} />
          <Route path="/overview"   element={<Overview />} />
          <Route path="/history"    element={<ChatHistory />} />
          <Route path="/analytics"  element={<Analytics />} />
          <Route path="/chatbot"    element={<ChatbotPreview />} />
        </Routes>
      </main>
    </div>
  </BrowserRouter>
);

export default App;
