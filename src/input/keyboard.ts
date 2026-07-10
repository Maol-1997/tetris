export interface KeyboardHandlers {
  onMoveLeft(): void
  onMoveRight(): void
  onRotate(): void
  onSoftDrop(active: boolean): void
  onHardDrop(): void
  onHold(): void
  onRestart(): void
}

export function attachKeyboard(target: Window, handlers: KeyboardHandlers): () => void {
  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowLeft':
        handlers.onMoveLeft()
        break
      case 'ArrowRight':
        handlers.onMoveRight()
        break
      case 'ArrowUp':
        if (!event.repeat) handlers.onRotate()
        break
      case 'ArrowDown':
        handlers.onSoftDrop(true)
        break
      case ' ':
        if (!event.repeat) handlers.onHardDrop()
        break
      case 'x':
      case 'X':
        if (!event.repeat) handlers.onHold()
        break
      case 'r':
      case 'R':
        if (!event.repeat) handlers.onRestart()
        break
      default:
        return
    }
    event.preventDefault()
  }

  const handleKeyUp = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') handlers.onSoftDrop(false)
  }

  target.addEventListener('keydown', handleKeyDown)
  target.addEventListener('keyup', handleKeyUp)
  return () => {
    target.removeEventListener('keydown', handleKeyDown)
    target.removeEventListener('keyup', handleKeyUp)
  }
}
