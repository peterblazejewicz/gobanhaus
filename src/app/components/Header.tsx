import React from 'react';
import { GameState } from '../hooks/useGoGame';
import { ThemeToggle } from './ThemeToggle';
import { ThemePreference } from '../hooks/useTheme';

interface HeaderProps {
  onNewGame: () => void;
  onUndo: () => void;
  canUndo: boolean;
  themePreference: ThemePreference;
  onThemeToggle: (pref: ThemePreference) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNewGame, onUndo, canUndo, themePreference, onThemeToggle }) => {
  return (
    <header className="w-full flex items-center justify-between px-6 py-4 md:px-8 border-b border-[var(--border-subtle)] bg-[var(--bg-page)] sticky top-0 z-50 transition-colors-theme">
      <div className="flex-1 flex items-center justify-start gap-8">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)] transition-colors-theme flex items-center gap-2">
          <span className="relative translate-y-[1px]">碁</span><span>GO</span>
        </h1>
        <div className="hidden md:flex">
          <ThemeToggle preference={themePreference} onToggle={onThemeToggle} />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-end gap-3">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="bg-[var(--btn-secondary-bg)] text-[var(--btn-secondary-text)] py-2 px-3 md:px-4 rounded-[8px] font-bold text-sm tracking-wide transition-colors hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed border border-[var(--border-subtle)]"
        >
          Undo
        </button>
        <button
          onClick={onNewGame}
          className="bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] py-2 px-3 md:px-4 rounded-[8px] font-bold text-sm tracking-wide transition-colors hover:opacity-80"
        >
          New Game
        </button>
      </div>
    </header>
  );
};