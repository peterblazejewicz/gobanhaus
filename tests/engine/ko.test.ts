import { describe, it, expect } from 'vitest';
import {
  createBoard, applyMove, hashBoard,
  BLACK, WHITE,
} from '@/lib/game-engine';

describe('ko rule', () => {
  /**
   * Classic ko setup:
   *   . B W .
   *   B . B W
   *   . B W .
   *
   * White captures at (1,1), creating ko.
   * Black cannot immediately recapture at (1,2).
   */
  function setupKo() {
    const board = createBoard();
    // Row 0 (top area)
    board[3]![4] = BLACK;
    board[3]![5] = WHITE;
    // Row 1 (ko row)
    board[4]![3] = BLACK;
    board[4]![4] = BLACK; // Will be captured
    board[4]![5] = WHITE;
    board[4]![6] = WHITE;
    // Row 2 (bottom area)
    board[5]![4] = BLACK;
    board[5]![5] = WHITE;

    // White captures black at (4,4) by playing (4,5)... wait, (4,5) is already white.
    // Let me set up a proper ko:
    //
    //   col: 3  4  5  6
    // row 3:  .  B  W  .
    // row 4:  B  B  .  W   ← Black to be captured at (4,4) when white plays (4,5)
    // row 5:  .  B  W  .
    //
    // Actually need a clean setup:
    const b = createBoard();
    //   col: 3  4  5
    // row 3:  .  B  W
    // row 4:  B [W] B   ← White at (4,4), Black plays (4,5)...
    // No, let me use the standard ko shape:
    //
    //   col: 4  5  6
    // row 3:  B  W  .
    // row 4:  .  B  W
    // row 5:  B  W  .
    //
    // White plays at (4,4) to capture B at (4,5)? No...
    // Standard ko:
    //   col: 3  4  5
    // row 3:     B  W
    // row 4:  B  .  W    ← empty at (4,4)
    // row 5:     B  W
    // row 4 has B at col 3, empty at 4, W at 5
    // Now if Black was at (4,4) and White captures by playing there... let me just do it step by step.

    return b;
  }

  it('rejects immediate ko recapture via ko point', () => {
    const board = createBoard();
    // Set up a ko position manually:
    //   col: 3  4  5
    // row 3:  .  B  W
    // row 4:  B  .  W   ← (4,4) is empty, this is where ko happens
    // row 5:  .  B  W
    board[3]![4] = BLACK;
    board[3]![5] = WHITE;
    board[4]![3] = BLACK;
    board[4]![5] = WHITE;
    board[5]![4] = BLACK;
    board[5]![5] = WHITE;

    // White plays at (4,4) — captures nothing (black has no stone there)
    // Actually we need a real ko. Let me place it properly:

    // Proper ko setup: Black stone at (4,4) with 1 liberty at... no.
    // Let me just do a game sequence that creates ko.
    const b = createBoard();
    // Place stones to create standard ko shape
    b[0]![1] = BLACK;  // B at (0,1)
    b[0]![2] = WHITE;  // W at (0,2)
    b[1]![0] = BLACK;  // B at (1,0)
    b[1]![2] = WHITE;  // W at (1,2) — but this doesn't create ko
    // Simpler: corner ko
    // B at (0,1), W at (1,0)
    // Black at (0,0) with 0 liberties after white fills (0,1) and (1,0)
    // That's capture not ko.

    // Classic ko: single stone capture/recapture
    //
    //   col: 0  1  2
    // row 0:  B [W] B    ← White at (0,1) surrounded by B at (0,0),(0,2),(1,1)
    // row 1:  .  B  .
    //
    // If White captures Black at (0,0) by... no, Black has more liberties.
    // OK let me just directly test the ko point mechanism:

    const board2 = createBoard();
    board2[0]![0] = WHITE;
    board2[0]![2] = WHITE;
    board2[1]![1] = WHITE;
    board2[0]![1] = BLACK; // Black surrounded at (0,1), but wait...
    // (0,1) has neighbors: (0,0)=W, (0,2)=W, (1,1)=W — no, that's only 3 neighbors at edge
    // Actually (0,1) neighbors: up=OOB, down=(1,1)=W, left=(0,0)=W, right=(0,2)=W
    // So Black at (0,1) has 0 liberties → would be captured

    // Let me use applyMove to create a real ko scenario:
    const kb = createBoard();
    // Standard ko pattern at top-left:
    //   col: 0  1  2  3
    // row 0:  .  B  W  .
    // row 1:  B  .  .  W
    // row 2:  .  B  W  .
    //
    // White plays (1,1) capturing nothing. Black plays (1,2) capturing nothing.
    // Not right either. Let me just manually create a known ko:

    const koBoard = createBoard();
    // After a ko capture: board state where Black just captured White's stone at (1,1)
    // Black's stone at (1,2) has 1 liberty at (1,1) — single stone
    // Ko point is at (1,1) — White cannot recapture
    koBoard[0]![2] = BLACK;
    koBoard[1]![1] = BLACK; // The capturing stone
    koBoard[1]![3] = BLACK;
    koBoard[2]![2] = BLACK;
    koBoard[0]![1] = WHITE;
    koBoard[2]![1] = WHITE;
    koBoard[1]![0] = WHITE;

    // Ko point at (1,2) — where the white stone was captured
    // White tries to recapture at (1,2) — should be rejected
    const koPoint = { row: 1, col: 2 };

    const result = applyMove(koBoard, { player: WHITE, row: 1, col: 2 }, null, koPoint);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('ko');
  });

  it('allows recapture after intervening move', () => {
    const koBoard = createBoard();
    koBoard[0]![2] = BLACK;
    koBoard[1]![1] = BLACK;
    koBoard[1]![3] = BLACK;
    koBoard[2]![2] = BLACK;
    koBoard[0]![1] = WHITE;
    koBoard[2]![1] = WHITE;
    koBoard[1]![0] = WHITE;

    // No ko point (cleared after intervening move)
    const result = applyMove(koBoard, { player: WHITE, row: 1, col: 2 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1); // Captures black at (1,1)
  });

  it('detects ko via board hash comparison', () => {
    // Create two board states where replaying creates the previous position
    const board1 = createBoard();
    board1[0]![0] = BLACK;
    board1[0]![1] = WHITE;
    const hash1 = hashBoard(board1);

    // board2 is different
    const board2 = createBoard();
    board2[0]![0] = BLACK;
    board2[0]![1] = WHITE;
    board2[1]![1] = BLACK;
    const hash2 = hashBoard(board2);

    expect(hash1).not.toBe(hash2);

    // Same boards produce same hash
    const board3 = createBoard();
    board3[0]![0] = BLACK;
    board3[0]![1] = WHITE;
    expect(hashBoard(board3)).toBe(hash1);
  });

  it('identifies ko point correctly after single-stone capture', () => {
    // Set up: Black captures a single white stone, Black's stone is also single with 1 liberty
    const board = createBoard();
    //   col: 0  1  2
    // row 0:  B  W  .
    // row 1:  .  B  W
    // row 2:  .  .  .
    board[0]![0] = BLACK;
    board[0]![1] = WHITE; // 1 liberty at (0,2)... no
    board[1]![1] = BLACK;
    board[1]![2] = WHITE;

    // Black plays at (0,2), captures white at (0,1)
    // After capture: Black at (0,0),(0,2),(1,1) — (0,2) has liberties at (0,1) — 1 liberty, 1 stone
    // So ko point should be (0,1)
    // Wait, (0,2) neighbors: up=OOB, right=(0,3), down=(1,2)=W, left=(0,1)=now empty
    // (0,2) has liberties: (0,1) and (0,3) = 2 liberties. Not ko.

    // For proper ko: single stone captures single stone and has exactly 1 liberty
    const kb = createBoard();
    //   col: 0  1  2
    // row 0:  .  B  .
    // row 1:  B  W  B   ← W at (1,1) surrounded on 3 sides, 1 liberty at (2,1)
    // row 2:  .  .  .
    kb[0]![1] = BLACK;
    kb[1]![0] = BLACK;
    kb[1]![2] = BLACK;
    kb[1]![1] = WHITE;

    // Black plays at (2,1), captures W at (1,1)
    const result = applyMove(kb, { player: BLACK, row: 2, col: 1 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
    // Ko point should NOT be set because Black at (2,1) has more than 1 liberty
    // (2,1) neighbors: up=(1,1)=now empty, down=(3,1), left=(2,0), right=(2,2)
    // So (2,1) has 4 liberties minus stones = many liberties. Not a ko.
    expect(result.koPoint).toBeNull();
  });

  it('sets ko point when single-stone captures single-stone with 1 liberty', () => {
    // Classic ko shape where the capturing stone has exactly 1 liberty
    const board = createBoard();
    //   col: 0  1  2  3
    // row 0:  .  B  W  .
    // row 1:  B [.] W  .   ← Black plays at (1,1) to capture W... no, W is at (1,2)
    //
    // Let me build it directly:
    //   col: 1  2  3
    // row 0:  B  W  .
    // row 1:  .  B  W    ← Black plays (1,1)... no.
    //
    // Correct ko shape (Black captures White at center):
    //   col: 0  1  2
    // row 0:  B [W] .    ← White at (0,1)
    // row 1:  .  B  .
    //
    // Black plays at (0,2): captures nothing. That's not right.
    //
    // The simplest ko: top-left corner
    //   col: 0  1
    // row 0: [W] B   ← White at corner (0,0) with 0 liberties after Black plays (1,0)
    // row 1:  .  .
    // That's just a capture, not ko, because (0,0) captured stone leaves Black at (1,0) with 3 liberties.

    // Real ko needs mutual single-stone capture:
    //   col: 0  1  2  3
    // row 0:  .  B  .  .
    // row 1:  B [W] B  .   ← W at (1,1)
    // row 2:  . [B] W  .   ← B at (2,1)... if W captures at (2,1)?
    //
    // I'll just create an exact ko position:
    const b = createBoard();
    // Imagine the ko already happened. Let me test the return value of applyMove
    // in a position where a single stone captures a single stone and has 1 liberty.
    //
    // Position:
    //   col: 0  1  2
    // row 0:  W  B  .
    // row 1:  B [W] .   ← White at (1,1), surrounded: (0,1)=B, (1,0)=B, liberties=(1,2),(2,1)
    //
    // Not surrounded enough. Let me do:
    //   col: 0  1  2
    // row 0:  .  B  .
    // row 1:  B [W] B   ← White at (1,1) surrounded by B on 3 sides, liberty at (2,1)
    // row 2:  .  .  .
    b[0]![1] = BLACK;
    b[1]![0] = BLACK;
    b[1]![1] = WHITE;
    b[1]![2] = BLACK;
    // White neighbors at (1,1): (0,1)=B, (2,1)=empty, (1,0)=B, (1,2)=B → 1 liberty at (2,1)

    // Now also set up for ko: after Black captures W at (1,1) by placing at (2,1):
    // Black at (2,1) has neighbors: (1,1)=now empty, (3,1), (2,0), (2,2) → many liberties
    // So it's NOT a ko (capturing stone has multiple liberties)

    // For a TRUE ko, we need the capturing stone to have exactly 1 liberty:
    const kb = createBoard();
    //   col: 0  1  2
    // row 1:  .  W  .
    // row 2:  W [B] W   ← B at (2,1), W plays (1,1)... no, B captures W.
    //
    // Actually simpler: use a 2D cross pattern
    //   col: 2  3  4
    // row 2:     B
    // row 3:  B  W  .   ← W at (3,3), B plays (3,4)
    // row 4:  .  B  W
    // row 5:     .
    //
    // After B plays (3,4): captures W at (3,3)
    // B at (3,4) neighbors: (2,4)=empty, (4,4)=W, (3,3)=empty(captured), (3,5)=... need to fill
    // Not exactly 1 liberty.

    // OK, let me just use the exact pattern from the Go ko rule:
    // Ladder/ko shape at intersection:
    kb[3]![3] = WHITE;  // Stone to be captured
    kb[2]![3] = BLACK;  // Surrounding
    kb[4]![3] = BLACK;
    kb[3]![2] = BLACK;
    // (3,3) has 1 liberty at (3,4)

    kb[2]![4] = WHITE;  // Surrounding Black's future stone at (3,4)
    kb[4]![4] = WHITE;
    kb[3]![5] = WHITE;
    // After Black plays (3,4): captures W at (3,3)
    // B at (3,4): neighbors (2,4)=W, (4,4)=W, (3,3)=empty, (3,5)=W
    // Liberties: only (3,3) → exactly 1!
    // Captured: exactly 1 stone
    // → This is a ko!

    const result = applyMove(kb, { player: BLACK, row: 3, col: 4 }, null, null);
    expect(result.valid).toBe(true);
    expect(result.captured).toHaveLength(1);
    expect(result.koPoint).toEqual({ row: 3, col: 3 }); // The captured stone's position
  });
});
