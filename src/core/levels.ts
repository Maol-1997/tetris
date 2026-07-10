import { TetrominoKind } from './tetrominoes'

export interface Level {
  readonly dropIntervalMs: number
  readonly pieceColors: Record<TetrominoKind, string>
}

export const POINTS_PER_LEVEL = 200

export const LEVELS: readonly Level[] = [
  {
    dropIntervalMs: 500,
    pieceColors: {
      [TetrominoKind.I]: '#22d3ee',
      [TetrominoKind.O]: '#facc15',
      [TetrominoKind.T]: '#c084fc',
      [TetrominoKind.S]: '#4ade80',
      [TetrominoKind.Z]: '#f87171',
      [TetrominoKind.J]: '#60a5fa',
      [TetrominoKind.L]: '#fb923c',
    },
  },
  {
    dropIntervalMs: 400,
    pieceColors: {
      [TetrominoKind.I]: '#2dd4bf',
      [TetrominoKind.O]: '#fbbf24',
      [TetrominoKind.T]: '#f472b6',
      [TetrominoKind.S]: '#a3e635',
      [TetrominoKind.Z]: '#fb7185',
      [TetrominoKind.J]: '#818cf8',
      [TetrominoKind.L]: '#f97316',
    },
  },
  {
    dropIntervalMs: 320,
    pieceColors: {
      [TetrominoKind.I]: '#67e8f9',
      [TetrominoKind.O]: '#fde047',
      [TetrominoKind.T]: '#e879f9',
      [TetrominoKind.S]: '#34d399',
      [TetrominoKind.Z]: '#ef4444',
      [TetrominoKind.J]: '#38bdf8',
      [TetrominoKind.L]: '#fdba74',
    },
  },
]

export function levelForScore(score: number): number {
  return Math.min(Math.floor(score / POINTS_PER_LEVEL), LEVELS.length - 1)
}
