// game-engine.ts — Pure-function Go rules engine
// Zero React imports, zero DOM access, zero side effects.
// Input → Output. Testable in Node without a browser.

// ─── Types ───────────────────────────────────────────────

export type Player = 1 | 2;
export type Board = number[][];
export type Position = { row: number; col: number };

export interface Move {
  player: Player;
  row: number;
  col: number;
}

export interface PassMove {
  player: Player;
  pass: true;
}

export interface MoveResult {
  valid: boolean;
  reason?: 'occupied' | 'suicide' | 'ko' | 'out_of_bounds' | 'game_over';
  board?: Board;
  captured?: Position[];
  koPoint?: Position | null;
}

export interface Group {
  stones: Position[];
  liberties: number;
  color: Player;
}

export interface ScoreResult {
  blackTerritory: number;
  whiteTerritory: number;
  blackCaptures: number;
  whiteCaptures: number;
  komi: number;
  blackTotal: number;
  whiteTotal: number;
  winner: 'black' | 'white';
  margin: number;
  territoryMap: number[][];
}

// ─── Constants ───────────────────────────────────────────

export const BOARD_SIZE = 9;
export const EMPTY = 0;
export const BLACK: Player = 1;
export const WHITE: Player = 2;
export const DEFAULT_KOMI = 6.5;

/** Column labels A–J (skipping I to avoid confusion with 1) */
export const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'];

// ─── Internal helpers ────────────────────────────────────

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function neighbors(row: number, col: number): Position[] {
  const result: Position[] = [];
  if (row > 0) result.push({ row: row - 1, col });
  if (row < BOARD_SIZE - 1) result.push({ row: row + 1, col });
  if (col > 0) result.push({ row, col: col - 1 });
  if (col < BOARD_SIZE - 1) result.push({ row, col: col + 1 });
  return result;
}

function cloneBoard(board: Board): Board {
  return board.map(row => [...row]);
}

function opponent(player: Player): Player {
  return player === BLACK ? WHITE : BLACK;
}

// ─── Public API ──────────────────────────────────────────

/** Create an empty 9×9 board filled with EMPTY (0). */
export function createBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(EMPTY) as number[]
  );
}

/**
 * Find the group (connected stones of same color) at the given position.
 * Uses BFS flood-fill. Returns empty group if position is empty.
 */
export function getGroup(board: Board, row: number, col: number): Group {
  const color = board[row]![col]!;
  if (color === EMPTY) {
    return { stones: [], liberties: 0, color: BLACK };
  }

  const stones: Position[] = [];
  const libertySet = new Set<string>();
  const visited = new Set<string>();
  const queue: Position[] = [{ row, col }];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const key = `${curr.row},${curr.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    stones.push(curr);

    for (const adj of neighbors(curr.row, curr.col)) {
      const adjColor = board[adj.row]![adj.col]!;
      if (adjColor === EMPTY) {
        libertySet.add(`${adj.row},${adj.col}`);
      } else if (adjColor === color && !visited.has(`${adj.row},${adj.col}`)) {
        queue.push(adj);
      }
    }
  }

  return { stones, liberties: libertySet.size, color: color as Player };
}

/**
 * Serialize board state to a string for ko comparison.
 * Two boards with identical stone positions produce identical hashes.
 */
export function hashBoard(board: Board): string {
  return board.map(row => row.join('')).join('|');
}

/**
 * Apply a move to the board with full validation.
 *
 * Validation pipeline:
 * 1. Check bounds
 * 2. Check intersection is empty
 * 3. Temporarily place stone
 * 4. Capture adjacent opponent groups with 0 liberties (opponent-first)
 * 5. Check placed stone's group — 0 liberties AND no captures? → suicide
 * 6. Check board hash against previous — match? → ko
 * 7. Return valid MoveResult
 */
export function applyMove(
  board: Board,
  move: Move,
  previousBoardHash: string | null,
  koPoint: Position | null,
): MoveResult {
  const { player, row, col } = move;

  // 1. Bounds check
  if (!inBounds(row, col)) {
    return { valid: false, reason: 'out_of_bounds' };
  }

  // 2. Occupied check
  if (board[row]![col]! !== EMPTY) {
    return { valid: false, reason: 'occupied' };
  }

  // 3. Place stone on cloned board
  const newBoard = cloneBoard(board);
  newBoard[row]![col] = player;

  // 4. Capture opponent groups with 0 liberties
  const opp = opponent(player);
  const capturedStones: Position[] = [];
  const capturedSet = new Set<string>();

  for (const adj of neighbors(row, col)) {
    if (newBoard[adj.row]![adj.col]! === opp) {
      const group = getGroup(newBoard, adj.row, adj.col);
      if (group.liberties === 0) {
        for (const stone of group.stones) {
          const key = `${stone.row},${stone.col}`;
          if (!capturedSet.has(key)) {
            capturedSet.add(key);
            capturedStones.push(stone);
          }
        }
      }
    }
  }

  // Remove captured stones
  for (const stone of capturedStones) {
    newBoard[stone.row]![stone.col] = EMPTY;
  }

  // 5. Suicide check — placed stone's group has 0 liberties AND no captures
  if (capturedStones.length === 0) {
    const myGroup = getGroup(newBoard, row, col);
    if (myGroup.liberties === 0) {
      return { valid: false, reason: 'suicide' };
    }
  }

  // 6. Ko check — board state matches previous
  const newHash = hashBoard(newBoard);
  if (previousBoardHash !== null && newHash === previousBoardHash) {
    return { valid: false, reason: 'ko' };
  }

  // Also check simple ko point (faster path for common case)
  if (koPoint && koPoint.row === row && koPoint.col === col) {
    return { valid: false, reason: 'ko' };
  }

  // Determine new ko point: single stone captures single stone → potential ko
  let newKoPoint: Position | null = null;
  if (capturedStones.length === 1) {
    const myGroup = getGroup(newBoard, row, col);
    if (myGroup.stones.length === 1 && myGroup.liberties === 1) {
      newKoPoint = capturedStones[0]!;
    }
  }

  return {
    valid: true,
    board: newBoard,
    captured: capturedStones,
    koPoint: newKoPoint,
  };
}

/**
 * Calculate the final score using Japanese rules.
 *
 * Score = territory (surrounded empty intersections)
 *       + captures (prisoners taken during game)
 *       + komi (White's compensation, default 6.5)
 *
 * Territory detection via flood-fill: an empty region belongs to a color
 * if it borders ONLY stones of that color. If it borders both, it's neutral.
 */
export function calculateScore(
  board: Board,
  capturedByBlack: number,
  capturedByWhite: number,
  komi: number = DEFAULT_KOMI,
): ScoreResult {
  // territoryMap: 0 = neutral/stone, 1 = black territory, 2 = white territory
  const territoryMap: number[][] = Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(EMPTY) as number[]
  );

  const visited = new Set<string>();
  let blackTerritory = 0;
  let whiteTerritory = 0;

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r]![c]! !== EMPTY || visited.has(`${r},${c}`)) continue;

      // Flood-fill empty region
      const emptyPoints: Position[] = [];
      const borders = new Set<number>();
      const queue: Position[] = [{ row: r, col: c }];

      while (queue.length > 0) {
        const curr = queue.shift()!;
        const key = `${curr.row},${curr.col}`;
        if (visited.has(key)) continue;
        visited.add(key);
        emptyPoints.push(curr);

        for (const adj of neighbors(curr.row, curr.col)) {
          const adjColor = board[adj.row]![adj.col]!;
          if (adjColor === EMPTY) {
            if (!visited.has(`${adj.row},${adj.col}`)) {
              queue.push(adj);
            }
          } else {
            borders.add(adjColor);
          }
        }
      }

      // Territory belongs to a color only if bordered by that color exclusively
      if (borders.size === 1) {
        const owner = borders.values().next().value as number;
        for (const pt of emptyPoints) {
          territoryMap[pt.row]![pt.col] = owner;
        }
        if (owner === BLACK) {
          blackTerritory += emptyPoints.length;
        } else {
          whiteTerritory += emptyPoints.length;
        }
      }
    }
  }

  const blackTotal = blackTerritory + capturedByBlack;
  const whiteTotal = whiteTerritory + capturedByWhite + komi;

  return {
    blackTerritory,
    whiteTerritory,
    blackCaptures: capturedByBlack,
    whiteCaptures: capturedByWhite,
    komi,
    blackTotal,
    whiteTotal,
    winner: blackTotal > whiteTotal ? 'black' : 'white',
    margin: Math.abs(blackTotal - whiteTotal),
    territoryMap,
  };
}

/**
 * Convert board indices to human-readable coordinate (e.g., (0, 0) → "A1").
 * Row 0 = bottom of board (row 1), columns skip I.
 */
export function toCoordinate(row: number, col: number): string {
  if (!inBounds(row, col)) {
    throw new RangeError(`toCoordinate: (${row}, ${col}) is out of bounds`);
  }
  const colLetter = COLUMNS[col];
  const rowNum = BOARD_SIZE - row;
  return `${colLetter}${rowNum}`;
}

/**
 * Convert human-readable coordinate to board indices (e.g., "C3" → { row: 6, col: 2 }).
 */
export function fromCoordinate(coord: string): Position {
  if (!coord || coord.length < 2) {
    throw new RangeError(`fromCoordinate: invalid coordinate "${coord}"`);
  }
  const colLetter = coord[0]!.toUpperCase();
  const col = COLUMNS.indexOf(colLetter);
  if (col === -1) {
    throw new RangeError(`fromCoordinate: unknown column "${colLetter}"`);
  }
  const rowNum = parseInt(coord.slice(1), 10);
  if (isNaN(rowNum) || rowNum < 1 || rowNum > BOARD_SIZE) {
    throw new RangeError(`fromCoordinate: invalid row in "${coord}"`);
  }
  const row = BOARD_SIZE - rowNum;
  return { row, col };
}
