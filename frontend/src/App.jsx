import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import SocBackground from './components/SocBackground.jsx';
import DemoGuideDrawer from './components/DemoGuideDrawer.jsx';
import { WsProvider, useWsContext } from './lib/ws.js';
import LivePage from './pages/LivePage.jsx';
import SimulationPage from './pages/SimulationPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import TriagePage from './pages/TriagePage.jsx';

function AppShell() {
  const { connectionState } = useWsContext();
  const location = useLocation();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="relative min-h-screen text-slate-100">
      <SocBackground />
      <Navbar wsState={connectionState} onOpenDemoGuide={() => setDemoOpen(true)} />
      <main
        key={location.pathname}
        className="animate-page-enter mx-auto max-w-[1440px] px-4 py-5 sm:px-6"
      >
        <Routes>
          <Route path="/" element={<LivePage />} />
          <Route path="/simulation" element={<SimulationPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/triage" element={<TriagePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <DemoGuideDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <WsProvider>
        <AppShell />
      </WsProvider>
    </BrowserRouter>
  );
}
