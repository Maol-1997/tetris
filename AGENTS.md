# Prototypes

Fast-iteration repo for small interactive prototypes. Strict TypeScript.

## Architecture

- Core logic is plain TypeScript with no framework, DOM, or I/O imports.
  It owns state and rules and exposes them through explicit functions;
  outer layers call into it, never the reverse. Anything in core must be
  importable and runnable from a bare script.
- Let the problem pick the core's shape: entity-driven (units with their
  own behavior, a board, legal moves) or tick-driven (an `update(dt)` that
  advances state and reports what changed). Don't force one shape onto the
  other kind of problem.
- Rendering, input, and platform APIs live in thin adapter modules at the
  edges: they translate events into core calls and core state into output.
  Swapping the presentation layer must never require touching core.
- One module per concern. When a file picks up a second responsibility,
  split it.

## Code conventions

- Tunables (speeds, sizes, dimensions, timings) are named constants at the
  top of the module that owns them — iteration here means adjusting values
  constantly.
- Prefer `as const` objects over TypeScript `enum`; derive the type from
  the object so values and type stay in sync:

  ```typescript
  const Direction = { Up: 'up', Down: 'down', Left: 'left', Right: 'right' } as const
  type Direction = (typeof Direction)[keyof typeof Direction]
  ```

- Descriptive names over abbreviations: `gridRow`, not `gr`; `deltaCol`,
  not `dc`. Universal domain shorthand stays (`x`/`y` for pixels, `i` for
  a tiny loop index).
- Filenames are kebab-case (`game-board.tsx`, `use-tetris.ts`); `App.tsx`
  is the one exception. Exported symbols keep their PascalCase/camelCase.
- Errors fail loud: `throw` or log them visibly. Never swallow a failure
  in an empty `catch` or a silent fallback.
- Default to zero comments. Write one only where the bare code would read
  as black magic — a value, guard, or step whose reason cannot be
  recovered from the code itself and that a reader might "fix" into a
  bug. It states the *why* (constraint, bug avoided, tradeoff), never the
  *what* or *how*. Before commenting, make the code express it instead: a
  better name or an extracted constant beats a comment. Never write file
  headers, section labels, or doc comments that restate a signature or
  type. Comments are written in English, regardless of the language the
  request was made in.

## React

- These rules apply when the deliverable is a web app.
- React is the shell; pick the board's render technology by how state
  changes: DOM elements for discrete, event-driven updates (turn-based
  boards), a `<canvas>` for continuous motion or many cells changing per
  frame.
- Turn-based (DOM) games need no effects, timers, or custom hooks: the
  immutable core state lives directly in React state and event handlers
  replace it through core functions (`setGame(dropToken(game, column))`).
- Real-time (canvas) games put all imperative wiring in one custom hook
  (`hooks/use-<game>.ts`): a single `useEffect` owns the game instance,
  the input adapters, and the `requestAnimationFrame` loop, and cleans all
  of it up on unmount. No extra effects, no `setInterval`/`setTimeout` —
  time is driven from the rAF loop.
- In real-time games the game state never enters React state. React state
  holds only the HUD values the page displays (score, status), set from
  the loop; same-value bail-out keeps renders down to actual changes.
- Components stay declarative: read props, render. Any adapters under
  `input/` and `render/` stay framework-free plain TypeScript; only the
  hook knows both worlds.
- Layout: `core/` (rules) · `input/`, `render/` (adapters, real-time
  games) · `hooks/` (the React seam, real-time games) · `components/`
  (presentational) · `App.tsx` (composition).

## Console

- When the deliverable is a terminal game, the shell is `cli.ts` at the
  project root, run with `bun cli.ts`. It only composes: it wires stdin
  to core calls and prints what the renderer returns. None of the React
  rules apply.
- Text rendering is an adapter like any other: a pure
  `render/board-text.ts` that maps core state to a string. It does not
  print; only `cli.ts` touches stdout.
- Turn-based games read one line per move (`for await (const line of
  console)`) and reprint after every state change. Invalid input is
  already a core no-op — just reprint.
- Real-time games redraw on an interval: clear with ANSI escapes
  (`\x1b[2J\x1b[H`), print the frame, and read keys from stdin in raw
  mode (`process.stdin.setRawMode(true)`).

## Workflow

- Keep changes scoped to the request. No speculative features and no
  drive-by refactors — small focused diffs keep iteration fast.
- When a request allows more than one reasonable design, list the options
  (one line each) with a recommendation and wait for a decision before
  implementing.
- The project must build and run after every change — verify before moving
  on.
- No new dependencies without sign-off.
- No tests or docs unless requested — but core must always stay importable
  in isolation, so tests can be added at any moment.
- Keep responses brief: what changed and how to verify it.
