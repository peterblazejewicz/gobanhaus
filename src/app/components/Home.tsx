import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Board } from './Board';
import { useGoGame, BLACK, COLUMNS, BOARD_SIZE } from '../hooks/useGoGame';
import { useTheme } from '../hooks/useTheme';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeToggle } from './ThemeToggle';
import type { Move, PassMove } from '../hooks/useGoGame';

function formatMoveEntry(entry: Move | PassMove): { isBlack: boolean; text: string } {
  const isBlack = entry.player === BLACK;
  if ('pass' in entry) {
    return { isBlack, text: 'Pass' };
  }
  const colLetter = COLUMNS[entry.col];
  const rowNum = BOARD_SIZE - entry.row;
  return { isBlack, text: `${colLetter}${rowNum}` };
}

export const Home = () => {
  const { state, playMove, pass, undo, newGame, lastMove, score } = useGoGame();
  const { preference, toggleTheme } = useTheme();
  const [showNewGameModal, setShowNewGameModal] = useState(false);
  const [mobileLogOpen, setMobileLogOpen] = useState(false);

  const handleNewGame = () => {
    if (state.moveHistory.length === 0) {
      newGame();
    } else {
      setShowNewGameModal(true);
    }
  };

  const confirmNewGame = () => {
    newGame();
    setShowNewGameModal(false);
  };

  const resultText = score
    ? `${score.winner === 'black' ? 'Black' : 'White'} wins by ${score.margin} points`
    : '';

  return (
    <div className="flex flex-col min-h-screen font-sans relative transition-colors-theme">
      <Header
        onNewGame={handleNewGame}
        onUndo={undo}
        canUndo={state.moveHistory.length > 0}
        themePreference={preference}
        onThemeToggle={toggleTheme}
      />
      <div className="flex flex-col md:flex-row flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <Sidebar state={state} />
        </div>

        {/* Mobile compact player info bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[var(--surface-panel)] border-b border-[var(--border-subtle)] transition-colors-theme">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--stone-black)', border: '1px solid var(--stone-black-edge)' }} />
              <span className="text-sm font-bold text-[var(--text-primary)]">Black: {state.capturedByBlack}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--stone-white)', border: '1px solid var(--stone-white-border)' }} />
              <span className="text-sm font-bold text-[var(--text-primary)]">White: {state.capturedByWhite}</span>
            </div>
          </div>
          <ThemeToggle preference={preference} onToggle={toggleTheme} />
        </div>

        <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 lg:p-12 overflow-y-auto w-full md:w-auto">
          {/* Board + footer as centered unit */}
          <div className="flex flex-col items-center">
            {/* Board Area */}
            <div className="flex items-center justify-center">
              <Board state={state} lastMove={lastMove} score={score} onPlayMove={playMove} />
            </div>

            {/* Footer Area */}
            <footer className="w-full flex flex-col items-center gap-4 mt-6">
              {state.gameOver ? (
                <div className="flex flex-col items-center w-full max-w-xs md:max-w-sm gap-4 bg-[var(--surface-panel)] p-6 rounded-lg border border-[var(--border-subtle)] transition-colors-theme">
                  <h2 className="text-2xl font-bold text-[var(--text-primary)] text-center">Game Over</h2>
                  <p className="text-[var(--text-primary)] text-lg font-medium">{resultText}</p>
                  {score && (
                    <div className="text-sm text-[var(--text-secondary)] text-center space-y-1">
                      <p>Black: {score.blackTerritory} territory + {score.blackCaptures} captures = {score.blackTotal}</p>
                      <p>White: {score.whiteTerritory} territory + {score.whiteCaptures} captures + {score.komi} komi = {score.whiteTotal}</p>
                    </div>
                  )}
                  <div className="flex gap-3 mt-2 w-full">
                    <button
                      onClick={handleNewGame}
                      className="flex-1 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] py-3 rounded-[8px] font-bold tracking-wide transition-colors hover:opacity-90"
                    >
                      New Game
                    </button>
                    <div className="relative group flex-1">
                      <button
                        disabled
                        className="w-full border border-[var(--border-subtle)] text-[var(--text-secondary)] py-3 rounded-[8px] tracking-wide opacity-40 cursor-not-allowed"
                      >
                        Review
                      </button>
                      <div className="hidden md:group-hover:block absolute left-1/2 -translate-x-1/2 top-full mt-1 bg-[var(--surface-panel)] text-[var(--text-primary)] text-[12px] px-2 py-1 rounded-[4px] whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity delay-300">
                        Coming soon
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    onClick={pass}
                    className="w-full max-w-xs md:max-w-sm h-[48px] rounded-[8px] font-bold text-lg tracking-wide transition-colors hover:bg-[var(--pass-btn-hover-bg)] active:opacity-100"
                    style={{
                      backgroundColor: 'var(--pass-btn-bg)',
                      color: 'var(--pass-btn-text)',
                      border: '1px solid var(--pass-btn-border)',
                    }}
                  >
                    Pass
                  </button>

                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] opacity-80 uppercase tracking-widest transition-colors-theme">
                    <span
                      className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"
                    />
                    Move {state.moveHistory.length + 1} — {state.currentPlayer === BLACK ? "Black's turn" : "White's turn"}
                  </div>
                </>
              )}
            </footer>
          </div>
        </main>
      </div>

      {/* Mobile Move Log - collapsible at bottom */}
      <div className="md:hidden">
        <button
          onClick={() => setMobileLogOpen(!mobileLogOpen)}
          className="w-full px-4 py-3 bg-[var(--surface-panel)] border-t border-[var(--border-subtle)] text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest flex items-center justify-between transition-colors-theme"
        >
          <span>Move Log ({state.moveHistory.length})</span>
          <span className="text-base">{mobileLogOpen ? '▼' : '▲'}</span>
        </button>
        {mobileLogOpen && (
          <div className="bg-[var(--move-log-bg)] border-t border-[var(--border-subtle)] max-h-48 overflow-y-auto px-4 py-3 transition-colors-theme">
            {state.moveHistory.length === 0 ? (
              <div className="text-center opacity-40 font-medium italic text-sm text-[var(--text-primary)]">Game started</div>
            ) : (
              <div className="flex flex-wrap gap-2 text-sm">
                {state.moveHistory.map((entry, i) => {
                  const { isBlack, text } = formatMoveEntry(entry);
                  return (
                    <span key={i} className="flex items-center gap-1 text-[var(--text-primary)]">
                      <span className="text-[var(--text-secondary)]">{i + 1}.</span>
                      <span
                        className="inline-block w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: isBlack ? 'var(--stone-black)' : 'var(--stone-white)',
                          border: isBlack ? '1.5px solid var(--stone-black-edge)' : '1px solid var(--stone-white-border)',
                        }}
                      />
                      {text}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Game Modal */}
      <AnimatePresence>
        {showNewGameModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 transition-colors-theme"
              style={{ backgroundColor: 'var(--overlay-backdrop)' }}
              onClick={() => setShowNewGameModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-[400px] bg-[var(--bg-page-elevated)] rounded-[16px] p-6 shadow-xl border border-[var(--border-subtle)] transition-colors-theme"
            >
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Start a new game?</h3>
              <p className="text-[var(--text-secondary)] mb-6 font-medium">Current progress will be lost.</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowNewGameModal(false)}
                  className="px-4 py-2 font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmNewGame}
                  className="px-6 py-2 bg-[var(--accent)] text-[var(--btn-primary-text)] rounded-[8px] font-bold hover:bg-[var(--accent-hover)] transition-colors"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
