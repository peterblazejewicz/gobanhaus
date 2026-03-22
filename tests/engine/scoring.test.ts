import { describe, it, expect } from 'vitest';
import {
  createBoard, calculateScore,
  BLACK, WHITE, EMPTY, DEFAULT_KOMI,
} from '@/lib/game-engine';

describe('scoring', () => {
  it('counts territory surrounded by black', () => {
    const board = createBoard();
    // Black wall on column 2, rows 0-8 — all of columns 0-1 are black territory
    for (let r = 0; r < 9; r++) {
      board[r]![2] = BLACK;
    }
    const score = calculateScore(board, 0, 0);
    // Cols 0-1 (18) + cols 3-8 (54) = 72, all bordered only by black
    expect(score.blackTerritory).toBe(72);
    expect(score.whiteTerritory).toBe(0);
  });

  it('counts territory surrounded by white', () => {
    const board = createBoard();
    // White wall on row 4
    for (let c = 0; c < 9; c++) {
      board[4]![c] = WHITE;
    }
    const score = calculateScore(board, 0, 0);
    // Both sides border white only → all empty is white territory
    // Rows 0-3 = 36, rows 5-8 = 36 → 72
    expect(score.whiteTerritory).toBe(72);
    expect(score.blackTerritory).toBe(0);
  });

  it('marks neutral territory (borders both colors)', () => {
    const board = createBoard();
    // Black stone and white stone on same row — territory between them is neutral
    board[4]![0] = BLACK;
    board[4]![8] = WHITE;
    const score = calculateScore(board, 0, 0);
    // All empty space is one connected region bordering both colors → neutral
    expect(score.blackTerritory).toBe(0);
    expect(score.whiteTerritory).toBe(0);
  });

  it('applies komi to white score', () => {
    const board = createBoard();
    const score = calculateScore(board, 0, 0);
    expect(score.komi).toBe(DEFAULT_KOMI);
    expect(score.whiteTotal).toBe(score.whiteTerritory + score.whiteCaptures + DEFAULT_KOMI);
  });

  it('includes captures in total score', () => {
    const board = createBoard();
    const score = calculateScore(board, 5, 3);
    expect(score.blackCaptures).toBe(5);
    expect(score.whiteCaptures).toBe(3);
    expect(score.blackTotal).toBeGreaterThanOrEqual(5);
    expect(score.whiteTotal).toBeGreaterThanOrEqual(3 + DEFAULT_KOMI);
  });

  it('determines correct winner', () => {
    const board = createBoard();
    // Black owns everything (empty board, no stones → entire board is one region with no borders)
    // Actually empty board: all 81 points are one connected empty region with NO borders → neutral
    // Let's create a clear winner:
    // Black wall at col 1, white wall at col 7
    for (let r = 0; r < 9; r++) {
      board[r]![1] = BLACK;
      board[r]![7] = WHITE;
    }
    // Col 0 = 9 points bordered by black only → black territory
    // Cols 2-6 = 45 points bordered by both → neutral
    // Col 8 = 9 points bordered by white only → white territory
    const score = calculateScore(board, 0, 0);
    expect(score.blackTerritory).toBe(9);
    expect(score.whiteTerritory).toBe(9);
    // Black: 9, White: 9 + 6.5 = 15.5
    expect(score.winner).toBe('white');
    expect(score.margin).toBe(6.5);
  });

  it('populates territory map correctly', () => {
    const board = createBoard();
    for (let r = 0; r < 9; r++) {
      board[r]![4] = BLACK;
    }
    const score = calculateScore(board, 0, 0);
    // Left side (cols 0-3) should be BLACK territory
    expect(score.territoryMap[0]![0]).toBe(BLACK);
    expect(score.territoryMap[4]![3]).toBe(BLACK);
    // Right side (cols 5-8) should also be BLACK territory (only borders black)
    expect(score.territoryMap[0]![5]).toBe(BLACK);
    // Column 4 (stones) should be EMPTY in territory map (stones, not territory)
    expect(score.territoryMap[4]![4]).toBe(EMPTY);
  });
});
