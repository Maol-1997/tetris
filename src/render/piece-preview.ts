import { pieceCells, type Rotation, type TetrominoKind } from '../core/tetrominoes'
import { BOARD_BACKGROUND, type PieceColors } from './board-canvas'

export const PREVIEW_CELL_SIZE = 20
export const PREVIEW_GRID_CELLS = 4
export const PREVIEW_SIZE = PREVIEW_CELL_SIZE * PREVIEW_GRID_CELLS

const CELL_INSET = 1

export function renderPiecePreview(
  ctx: CanvasRenderingContext2D,
  kind: TetrominoKind | null,
  colors: PieceColors,
  rotation: Rotation = 0,
): void {
  ctx.fillStyle = BOARD_BACKGROUND
  ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE)
  if (kind === null) return

  const cells = pieceCells(kind, rotation)
  const rows = cells.map((cell) => cell.row)
  const cols = cells.map((cell) => cell.col)
  const shiftRow = (PREVIEW_GRID_CELLS - (Math.max(...rows) - Math.min(...rows) + 1)) / 2 - Math.min(...rows)
  const shiftCol = (PREVIEW_GRID_CELLS - (Math.max(...cols) - Math.min(...cols) + 1)) / 2 - Math.min(...cols)

  ctx.fillStyle = colors[kind]
  for (const { row, col } of cells) {
    ctx.fillRect(
      (col + shiftCol) * PREVIEW_CELL_SIZE + CELL_INSET,
      (row + shiftRow) * PREVIEW_CELL_SIZE + CELL_INSET,
      PREVIEW_CELL_SIZE - CELL_INSET * 2,
      PREVIEW_CELL_SIZE - CELL_INSET * 2,
    )
  }
}
