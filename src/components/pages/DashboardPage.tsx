import React from 'react';

const DashboardPage: React.FC = () => {
  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-6">
          Dashboard
        </h1>
        <div className="bg-[var(--bg-secondary)] rounded-lg border border-[var(--border)] p-6">
          <p className="text-[var(--text-secondary)]">
            Welcome to the AI Agent Platform dashboard. Content will appear here.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;