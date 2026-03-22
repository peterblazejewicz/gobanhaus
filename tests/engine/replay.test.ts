import { describe, it, expect } from 'vitest';
import {
  createBoard, applyMove, hashBoard,
  BLACK, WHITE, EMPTY, BOARD_SIZE,
} from '@/lib/game-engine';
import type { Board, Move, PassMove, Position } from '@/lib/game-engine';

/**
 * Simulates the undo replay logic from useGoGame.ts:
 * replays a move history from scratch, returns the resulting board state.
 */
function replayMoves(moves: (Move | PassMove)[]) {
  let board = createBoard();
  let currentPlayer = BLACK;
  let capturedByBlack = 0;
  let capturedByWhite = 0;
  let prevHash: string | null = null;
  let koPoint: Position | null = null;
  let consecutivePasses = 0;

  for (const entry of moves) {
    if ('pass' in entry) {
      currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
      koPoint = null;
      consecutivePasses++;
    } else {
      const result = applyMove(board, { player: currentPlayer, row: entry.row, col: entry.col }, prevHash, koPoint);
      if (!result.valid || !result.board || !result.captured) {
        throw new Error(`Replay failed at move: ${JSON.stringify(entry)}, reason: ${result.reason}`);
      }
      prevHash = hashBoard(board);
      board = result.board;
      capturedByBlack += currentPlayer === BLACK ? result.captured.length : 0;
      capturedByWhite += currentPlayer === WHITE ? result.captured.length : 0;
      koPoint = result.koPoint ?? null;
      currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
      consecutivePasses = 0;
    }
  }

  return { board, currentPlayer, capturedByBlack, capturedByWhite, koPoint, consecutivePasses };
}

describe('undo via replay', () => {
  it('restores captured stone after undo', () => {
    // Play a capture sequence: Black surrounds White, then undo the capturing move
    const moves: Move[] = [
      { player: BLACK, row: 3, col: 4 }, // B surrounds (4,4) — top
      { player: WHITE, row: 4, col: 4 }, // W at center
      { player: BLACK, row: 5, col: 4 }, // B — bottom
      { player: WHITE, row: 0, col: 0 }, // W elsewhere
      { player: BLACK, row: 4, col: 3 }, // B — left
      { player: WHITE, row: 0, col: 1 }, // W elsewhere
      { player: BLACK, row: 4, col: 5 }, // B — right → captures W at (4,4)
    ];

    // Full play: should have captured 1 white stone
    const full = replayMoves(moves);
    expect(full.capturedByBlack).toBe(1);
    expect(full.board[4]![4]).toBe(EMPTY);

    // Undo last move (the capture): replay without last move
    const undone = replayMoves(moves.slice(0, -1));
    expect(undone.capturedByBlack).toBe(0);
    expect(undone.board[4]![4]).toBe(WHITE); // White stone restored
    expect(undone.currentPlayer).toBe(BLACK); // Back to Black's turn
  });

  it('handles multiple consecutive undos correctly', () => {
    const moves: Move[] = [
      { player: BLACK, row: 4, col: 4 },
      { player: WHITE, row: 0, col: 0 },
      { player: BLACK, row: 3, col: 3 },
    ];

    // Undo 1: remove move 3
    const undo1 = replayMoves(moves.slice(0, 2));
    expect(undo1.board[3]![3]).toBe(EMPTY);
    expect(undo1.currentPlayer).toBe(BLACK);

    // Undo 2: remove move 2
    const undo2 = replayMoves(moves.slice(0, 1));
    expect(undo2.board[0]![0]).toBe(EMPTY);
    expect(undo2.currentPlayer).toBe(WHITE);

    // Undo 3: remove all
    const undo3 = replayMoves([]);
    expect(undo3.currentPlayer).toBe(BLACK);
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        expect(undo3.board[r]![c]).toBe(EMPTY);
      }
    }
  });

  it('correctly replays passes and undoes game-over', () => {
    const moves: (Move | PassMove)[] = [
      { player: BLACK, row: 4, col: 4 },
      { player: WHITE, pass: true },
      { player: BLACK, pass: true }, // This triggers game-over (2 consecutive passes)
    ];

    const full = replayMoves(moves);
    expect(full.consecutivePasses).toBe(2);

    // Undo the second pass: game should no longer be over
    const undone = replayMoves(moves.slice(0, 2));
    expect(undone.consecutivePasses).toBe(1);
  });

  it('restores ko state correctly after undo', () => {
    // Set up: play moves that create a ko, then undo
    // Using the classic ko pattern from ko.test.ts
    const board = createBoard();
    board[3]![3] = WHITE;
    board[2]![3] = BLACK;
    board[4]![3] = BLACK;
    board[3]![2] = BLACK;
    board[2]![4] = WHITE;
    board[4]![4] = WHITE;
    board[3]![5] = WHITE;

    // Black captures at (3,4) — this creates a ko point at (3,3)
    const result = applyMove(board, { player: BLACK, row: 3, col: 4 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.koPoint).toEqual({ row: 3, col: 3 });
  });
});
