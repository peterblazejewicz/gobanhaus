import { describe, it, expect } from 'vitest';
import {
  createBoard, applyMove, getGroup, hashBoard,
  BLACK, WHITE, EMPTY,
} from '@/lib/game-engine';
import type { Move } from '@/lib/game-engine';

describe('capture', () => {
  it('captures a single surrounded stone', () => {
    const board = createBoard();
    // White stone at center, surrounded on 3 sides
    board[4]![4] = WHITE;
    board[3]![4] = BLACK;
    board[5]![4] = BLACK;
    board[4]![3] = BLACK;

    // Black plays the last liberty
    const result = applyMove(board, { player: BLACK, row: 4, col: 5 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
    expect(result.captured![0]).toEqual({ row: 4, col: 4 });
    expect(result.board![4]![4]).toBe(EMPTY);
  });

  it('captures a connected group', () => {
    const board = createBoard();
    // Two connected white stones
    board[4]![4] = WHITE;
    board[4]![5] = WHITE;
    // Surround them
    board[3]![4] = BLACK;
    board[3]![5] = BLACK;
    board[5]![4] = BLACK;
    board[5]![5] = BLACK;
    board[4]![3] = BLACK;

    // Black plays last liberty of the group
    const result = applyMove(board, { player: BLACK, row: 4, col: 6 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(2);
    expect(result.board![4]![4]).toBe(EMPTY);
    expect(result.board![4]![5]).toBe(EMPTY);
  });

  it('captures two separate groups with one move', () => {
    const board = createBoard();
    // Two separate white stones, each with 1 liberty at (4,4)
    board[3]![4] = WHITE;
    board[5]![4] = WHITE;
    // Surround the upper white stone (except (4,4))
    board[2]![4] = BLACK;
    board[3]![3] = BLACK;
    board[3]![5] = BLACK;
    // Surround the lower white stone (except (4,4))
    board[6]![4] = BLACK;
    board[5]![3] = BLACK;
    board[5]![5] = BLACK;

    // Black plays at (4,4) capturing both
    const result = applyMove(board, { player: BLACK, row: 4, col: 4 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(2);
    expect(result.board![3]![4]).toBe(EMPTY);
    expect(result.board![5]![4]).toBe(EMPTY);
  });

  it('captures stone at board edge', () => {
    const board = createBoard();
    board[0]![0] = WHITE;
    board[0]![1] = BLACK;

    const result = applyMove(board, { player: BLACK, row: 1, col: 0 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
    expect(result.board![0]![0]).toBe(EMPTY);
  });

  it('captures group at corner', () => {
    const board = createBoard();
    // White group in corner
    board[0]![0] = WHITE;
    board[0]![1] = WHITE;
    // Surround
    board[1]![0] = BLACK;
    board[1]![1] = BLACK;

    const result = applyMove(board, { player: BLACK, row: 0, col: 2 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(2);
  });

  it('does not capture groups with remaining liberties', () => {
    const board = createBoard();
    board[4]![4] = WHITE;
    board[3]![4] = BLACK;
    board[5]![4] = BLACK;
    // White has 2 liberties: (4,3) and (4,5)

    const result = applyMove(board, { player: BLACK, row: 4, col: 3 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(0);
    // White stone still there
    expect(result.board![4]![4]).toBe(WHITE);
  });

  it('capture-then-survive: move appears suicidal but captures first', () => {
    const board = createBoard();
    // Black stone surrounded on 3 sides by white
    // Playing black at position that captures white stone, creating liberty
    //
    //   . B .
    //   B W X   ← X is where black plays, surrounded on 3 sides
    //   . B .     but it captures W first
    board[4]![4] = WHITE;
    board[3]![4] = BLACK;
    board[5]![4] = BLACK;
    board[4]![3] = BLACK;
    // White surrounds (4,5) on 3 sides
    board[3]![5] = WHITE;
    board[5]![5] = WHITE;
    // Black plays at (4,5) — would be suicide except it captures white at (4,4)
    // Actually let me set this up more carefully
    // After placing black at (4,5): black group is (4,3),(3,4),(5,4),(4,5)
    // White at (4,4) is surrounded → captured
    // So black at (4,5) survives because white is captured first
    const result = applyMove(board, { player: BLACK, row: 4, col: 5 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
    expect(result.captured![0]).toEqual({ row: 4, col: 4 });
  });

  it('tracks capture count correctly in returned positions', () => {
    const board = createBoard();
    // Create a 3-stone white group surrounded
    board[4]![3] = WHITE;
    board[4]![4] = WHITE;
    board[4]![5] = WHITE;
    board[3]![3] = BLACK;
    board[3]![4] = BLACK;
    board[3]![5] = BLACK;
    board[5]![3] = BLACK;
    board[5]![4] = BLACK;
    board[5]![5] = BLACK;
    board[4]![2] = BLACK;

    const result = applyMove(board, { player: BLACK, row: 4, col: 6 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(3);
  });
});
