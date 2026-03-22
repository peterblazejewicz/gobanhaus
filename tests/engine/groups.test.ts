import { describe, it, expect } from 'vitest';
import {
  createBoard, getGroup, BOARD_SIZE,
  BLACK, WHITE, EMPTY,
} from '@/lib/game-engine';

describe('getGroup', () => {
  it('returns empty group for empty intersection', () => {
    const board = createBoard();
    const group = getGroup(board, 4, 4);
    expect(group.stones).toHaveLength(0);
    expect(group.liberties).toBe(0);
  });

  it('finds single stone at center with 4 liberties', () => {
    const board = createBoard();
    board[4]![4] = BLACK;
    const group = getGroup(board, 4, 4);
    expect(group.stones).toHaveLength(1);
    expect(group.liberties).toBe(4);
    expect(group.color).toBe(BLACK);
  });

  it('finds single stone at edge with 3 liberties', () => {
    const board = createBoard();
    board[0]![4] = WHITE;
    const group = getGroup(board, 0, 4);
    expect(group.stones).toHaveLength(1);
    expect(group.liberties).toBe(3);
  });

  it('finds single stone at corner with 2 liberties', () => {
    const board = createBoard();
    board[0]![0] = BLACK;
    const group = getGroup(board, 0, 0);
    expect(group.stones).toHaveLength(1);
    expect(group.liberties).toBe(2);
  });

  it('finds connected group sharing liberties', () => {
    const board = createBoard();
    // Two horizontal black stones at center
    board[4]![4] = BLACK;
    board[4]![5] = BLACK;
    const group = getGroup(board, 4, 4);
    expect(group.stones).toHaveLength(2);
    // 6 unique liberties (not counting the shared connection point)
    expect(group.liberties).toBe(6);
  });

  it('finds L-shaped group', () => {
    const board = createBoard();
    board[4]![4] = BLACK;
    board[4]![5] = BLACK;
    board[5]![4] = BLACK;
    const group = getGroup(board, 4, 4);
    expect(group.stones).toHaveLength(3);
    expect(group.liberties).toBe(7);
  });

  it('counts liberties correctly when partially surrounded', () => {
    const board = createBoard();
    board[4]![4] = BLACK;
    // Surround on 3 sides with white
    board[3]![4] = WHITE;
    board[5]![4] = WHITE;
    board[4]![3] = WHITE;
    const group = getGroup(board, 4, 4);
    expect(group.stones).toHaveLength(1);
    expect(group.liberties).toBe(1); // Only (4,5) is free
  });

  it('finds group along board edge', () => {
    const board = createBoard();
    // Three stones along top edge
    board[0]![3] = WHITE;
    board[0]![4] = WHITE;
    board[0]![5] = WHITE;
    const group = getGroup(board, 0, 4);
    expect(group.stones).toHaveLength(3);
    // Bottom neighbors (3) + left/right ends (2) = 5
    expect(group.liberties).toBe(5);
  });
});
