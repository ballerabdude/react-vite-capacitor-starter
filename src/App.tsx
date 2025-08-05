import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/ui/Header';
import Navigation from './components/ui/Navigation';
import DashboardPage from './components/pages/DashboardPage';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col safe-area-inset">
        <Header />
        <Navigation />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-safe">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
