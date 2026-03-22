import React, { useRef, useEffect } from 'react';
import { BLACK, WHITE, COLUMNS, BOARD_SIZE } from '../hooks/useGoGame';
import type { GameState, Player, Move, PassMove } from '../hooks/useGoGame';

interface SidebarProps {
  state: GameState;
}

function formatMoveEntry(entry: Move | PassMove): { isBlack: boolean; text: string } {
  const isBlack = entry.player === BLACK;
  if ('pass' in entry) {
    return { isBlack, text: 'Pass' };
  }
  const colLetter = COLUMNS[entry.col];
  const rowNum = BOARD_SIZE - entry.row;
  return { isBlack, text: `${colLetter}${rowNum}` };
}

export const Sidebar: React.FC<SidebarProps> = ({ state }) => {
  const { currentPlayer, capturedByBlack, capturedByWhite, moveHistory } = state;
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [moveHistory]);

  return (
    <aside className="w-full md:w-[280px] lg:w-[320px] flex flex-col gap-8 md:border-r border-[var(--border-subtle)] bg-[var(--surface-panel)] p-6 md:p-8 flex-none md:h-[calc(100vh-73px)] md:sticky top-[73px] transition-colors-theme" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Players Info */}
      <div className="flex flex-col gap-4 flex-none">
        <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-2">Players</h2>
        {/* Black Player */}
        <div className={`relative flex items-center justify-between p-4 bg-[var(--bg-page-elevated)] border-[2px] border-[var(--border-subtle)] rounded-[8px] transition-opacity duration-300 ${!state.gameOver && currentPlayer === BLACK ? 'opacity-100' : 'opacity-60'}`}>
          {!state.gameOver && currentPlayer === BLACK && (
            <div className="absolute left-0 top-0 bottom-0 w-[6px] bg-[var(--accent)]" />
          )}
          <div className="flex items-center gap-3 pl-1">
            <div className="w-6 h-6 rounded-full" style={{ backgroundColor: 'var(--stone-black)', border: '1.5px solid var(--stone-black-edge)' }} />
            <span className="font-bold text-[var(--text-primary)]">Black</span>
          </div>
          <div className="text-[15px] text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]" style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}>{capturedByBlack}</span> captures
          </div>
        </div>

        {/* White Player */}
        <div className={`relative flex items-center justify-between p-4 bg-[var(--bg-page-elevated)] border-[2px] border-[var(--border-subtle)] rounded-[8px] transition-opacity duration-300 ${!state.gameOver && currentPlayer === WHITE ? 'opacity-100' : 'opacity-60'}`}>
          {!state.gameOver && currentPlayer === WHITE && (
            <div className="absolute left-0 top-0 bottom-0 w-[6px] bg-[var(--accent)]" />
          )}
          <div className="flex items-center gap-3 pl-1">
            <div className="w-6 h-6 rounded-full" style={{ backgroundColor: 'var(--stone-white)', border: '1px solid var(--stone-white-border)' }} />
            <span className="font-bold text-[var(--text-primary)]">White</span>
          </div>
          <div className="text-[15px] text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]" style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}>{capturedByWhite}</span> captures
          </div>
        </div>
      </div>

      {/* Move Log */}
      <div className="flex flex-col flex-1 min-h-[240px] md:min-h-0 bg-[var(--move-log-bg)] border-[2px] border-[var(--border-subtle)] rounded-[8px] overflow-hidden transition-colors-theme">
        <div className="bg-[var(--board-line)] text-[var(--text-primary)] py-2 px-4 text-xs font-bold uppercase tracking-wider flex-none" style={{ color: 'var(--bg-page)' }}>
          Move Log
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 text-sm text-[var(--text-primary)]">
          {moveHistory.length === 0 ? (
            <div className="text-center opacity-40 font-medium italic mt-4">Game started</div>
          ) : (
            moveHistory.map((entry, i) => {
              const { isBlack, text } = formatMoveEntry(entry);
              return (
                <div key={i} className="flex gap-4 border-b border-[var(--border-subtle)] pb-2 mb-2 last:mb-0 last:border-0 last:pb-0 cursor-default">
                  <span className="w-6 text-[var(--text-secondary)] font-bold">{i + 1}.</span>
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      className="inline-block w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: isBlack ? 'var(--stone-black)' : 'var(--stone-white)',
                        border: isBlack ? '1.5px solid var(--stone-black-edge)' : '1px solid var(--stone-white-border)',
                      }}
                    />
                    {text}
                  </span>
                </div>
              );
            })
          )}
          <div ref={logEndRef} />
        </div>
      </div>
    </aside>
  );
};
