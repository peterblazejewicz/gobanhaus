import { describe, it, expect } from 'vitest';
import {
  createBoard, applyMove, hashBoard,
  BLACK, WHITE,
} from '@/lib/game-engine';

describe('ko rule', () => {
  it('rejects immediate ko recapture via ko point', () => {
    // Board state after Black captured White's stone at (1,2):
    //   col: 0  1  2  3
    // row 0:     W  B
    // row 1:  W  B  .  B    ← (1,2) is empty (just captured), ko point
    // row 2:     W  B
    const board = createBoard();
    board[0]![2] = BLACK;
    board[1]![1] = BLACK;
    board[1]![3] = BLACK;
    board[2]![2] = BLACK;
    board[0]![1] = WHITE;
    board[2]![1] = WHITE;
    board[1]![0] = WHITE;

    const koPoint = { row: 1, col: 2 };
    const result = applyMove(board, { player: WHITE, row: 1, col: 2 }, null, koPoint);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('ko');
  });

  it('allows recapture after intervening move', () => {
    // Same board position but no ko point (cleared after intervening move)
    const board = createBoard();
    board[0]![2] = BLACK;
    board[1]![1] = BLACK;
    board[1]![3] = BLACK;
    board[2]![2] = BLACK;
    board[0]![1] = WHITE;
    board[2]![1] = WHITE;
    board[1]![0] = WHITE;

    const result = applyMove(board, { player: WHITE, row: 1, col: 2 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
  });

  it('detects ko via board hash comparison', () => {
    const board1 = createBoard();
    board1[0]![0] = BLACK;
    board1[0]![1] = WHITE;
    const hash1 = hashBoard(board1);

    const board2 = createBoard();
    board2[0]![0] = BLACK;
    board2[0]![1] = WHITE;
    board2[1]![1] = BLACK;

    expect(hashBoard(board2)).not.toBe(hash1);

    // Same boards produce same hash
    const board3 = createBoard();
    board3[0]![0] = BLACK;
    board3[0]![1] = WHITE;
    expect(hashBoard(board3)).toBe(hash1);
  });

  it('does not set ko point when capturer has multiple liberties', () => {
    // Black captures single white stone but has >1 liberty → not a ko
    //   col: 0  1  2
    // row 0:  .  B  .
    // row 1:  B  W  B   ← W surrounded on 3 sides, liberty at (2,1)
    // row 2:  .  .  .
    const board = createBoard();
    board[0]![1] = BLACK;
    board[1]![0] = BLACK;
    board[1]![2] = BLACK;
    board[1]![1] = WHITE;

    // Black plays at (2,1) capturing W at (1,1)
    // B at (2,1) has neighbors: (1,1)=empty, (3,1), (2,0), (2,2) → many liberties
    const result = applyMove(board, { player: BLACK, row: 2, col: 1 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
    expect(result.koPoint).toBeNull();
  });

  it('sets ko point when single-stone captures single-stone with 1 liberty', () => {
    // Classic ko: capturing stone ends up with exactly 1 liberty
    //   col: 2  3  4  5
    // row 2:     B
    // row 3:  B  W  .      ← W at (3,3), B plays (3,4)
    // row 4:     B
    // Plus white surrounding (3,4): W at (2,4), (4,4), (3,5)
    // After B plays (3,4): captures W(3,3), B(3,4) has liberty only at (3,3) → ko!
    const board = createBoard();
    board[3]![3] = WHITE;
    board[2]![3] = BLACK;
    board[4]![3] = BLACK;
    board[3]![2] = BLACK;
    board[2]![4] = WHITE;
    board[4]![4] = WHITE;
    board[3]![5] = WHITE;

    const result = applyMove(board, { player: BLACK, row: 3, col: 4 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
    expect(result.koPoint).toEqual({ row: 3, col: 3 });
  });
});
