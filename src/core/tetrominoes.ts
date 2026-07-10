export const TetrominoKind = {
  I: 'I',
  O: 'O',
  T: 'T',
  S: 'S',
  Z: 'Z',
  J: 'J',
  L: 'L',
} as const
export type TetrominoKind = (typeof TetrominoKind)[keyof typeof TetrominoKind]

export const TETROMINO_KINDS: readonly TetrominoKind[] = Object.values(TetrominoKind)

export type Rotation = 0 | 1 | 2 | 3

export interface CellOffset {
  readonly row: number
  readonly col: number
}

const BASE_SHAPES: Record<TetrominoKind, readonly string[]> = {
  I: ['....', 'XXXX', '....', '....'],
  O: ['XX', 'XX'],
  T: ['.X.', 'XXX', '...'],
  S: ['.XX', 'XX.', '...'],
  Z: ['XX.', '.XX', '...'],
  J: ['X..', 'XXX', '...'],
  L: ['..X', 'XXX', '...'],
}

type Grid = readonly (readonly boolean[])[]

function parseShape(shape: readonly string[]): Grid {
  return shape.map((line) => [...line].map((char) => char === 'X'))
}

function rotateClockwise(grid: Grid): Grid {
  const size = grid.length
  return grid.map((_, row) => grid.map((__, col) => grid[size - 1 - col][row]))
}

function gridToOffsets(grid: Grid): readonly CellOffset[] {
  const offsets: CellOffset[] = []
  grid.forEach((line, row) =>
    line.forEach((filled, col) => {
      if (filled) offsets.push({ row, col })
    }),
  )
  return offsets
}

function buildRotations(shape: readonly string[]): readonly (readonly CellOffset[])[] {
  let grid = parseShape(shape)
  const rotations = [gridToOffsets(grid)]
  for (let i = 0; i < 3; i++) {
    grid = rotateClockwise(grid)
    rotations.push(gridToOffsets(grid))
  }
  return rotations
}

const OFFSETS_BY_ROTATION: Record<TetrominoKind, readonly (readonly CellOffset[])[]> = {
  I: buildRotations(BASE_SHAPES.I),
  O: buildRotations(BASE_SHAPES.O),
  T: buildRotations(BASE_SHAPES.T),
  S: buildRotations(BASE_SHAPES.S),
  Z: buildRotations(BASE_SHAPES.Z),
  J: buildRotations(BASE_SHAPES.J),
  L: buildRotations(BASE_SHAPES.L),
}

export function pieceCells(kind: TetrominoKind, rotation: Rotation): readonly CellOffset[] {
  return OFFSETS_BY_ROTATION[kind][rotation]
}

export function pieceGridSize(kind: TetrominoKind): number {
  return BASE_SHAPES[kind].length
}
