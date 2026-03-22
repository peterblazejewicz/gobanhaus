import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import {
  createBoard, applyMove, hashBoard, calculateScore,
  BLACK, WHITE, BOARD_SIZE, COLUMNS,
  type Board, type Player, type Position, type Move, type PassMove,
  type MoveResult, type ScoreResult,
} from '@/lib/game-engine';

// ─── State types ─────────────────────────────────────────

export interface GameState {
  board: Board;
  currentPlayer: Player;
  moveHistory: (Move | PassMove)[];
  capturedByBlack: number;
  capturedByWhite: number;
  previousBoardHash: string | null;
  koPoint: Position | null;
  consecutivePasses: number;
  gameOver: boolean;
}

// Re-export engine types and constants for components
export { BLACK, WHITE, BOARD_SIZE, COLUMNS };
export type { Player, Position, Move, PassMove, MoveResult, ScoreResult };

/** Format a move history entry for display (used by Sidebar and Home). */
export function formatMoveEntry(entry: Move | PassMove): { isBlack: boolean; text: string } {
  const isBlack = entry.player === BLACK;
  if ('pass' in entry) {
    return { isBlack, text: 'Pass' };
  }
  const colLetter = COLUMNS[entry.col];
  const rowNum = BOARD_SIZE - entry.row;
  return { isBlack, text: `${colLetter}${rowNum}` };
}

// ─── Initial state ───────────────────────────────────────

function createInitialState(): GameState {
  return {
    board: createBoard(),
    currentPlayer: BLACK,
    moveHistory: [],
    capturedByBlack: 0,
    capturedByWhite: 0,
    previousBoardHash: null,
    koPoint: null,
    consecutivePasses: 0,
    gameOver: false,
  };
}

// ─── localStorage ────────────────────────────────────────

const STORAGE_KEY = 'gobanhaus_state_v3';

function isValidState(s: unknown): s is GameState {
  if (!s || typeof s !== 'object') return false;
  const state = s as Record<string, unknown>;
  if (!Array.isArray(state.board) || state.board.length !== BOARD_SIZE) return false;
  for (const row of state.board) {
    if (!Array.isArray(row) || row.length !== BOARD_SIZE) return false;
    for (const cell of row) {
      if (cell !== 0 && cell !== 1 && cell !== 2) return false;
    }
  }
  if (state.currentPlayer !== BLACK && state.currentPlayer !== WHITE) return false;
  if (!Array.isArray(state.moveHistory)) return false;
  if (typeof state.capturedByBlack !== 'number' || typeof state.capturedByWhite !== 'number') return false;
  return true;
}

function loadState(): GameState | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored);
    if (parsed.version !== 3) {
      console.warn('[gobanhaus] Saved game version mismatch (expected 3, got %s). Starting fresh.', parsed.version);
      return null;
    }
    if (!isValidState(parsed.state)) {
      console.warn('[gobanhaus] Saved game state is malformed. Starting fresh.');
      return null;
    }
    return parsed.state;
  } catch (e) {
    // SecurityError = private browsing (expected), anything else = corrupt data
    if (e instanceof DOMException && e.name === 'SecurityError') return null;
    console.warn('[gobanhaus] Failed to load saved game:', e);
    return null;
  }
}

let saveWarningShown = false;

function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 3, state }));
  } catch (e) {
    if (!saveWarningShown) {
      console.warn('[gobanhaus] Unable to save game state:', e);
      saveWarningShown = true;
    }
  }
}

function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    if (!(e instanceof DOMException && e.name === 'SecurityError')) {
      console.warn('[gobanhaus] Unable to clear saved game:', e);
    }
  }
}

// ─── Hook ────────────────────────────────────────────────

export function useGoGame() {
  const [state, setState] = useState<GameState>(() => loadState() ?? createInitialState());

  // Persist on every state change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Derived: last placed move position
  const lastMove = useMemo((): Position | null => {
    for (let i = state.moveHistory.length - 1; i >= 0; i--) {
      const entry = state.moveHistory[i]!;
      if (!('pass' in entry)) {
        return { row: entry.row, col: entry.col };
      }
    }
    return null;
  }, [state.moveHistory]);

  // Derived: score (only when game is over)
  const score = useMemo((): ScoreResult | null => {
    if (!state.gameOver) return null;
    return calculateScore(state.board, state.capturedByBlack, state.capturedByWhite);
  }, [state.gameOver, state.board, state.capturedByBlack, state.capturedByWhite]);

  const playMove = useCallback((row: number, col: number): MoveResult => {
    if (state.gameOver) {
      return { valid: false, reason: 'game_over' };
    }

    const result = applyMove(
      state.board,
      { player: state.currentPlayer, row, col },
      state.previousBoardHash,
      state.koPoint,
    );

    if (result.valid && result.board && result.captured) {
      const move: Move = { player: state.currentPlayer, row, col };
      setState({
        board: result.board,
        currentPlayer: state.currentPlayer === BLACK ? WHITE : BLACK,
        moveHistory: [...state.moveHistory, move],
        capturedByBlack: state.capturedByBlack + (state.currentPlayer === BLACK ? result.captured.length : 0),
        capturedByWhite: state.capturedByWhite + (state.currentPlayer === WHITE ? result.captured.length : 0),
        previousBoardHash: hashBoard(state.board),
        koPoint: result.koPoint ?? null,
        consecutivePasses: 0,
        gameOver: false,
      });
    }

    return result;
  }, [state]);

  const pass = useCallback(() => {
    if (state.gameOver) return;

    const newPassCount = state.consecutivePasses + 1;
    const passMove: PassMove = { player: state.currentPlayer, pass: true };

    setState({
      ...state,
      currentPlayer: state.currentPlayer === BLACK ? WHITE : BLACK,
      moveHistory: [...state.moveHistory, passMove],
      koPoint: null,
      consecutivePasses: newPassCount,
      gameOver: newPassCount >= 2,
    });
  }, [state]);

  const undo = useCallback(() => {
    if (state.moveHistory.length === 0) return;

    // Replay all moves except the last one from a fresh board
    const movesToReplay = state.moveHistory.slice(0, -1);
    let replayState = createInitialState();

    for (const entry of movesToReplay) {
      if ('pass' in entry) {
        const newPassCount = replayState.consecutivePasses + 1;
        replayState = {
          ...replayState,
          currentPlayer: replayState.currentPlayer === BLACK ? WHITE : BLACK,
          moveHistory: [...replayState.moveHistory, entry],
          koPoint: null,
          consecutivePasses: newPassCount,
          gameOver: newPassCount >= 2,
        };
      } else {
        const result = applyMove(
          replayState.board,
          { player: replayState.currentPlayer, row: entry.row, col: entry.col },
          replayState.previousBoardHash,
          replayState.koPoint,
        );
        if (!result.valid || !result.board || !result.captured) {
          // History is corrupt — abort replay and reset
          console.error('[gobanhaus] Undo replay failed: invalid move in history', entry);
          toast.error('Game history was corrupted. Starting a new game.');
          clearState();
          setState(createInitialState());
          return;
        }
        replayState = {
          board: result.board,
          currentPlayer: replayState.currentPlayer === BLACK ? WHITE : BLACK,
          moveHistory: [...replayState.moveHistory, entry],
          capturedByBlack: replayState.capturedByBlack + (replayState.currentPlayer === BLACK ? result.captured.length : 0),
          capturedByWhite: replayState.capturedByWhite + (replayState.currentPlayer === WHITE ? result.captured.length : 0),
          previousBoardHash: hashBoard(replayState.board),
          koPoint: result.koPoint ?? null,
          consecutivePasses: 0,
          gameOver: false,
        };
      }
    }

    setState(replayState);
  }, [state]);

  const newGame = useCallback(() => {
    clearState();
    setState(createInitialState());
  }, []);

  return { state, playMove, pass, undo, newGame, lastMove, score };
}
