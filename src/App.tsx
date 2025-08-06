import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/ui/Header';
import Navigation from './components/ui/Navigation';
import DashboardPage from './components/pages/DashboardPage';
import LargeList1 from './components/pages/LargeList1';
import LargeList2 from './components/pages/LargeList2';
import PluginDemoPage from './components/pages/PluginDemoPage';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col safe-area-inset">
        <Header />
        <Navigation />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-safe">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/large-list-1" element={<LargeList1 />} />
            <Route path="/large-list-2" element={<LargeList2 />} />
            <Route path="/plugin-demo" element={<PluginDemoPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
