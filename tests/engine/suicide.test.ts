import { describe, it, expect } from 'vitest';
import {
  createBoard, applyMove,
  BLACK, WHITE,
} from '@/lib/game-engine';

describe('suicide rule', () => {
  it('rejects move that leaves own stone with zero liberties', () => {
    const board = createBoard();
    // Surround (4,4) with white
    board[3]![4] = WHITE;
    board[5]![4] = WHITE;
    board[4]![3] = WHITE;
    board[4]![5] = WHITE;

    const result = applyMove(board, { player: BLACK, row: 4, col: 4 }, null, null);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('suicide');
  });

  it('rejects group suicide', () => {
    const board = createBoard();
    // Black stone at (4,4) with white surrounding both (4,4) and (4,5)
    board[4]![4] = BLACK;
    board[3]![4] = WHITE;
    board[3]![5] = WHITE;
    board[5]![4] = WHITE;
    board[5]![5] = WHITE;
    board[4]![3] = WHITE;
    board[4]![6] = WHITE;

    // Black plays at (4,5) — group {(4,4),(4,5)} would have 0 liberties
    const result = applyMove(board, { player: BLACK, row: 4, col: 5 }, null, null);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('suicide');
  });

  it('allows capture-then-survive (not suicide)', () => {
    const board = createBoard();
    // White stone at (4,4) with 1 liberty at (4,5)
    board[4]![4] = WHITE;
    board[3]![4] = BLACK;
    board[5]![4] = BLACK;
    board[4]![3] = BLACK;

    // Black plays at (4,5) — captures white at (4,4), so the move is legal
    const result = applyMove(board, { player: BLACK, row: 4, col: 5 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
  });

  it('rejects suicide at board edge', () => {
    const board = createBoard();
    // Corner position: (0,0) surrounded
    board[0]![1] = WHITE;
    board[1]![0] = WHITE;

    const result = applyMove(board, { player: BLACK, row: 0, col: 0 }, null, null);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('suicide');
  });
});
