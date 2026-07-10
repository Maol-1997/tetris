import type { CellOffset, TetrominoKind } from './tetrominoes'

export type Cell = TetrominoKind | null
export type Board = ReadonlyArray<ReadonlyArray<Cell>>

export function createEmptyBoard(rows: number, cols: number): Board {
  return Array.from({ length: rows }, () => Array<Cell>(cols).fill(null))
}

export function collides(board: Board, cells: readonly CellOffset[]): boolean {
  return cells.some(
    ({ row, col }) =>
      row < 0 ||
      row >= board.length ||
      col < 0 ||
      col >= board[0].length ||
      board[row][col] !== null,
  )
}

export function mergeCells(board: Board, cells: readonly CellOffset[], kind: TetrominoKind): Board {
  const merged = board.map((line) => [...line])
  for (const { row, col } of cells) {
    merged[row][col] = kind
  }
  return merged
}

export function clearFullLines(board: Board): { board: Board; clearedLines: number } {
  const remaining = board.filter((line) => line.some((cell) => cell === null))
  const clearedLines = board.length - remaining.length
  if (clearedLines === 0) return { board, clearedLines }
  const cols = board[0].length
  const emptyLines = createEmptyBoard(clearedLines, cols)
  return { board: [...emptyLines, ...remaining], clearedLines }
}
