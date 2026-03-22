import React from 'react';

export const ErrorFallback: React.FC = () => {
  const handleReset = () => {
    try {
      localStorage.removeItem('gobanhaus_state_v3');
    } catch {
      // Ignore
    }
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8" style={{ backgroundColor: 'var(--bg-page, #F5F2EB)', color: 'var(--text-primary, #2B2118)' }}>
      <div className="text-center max-w-md space-y-4">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="text-sm opacity-70">The game encountered an unexpected error. You can reset and start a new game.</p>
        <button
          onClick={handleReset}
          className="px-6 py-3 rounded-lg font-bold transition-colors"
          style={{ backgroundColor: 'var(--accent, #C1440E)', color: '#fff' }}
        >
          Reset & Reload
        </button>
      </div>
    </div>
  );
};
