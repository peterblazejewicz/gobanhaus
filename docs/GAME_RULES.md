# 碁盤ハウス gobanhaus — Go Rules Reference

**For contributors who may not know Go.** This document explains every rule the game engine must implement. No prior knowledge assumed.

---

## What is Go?

Go is a two-player board game played on a grid of intersecting lines. Players alternate placing black and white stones on the intersections, aiming to surround more empty territory than their opponent. Despite rules that fit on one page, Go is the deepest strategy game ever created — more possible positions than atoms in the observable universe.

碁盤ハウス implements Go on a **9×9 board** (the smallest standard size, ideal for beginners and quick games).

---

## The Board

```
   A   B   C   D   E   F   G   H   J
9  ┌───┬───┬───┬───┬───┬───┬───┬───┐
   │   │   │   │   │   │   │   │   │
8  ├───┼───┼───┼───┼───┼───┼───┼───┤
   │   │   │   │   │   │   │   │   │
7  ├───┼───┼───●───┼───┼───●───┼───┤
   │   │   │   │   │   │   │   │   │
6  ├───┼───┼───┼───┼───┼───┼───┼───┤
   │   │   │   │   │   │   │   │   │
5  ├───┼───┼───┼───●───┼───┼───┼───┤
   │   │   │   │   │   │   │   │   │
4  ├───┼───┼───┼───┼───┼───┼───┼───┤
   │   │   │   │   │   │   │   │   │
3  ├───┼───┼───●───┼───┼───●───┼───┤
   │   │   │   │   │   │   │   │   │
2  ├───┼───┼───┼───┼───┼───┼───┼───┤
   │   │   │   │   │   │   │   │   │
1  └───┴───┴───┴───┴───┴───┴───┴───┘
```

- **9 horizontal lines × 9 vertical lines** = 81 intersections
- Columns labeled **A through J** (letter I is skipped to avoid confusion with 1)
- Rows labeled **1 (bottom) through 9 (top)**
- The ● marks are **star points** (hoshi) — reference markers at (3,3), (3,7), (5,5), (7,3), (7,7)
- Stones are placed on **intersections**, not in the squares between lines

---

## Basic Play

1. **Black plays first.** Players alternate turns.
2. On your turn, place **one stone** on any empty intersection. OR **pass** (skip your turn).
3. Once placed, **stones never move.** They stay until captured or the game ends.
4. The game ends when **both players pass consecutively.**

---

## Liberties

A **liberty** is an empty intersection directly adjacent to a stone — up, down, left, or right (NOT diagonal).

```
        ○           A stone in the center has 4 liberties (marked ·)
      · ● ·
        ·

      ● ·           A stone on the edge has 3 liberties
      · ·

      ● ·           A stone in the corner has 2 liberties
      ·
```

When same-colored stones are connected orthogonally, they form a **group** and share liberties:

```
      · ·           Two connected black stones
      ● ●           They share 6 liberties (not 8 — the connection
      · · ·         point between them is NOT a liberty)
```

---

## Capture

When every liberty of a stone or group is occupied by the opponent, that stone or group is **captured** — removed from the board and kept as prisoners.

```
Before:              After Black plays at ×:
   ○ ○                  ○ ○
 ○ ● ·    →          ○ · ●     White stone captured!
   ○                    ○       (● = the capturing stone)
   
   × = the key move
```

**Critical rule:** When you place a stone, check the **opponent's** groups first. Remove any opponent groups with zero liberties. THEN check your own stone's group. This means a move that looks suicidal can be legal if it captures first.

```
   ○ ●                ○ ●
 ● · ○    →  Black   ● ● ·     Black plays at ·, captures the white
   ○ ●      plays       ●      stone, and now has liberties from
                                the removed stone's position
```

---

## Suicide Rule

**You cannot play a stone that would leave your own group with zero liberties** — UNLESS that move captures opponent stones first (giving your group the captured positions as liberties).

```
   ○                  
 ○ · ○     Black CANNOT play at · because the black stone
   ○       would have zero liberties and no captures result.
           This is an illegal move (suicide).
```

---

## Ko Rule

A **ko** is a situation where two players could endlessly capture and recapture a single stone:

```
   ○ ● ·              ○ · ●           ○ ● ·
 ○ · ○ ●   White    ○ ○ · ●   Black  ○ · ○ ●  ...forever
   ○ ● ·   captures   ○ ● ·   captures  ○ ● ·
```

The **ko rule** prevents this: after a ko capture, the opponent **cannot immediately recapture**. They must play elsewhere first (a "ko threat"), and only then can they retake.

**Implementation:** After each move, if the resulting board state is identical to the state BEFORE the opponent's last move, the move is illegal. Mark the forbidden intersection so the UI can display it.

---

## Scoring

When both players pass, the game is over. Score is calculated:

**Territory scoring (Japanese rules, used in 碁盤ハウス):**

```
Player's score = empty intersections surrounded by that player
               + enemy stones captured during the game
               + (if White) komi
```

**Territory detection:** An empty region of connected intersections belongs to a color if it is adjacent ONLY to stones of that color. If adjacent to both colors, it is neutral (no one's territory).

```
   ● ● ● ○ ○ ○
   ● · · ○ · ○     Left empty area = Black territory (2 points)
   ● ● ● ○ · ○     Right empty area = White territory (3 points)
             ○ ○
```

**Komi:** White receives **6.5 points** of compensation for Black's advantage of playing first. The half-point ensures there are no ties.

---

## Dead Stones (Simplified)

At game end, some groups on the board are technically "dead" — they cannot form two eyes and would be captured if play continued. In 碁盤ハウス v1.0, scoring treats the board as-is. In v1.1, players can click groups to mark them as dead before final scoring.

---

## Two Eyes = Life

This is the most important concept in Go. A group is **alive** (can never be captured) if it has **two separate internal empty spaces (eyes)**:

```
   ● ● ● ●
   ● · ● · ●       This group has two eyes (the · spaces).
   ● ● ● ● ●       The opponent can never fill both simultaneously
                     without committing suicide. The group lives forever.
```

A group with only one eye (or none) will eventually be captured.

---

## Coordinate System in Code

```
board[row][col]

row 0 = board row 1 (bottom)
row 8 = board row 9 (top)
col 0 = column A (left)
col 8 = column J (right)

Orthogonal neighbors of (row, col):
  up:    (row+1, col)
  down:  (row-1, col)
  left:  (row, col-1)
  right: (row, col+1)

Check bounds: 0 ≤ row ≤ 8 and 0 ≤ col ≤ 8
```

---

## Test Scenarios for Contributors

If you're working on the game engine, these are the critical scenarios to verify:

1. **Simple capture:** Surround a single stone → it's removed
2. **Group capture:** Surround a connected group → all stones removed
3. **Multi-group capture:** One move captures two separate groups
4. **Capture-then-survive:** A move appears suicidal but captures first, gaining liberties
5. **Suicide rejection:** A move into a position with zero liberties and no captures → rejected
6. **Ko rejection:** Immediate recapture after ko → rejected
7. **Ko allowed after intervening move:** Play elsewhere, then recapture → allowed
8. **Edge/corner captures:** Groups against the board edge with fewer liberties
9. **Territory counting:** Empty regions adjacent to only one color
10. **Neutral territory:** Empty regions adjacent to both colors → no one's territory
11. **Komi application:** White gets 6.5 added to score

---

*"The rules of Go fit on one page. The strategies fill libraries. The code should be closer to the rules than the strategies." — 碁盤ハウス*
