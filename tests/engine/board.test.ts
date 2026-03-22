import { describe, it, expect } from 'vitest';
import {
  createBoard, applyMove,
  BOARD_SIZE, EMPTY, BLACK,
} from '@/lib/game-engine';

describe('createBoard', () => {
  it('creates a 9x9 board', () => {
    const board = createBoard();
    expect(board).toHaveLength(BOARD_SIZE);
    for (const row of board) {
      expect(row).toHaveLength(BOARD_SIZE);
    }
  });

  it('fills all cells with EMPTY', () => {
    const board = createBoard();
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        expect(board[r]![c]).toBe(EMPTY);
      }
    }
  });

  it('returns independent boards (no shared references)', () => {
    const a = createBoard();
    const b = createBoard();
    a[0]![0] = BLACK;
    expect(b[0]![0]).toBe(EMPTY);
  });
});

describe('applyMove bounds checking', () => {
  it('rejects negative row', () => {
    const board = createBoard();
    const result = applyMove(board, { player: BLACK, row: -1, col: 4 }, null, null);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('out_of_bounds');
  });

  it('rejects negative col', () => {
    const board = createBoard();
    const result = applyMove(board, { player: BLACK, row: 4, col: -1 }, null, null);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('out_of_bounds');
  });

  it('rejects row >= BOARD_SIZE', () => {
    const board = createBoard();
    const result = applyMove(board, { player: BLACK, row: 9, col: 4 }, null, null);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('out_of_bounds');
  });

  it('rejects col >= BOARD_SIZE', () => {
    const board = createBoard();
    const result = applyMove(board, { player: BLACK, row: 4, col: 9 }, null, null);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('out_of_bounds');
  });
});
