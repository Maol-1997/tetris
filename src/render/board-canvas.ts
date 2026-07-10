import {
  BOARD_COLS,
  BOARD_ROWS,
  LEVELS,
  getActiveCells,
  getGhostCells,
  getLevel,
  type GameState,
  type Level,
} from '../core/tetris'

export const CELL_SIZE = 28
export const CANVAS_WIDTH = BOARD_COLS * CELL_SIZE
export const CANVAS_HEIGHT = BOARD_ROWS * CELL_SIZE

export const BOARD_BACKGROUND = '#0f172a'
const GRID_LINE_COLOR = 'rgba(148, 163, 184, 0.12)'
const CELL_INSET = 1
const GHOST_ALPHA = 0.25

export type PieceColors = Level['pieceColors']

function drawCell(ctx: CanvasRenderingContext2D, row: number, col: number, color: string): void {
  ctx.fillStyle = color
  ctx.fillRect(
    col * CELL_SIZE + CELL_INSET,
    row * CELL_SIZE + CELL_INSET,
    CELL_SIZE - CELL_INSET * 2,
    CELL_SIZE - CELL_INSET * 2,
  )
}

function drawGrid(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = GRID_LINE_COLOR
  ctx.lineWidth = 1
  for (let col = 1; col < BOARD_COLS; col++) {
    ctx.beginPath()
    ctx.moveTo(col * CELL_SIZE, 0)
    ctx.lineTo(col * CELL_SIZE, CANVAS_HEIGHT)
    ctx.stroke()
  }
  for (let row = 1; row < BOARD_ROWS; row++) {
    ctx.beginPath()
    ctx.moveTo(0, row * CELL_SIZE)
    ctx.lineTo(CANVAS_WIDTH, row * CELL_SIZE)
    ctx.stroke()
  }
}

export function renderBoard(ctx: CanvasRenderingContext2D, state: GameState): void {
  const colors = LEVELS[getLevel(state)].pieceColors
  ctx.fillStyle = BOARD_BACKGROUND
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
  drawGrid(ctx)
  state.board.forEach((line, row) =>
    line.forEach((cell, col) => {
      if (cell !== null) drawCell(ctx, row, col, colors[cell])
    }),
  )
  ctx.globalAlpha = GHOST_ALPHA
  for (const { row, col } of getGhostCells(state)) {
    drawCell(ctx, row, col, colors[state.active.kind])
  }
  ctx.globalAlpha = 1
  for (const { row, col } of getActiveCells(state)) {
    drawCell(ctx, row, col, colors[state.active.kind])
  }
}
