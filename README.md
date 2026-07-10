# Tetris

A simple canvas Tetris built with React, TypeScript and Tailwind on Vite.

## Running

```bash
bun install
bun run dev
```

Then open http://localhost:5173.

## Controls

| Key     | Action                                     |
| ------- | ------------------------------------------ |
| ← / →   | Move the piece horizontally                |
| ↑       | Rotate (with wall kicks)                   |
| ↓       | Soft drop (hold for fast fall)             |
| Space   | Hard drop to the precomputed landing spot  |
| X       | Hold: swap the falling piece with the box  |
| R       | Restart the game                           |

## Gameplay

- Each cleared line is worth 100 points.
- Every 200 points advances one level: pieces fall faster and the whole
  board switches to that level's color palette (stacked pieces included).
- A translucent ghost shows where the current piece would land.
- The Next box previews the upcoming piece; the Hold box stores a piece
  (with its rotation) that you can swap back in at any time.

## Architecture

- `src/core/` — pure TypeScript game logic: board rules, tick-driven
  gravity, scoring and the level table. No DOM, framework or I/O
  imports; it can be run from a bare script.
- `src/render/` — canvas adapters that draw core state (board, piece
  previews).
- `src/input/` — keyboard adapter that maps key events to core calls.
- `src/hooks/use-tetris.ts` — the single React seam: owns the game
  instance, the input wiring and the requestAnimationFrame loop.
- `src/App.tsx` — composition and HUD (score, speed, level, next, hold).

## Scripts

```bash
bun run dev      # dev server with HMR
bun run build    # type-check and production build
bun run lint     # oxlint
```
