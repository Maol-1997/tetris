import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  GameStatus,
  LEVELS,
  createGame,
  getLevel,
  hardDrop,
  moveLeft,
  moveRight,
  rotate,
  setSoftDrop,
  swapHeldPiece,
  update,
} from '../core/tetris'
import { attachKeyboard } from '../input/keyboard'
import { renderBoard } from '../render/board-canvas'
import { renderPiecePreview } from '../render/piece-preview'

export interface TetrisHud {
  canvasRef: RefObject<HTMLCanvasElement | null>
  previewCanvasRef: RefObject<HTMLCanvasElement | null>
  holdCanvasRef: RefObject<HTMLCanvasElement | null>
  score: number
  level: number
  status: GameStatus
}

export function useTetris(): TetrisHud {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const holdCanvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(0)
  const [status, setStatus] = useState<GameStatus>(GameStatus.Playing)

  useEffect(() => {
    const canvas = canvasRef.current
    const previewCanvas = previewCanvasRef.current
    const holdCanvas = holdCanvasRef.current
    if (!canvas || !previewCanvas || !holdCanvas) return
    const ctx = canvas.getContext('2d')
    const previewCtx = previewCanvas.getContext('2d')
    const holdCtx = holdCanvas.getContext('2d')
    if (!ctx || !previewCtx || !holdCtx) throw new Error('2D canvas context unavailable')

    let game = createGame()

    const detachKeyboard = attachKeyboard(window, {
      onMoveLeft: () => {
        game = moveLeft(game)
      },
      onMoveRight: () => {
        game = moveRight(game)
      },
      onRotate: () => {
        game = rotate(game)
      },
      onSoftDrop: (active) => {
        game = setSoftDrop(game, active)
      },
      onHardDrop: () => {
        game = hardDrop(game)
      },
      onHold: () => {
        game = swapHeldPiece(game)
      },
      onRestart: () => {
        game = createGame()
      },
    })

    let frameId = 0
    let lastFrameTime: number | null = null
    const frame = (time: number) => {
      game = update(game, lastFrameTime === null ? 0 : time - lastFrameTime)
      lastFrameTime = time
      renderBoard(ctx, game)
      const colors = LEVELS[getLevel(game)].pieceColors
      renderPiecePreview(previewCtx, game.next, colors)
      renderPiecePreview(holdCtx, game.held?.kind ?? null, colors, game.held?.rotation)
      setScore(game.score)
      setLevel(getLevel(game))
      setStatus(game.status)
      frameId = requestAnimationFrame(frame)
    }
    frameId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(frameId)
      detachKeyboard()
    }
  }, [])

  return { canvasRef, previewCanvasRef, holdCanvasRef, score, level, status }
}
