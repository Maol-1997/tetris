import {
  TETROMINO_KINDS,
  TetrominoKind,
  pieceCells,
  pieceGridSize,
  type CellOffset,
  type Rotation,
} from './tetrominoes'
import { clearFullLines, collides, createEmptyBoard, mergeCells, type Board, type Cell } from './board'
import { LEVELS, POINTS_PER_LEVEL, levelForScore, type Level } from './levels'

export const BOARD_COLS = 10
export const BOARD_ROWS = 20
export const SOFT_DROP_INTERVAL_MS = 50
export const POINTS_PER_LINE = 100
// 0 first so an unobstructed rotation never shifts; ±2 covers the I piece against a wall.
const WALL_KICK_OFFSETS = [0, -1, 1, -2, 2] as const

export { LEVELS, POINTS_PER_LEVEL, TetrominoKind }
export type { Board, Cell, CellOffset, Level }

export const GameStatus = {
  Playing: 'playing',
  GameOver: 'game-over',
} as const
export type GameStatus = (typeof GameStatus)[keyof typeof GameStatus]

export interface ActivePiece {
  readonly kind: TetrominoKind
  readonly rotation: Rotation
  readonly row: number
  readonly col: number
}

export interface HeldPiece {
  readonly kind: TetrominoKind
  readonly rotation: Rotation
}

export interface GameState {
  readonly board: Board
  readonly active: ActivePiece
  readonly next: TetrominoKind
  readonly held: HeldPiece | null
  readonly score: number
  readonly status: GameStatus
  readonly softDropping: boolean
  readonly dropTimerMs: number
  readonly random: () => number
}

function pieceAbsoluteCells(piece: ActivePiece): readonly CellOffset[] {
  return pieceCells(piece.kind, piece.rotation).map((offset) => ({
    row: piece.row + offset.row,
    col: piece.col + offset.col,
  }))
}

export function getActiveCells(state: GameState): readonly CellOffset[] {
  return pieceAbsoluteCells(state.active)
}

function randomKind(random: () => number): TetrominoKind {
  return TETROMINO_KINDS[Math.floor(random() * TETROMINO_KINDS.length)]
}

function spawnPiece(kind: TetrominoKind): ActivePiece {
  const col = Math.floor((BOARD_COLS - pieceGridSize(kind)) / 2)
  return { kind, rotation: 0, row: 0, col }
}

export function createGame(random: () => number = Math.random): GameState {
  return {
    board: createEmptyBoard(BOARD_ROWS, BOARD_COLS),
    active: spawnPiece(randomKind(random)),
    next: randomKind(random),
    held: null,
    score: 0,
    status: GameStatus.Playing,
    softDropping: false,
    dropTimerMs: 0,
    random,
  }
}

function tryMove(state: GameState, deltaRow: number, deltaCol: number): GameState | null {
  const moved: ActivePiece = {
    ...state.active,
    row: state.active.row + deltaRow,
    col: state.active.col + deltaCol,
  }
  if (collides(state.board, pieceAbsoluteCells(moved))) return null
  return { ...state, active: moved }
}

function lockActivePiece(state: GameState): GameState {
  const merged = mergeCells(state.board, pieceAbsoluteCells(state.active), state.active.kind)
  const { board, clearedLines } = clearFullLines(merged)
  const nextPiece = spawnPiece(state.next)
  const blocked = collides(board, pieceAbsoluteCells(nextPiece))
  return {
    ...state,
    board,
    active: nextPiece,
    next: randomKind(state.random),
    score: state.score + clearedLines * POINTS_PER_LINE,
    status: blocked ? GameStatus.GameOver : state.status,
  }
}

function stepDown(state: GameState): GameState {
  return tryMove(state, 1, 0) ?? lockActivePiece(state)
}

export function getLevel(state: GameState): number {
  return levelForScore(state.score)
}

export function getDropIntervalMs(state: GameState): number {
  return state.softDropping ? SOFT_DROP_INTERVAL_MS : LEVELS[getLevel(state)].dropIntervalMs
}

export function update(state: GameState, deltaMs: number): GameState {
  if (state.status !== GameStatus.Playing) return state
  let timer = state.dropTimerMs + deltaMs
  let next = state
  let interval = getDropIntervalMs(next)
  while (timer >= interval && next.status === GameStatus.Playing) {
    timer -= interval
    next = stepDown(next)
    interval = getDropIntervalMs(next)
  }
  return { ...next, dropTimerMs: timer }
}

export function moveLeft(state: GameState): GameState {
  if (state.status !== GameStatus.Playing) return state
  return tryMove(state, 0, -1) ?? state
}

export function moveRight(state: GameState): GameState {
  if (state.status !== GameStatus.Playing) return state
  return tryMove(state, 0, 1) ?? state
}

export function rotate(state: GameState): GameState {
  if (state.status !== GameStatus.Playing) return state
  const rotation = ((state.active.rotation + 1) % 4) as Rotation
  for (const kickOffset of WALL_KICK_OFFSETS) {
    const rotated: ActivePiece = {
      ...state.active,
      rotation,
      col: state.active.col + kickOffset,
    }
    if (!collides(state.board, pieceAbsoluteCells(rotated))) {
      return { ...state, active: rotated }
    }
  }
  return state
}

export function setSoftDrop(state: GameState, active: boolean): GameState {
  if (state.status !== GameStatus.Playing || state.softDropping === active) return state
  // Reset the timer so time accumulated at the slow interval cannot
  // burst-drop several rows the instant the fast interval kicks in.
  return { ...state, softDropping: active, dropTimerMs: 0 }
}

export function getGhostRow(state: GameState): number {
  let ghost = state.active
  let below = { ...ghost, row: ghost.row + 1 }
  while (!collides(state.board, pieceAbsoluteCells(below))) {
    ghost = below
    below = { ...ghost, row: ghost.row + 1 }
  }
  return ghost.row
}

export function swapHeldPiece(state: GameState): GameState {
  if (state.status !== GameStatus.Playing) return state
  const incoming: HeldPiece = state.held ?? { kind: randomKind(state.random), rotation: 0 }
  for (const kickOffset of WALL_KICK_OFFSETS) {
    const candidate: ActivePiece = {
      ...incoming,
      row: state.active.row,
      col: state.active.col + kickOffset,
    }
    if (!collides(state.board, pieceAbsoluteCells(candidate))) {
      return {
        ...state,
        active: candidate,
        held: { kind: state.active.kind, rotation: state.active.rotation },
      }
    }
  }
  return state
}

export function getGhostCells(state: GameState): readonly CellOffset[] {
  return pieceAbsoluteCells({ ...state.active, row: getGhostRow(state) })
}

export function hardDrop(state: GameState): GameState {
  if (state.status !== GameStatus.Playing) return state
  const dropped: GameState = {
    ...state,
    active: { ...state.active, row: getGhostRow(state) },
  }
  return { ...lockActivePiece(dropped), dropTimerMs: 0 }
}
