import { GameStatus, LEVELS } from './core/tetris'
import { useTetris } from './hooks/use-tetris'
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './render/board-canvas'
import { PREVIEW_SIZE } from './render/piece-preview'

function App() {
  const { canvasRef, previewCanvasRef, holdCanvasRef, score, level, status } = useTetris()

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 font-mono text-slate-100">
      <div className="flex items-start gap-6">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="rounded border border-slate-700"
        />
        <aside className="flex flex-col gap-4">
          <div className="flex items-baseline gap-3">
            <p className="text-xl">Score: {score}</p>
            <p className="text-sm text-slate-400">{LEVELS[level].dropIntervalMs}ms</p>
          </div>
          <p className="text-sm text-slate-400">Level {level + 1}</p>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-slate-400">Next</p>
            <canvas
              ref={previewCanvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              className="self-start rounded border border-slate-700"
            />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-slate-400">Hold</p>
            <canvas
              ref={holdCanvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              className="self-start rounded border border-slate-700"
            />
          </div>
          <p
            className={`text-lg text-red-400 ${status === GameStatus.GameOver ? '' : 'invisible'}`}
          >
            Game over
          </p>
        </aside>
      </div>
    </main>
  )
}

export default App
