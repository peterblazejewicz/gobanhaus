import React from 'react';
import { Sun, Moon, Contrast } from 'lucide-react';
import { ThemePreference } from '../hooks/useTheme';

interface ThemeToggleProps {
  preference: ThemePreference;
  onToggle: (pref: ThemePreference) => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ preference, onToggle }) => {
  return (
    <div className="flex items-center bg-transparent border border-[var(--border-subtle)] rounded-full h-8 overflow-hidden relative" title="Theme Toggle">
      <div className="absolute inset-y-0 w-1/3 bg-[var(--accent)] rounded-full transition-all duration-150 ease-out" style={{
        left: preference === 'light' ? '0%' : preference === 'system' ? '33.33%' : '66.66%'
      }} />
      
      <button 
        onClick={() => onToggle('light')}
        className={`relative z-10 w-8 flex items-center justify-center h-full rounded-full transition-colors ${preference === 'light' ? 'text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--surface-panel)]'}`}
        title="Light theme"
      >
        <Sun size={14} />
      </button>

      <button 
        onClick={() => onToggle('system')}
        className={`relative z-10 w-8 flex items-center justify-center h-full rounded-full transition-colors ${preference === 'system' ? 'text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--surface-panel)]'}`}
        title="System theme"
      >
        <Contrast size={14} />
      </button>

      <button 
        onClick={() => onToggle('dark')}
        className={`relative z-10 w-8 flex items-center justify-center h-full rounded-full transition-colors ${preference === 'dark' ? 'text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--surface-panel)]'}`}
        title="Dark theme"
      >
        <Moon size={14} />
      </button>
    </div>
  );
};