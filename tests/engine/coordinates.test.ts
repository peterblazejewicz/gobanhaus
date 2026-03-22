import { describe, it, expect } from 'vitest';
import { toCoordinate, fromCoordinate, COLUMNS } from '@/lib/game-engine';

describe('coordinate conversion', () => {
  it('converts (0, 0) to A9 (top-left)', () => {
    expect(toCoordinate(0, 0)).toBe('A9');
  });

  it('converts (8, 8) to J1 (bottom-right)', () => {
    expect(toCoordinate(8, 8)).toBe('J1');
  });

  it('converts (8, 0) to A1 (bottom-left)', () => {
    expect(toCoordinate(8, 0)).toBe('A1');
  });

  it('skips I in column labels', () => {
    expect(COLUMNS).not.toContain('I');
    expect(COLUMNS[7]).toBe('H');
    expect(COLUMNS[8]).toBe('J');
  });

  it('roundtrips toCoordinate → fromCoordinate', () => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const coord = toCoordinate(r, c);
        const pos = fromCoordinate(coord);
        expect(pos).toEqual({ row: r, col: c });
      }
    }
  });

  it('parses coordinate string correctly', () => {
    expect(fromCoordinate('C3')).toEqual({ row: 6, col: 2 });
    expect(fromCoordinate('E5')).toEqual({ row: 4, col: 4 });
  });
});
