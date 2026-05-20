import { useState, useEffect, useCallback, useRef } from 'react'
import { useStore } from '../store/useStore.js'
import {
  createGrid, selectTile, getSelectedTiles, areAdjacent,
  swapTiles, findMatches, applyMatches, dropTiles,
  calculateScore, GAME_DURATION
} from '../games/tilMatchLogic.js'
import styles from './TileMatchGame.module.css'

export default function TileMatchGame({ onBack }) {
  const [grid, setGrid]           = useState(() => createGrid())
  const [score, setScore]         = useState(0)
  const [combo, setCombo]         = useState(0)
  const [timeLeft, setTimeLeft]   = useState(GAME_DURATION)
  const [phase, setPhase]         = useState('playing') // playing | over
  const [newBadge, setNewBadge]   = useState(null)
  const [showCombo, setShowCombo] = useState(false)
  const maxCombo = useRef(0)
  const store = useStore()

  // Timer
  useEffect(() => {
    if (phase !== 'playing') return
    if (timeLeft <= 0) { endGame(); return }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, phase])

  const endGame = useCallback(() => {
    setPhase('over')
    store.updateScore('tilematch', score)
    store.addXP(Math.floor(score / 10))
    store.checkAndUnlockBadges('tilematch', score, maxCombo.current, 0, timeLeft)
    const prevBadges = store.badges
    setTimeout(() => {
      const curr = useStore.getState().badges
      const gained = curr.find(b => !prevBadges.includes(b))
      if (gained) setNewBadge(store.allBadges.find(b => b.id === gained))
    }, 300)
    store.persist?.()
  }, [score, timeLeft, store])

  // Process matches after swap
  const processMatches = useCallback((g, currentCombo) => {
    const matched = findMatches(g)
    if (matched.size === 0) { setCombo(0); return }
    const newCombo = currentCombo + 1
    setCombo(newCombo)
    if (newCombo > maxCombo.current) maxCombo.current = newCombo
    if (newCombo >= 2) setShowCombo(true)
    const pts = calculateScore(matched.size, newCombo)
    setScore(p => p + pts)
    const withMatched = applyMatches(g, matched)
    setTimeout(() => {
      const dropped = dropTiles(withMatched)
      setGrid(dropped)
      setTimeout(() => processMatches(dropped, newCombo), 300)
    }, 300)
    setTimeout(() => setShowCombo(false), 800)
  }, [])

  const handleTileClick = (row, col) => {
    if (phase !== 'playing') return
    const newGrid = selectTile(grid, row, col)
    const selected = getSelectedTiles(newGrid)
    if (selected.length === 2) {
      const [a, b] = selected
      if (areAdjacent(a, b)) {
        const swapped = swapTiles(newGrid, a, b)
        setGrid(swapped)
        processMatches(swapped, combo)
      } else {
        // Deselect all
        setGrid(grid.map(r => r.map(t => ({ ...t, selected: false }))))
      }
    } else {
      setGrid(newGrid)
    }
  }

  const restart = () => {
    setGrid(createGrid())
    setScore(0)
    setCombo(0)
    setTimeLeft(GAME_DURATION)
    setPhase('playing')
    setNewBadge(null)
    maxCombo.current = 0
  }

  const timerPct = (timeLeft / GAME_DURATION) * 100
  const timerColor = timeLeft > 30 ? 'var(--green)' : timeLeft > 10 ? 'var(--accent)' : 'var(--accent2)'

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className="btn-ghost" onClick={onBack}>← Back</button>
        <h1 className={styles.title}>🧩 Tile Match</h1>
        <div className={styles.scoreBox}>Score: <span>{score}</span></div>
      </header>

      <div className={styles.statusBar}>
        <div className={styles.timerWrap}>
          <span className={styles.timerLabel}>⏱ {timeLeft}s</span>
          <div className={styles.timerBg}>
            <div className={styles.timerFill} style={{ width: `${timerPct}%`, background: timerColor }} />
          </div>
        </div>
        {combo >= 2 && showCombo && (
          <div className={styles.comboAlert}>🔥 {combo}x COMBO!</div>
        )}
      </div>

      <div className={styles.gridWrap}>
        <div className={styles.grid}>
          {grid.flat().map(tile => (
            <button
              key={tile.id}
              className={`${styles.tile} ${tile.selected ? styles.selected : ''} ${tile.matched ? styles.matched : ''}`}
              onClick={() => handleTileClick(tile.row, tile.col)}
              disabled={tile.matched}
            >
              {tile.matched ? '' : tile.type}
            </button>
          ))}
        </div>
      </div>

      {phase === 'over' && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.modalEmoji}>🎉</div>
            <h2>Game Over!</h2>
            <div className={styles.finalScore}>{score} pts</div>
            {newBadge && (
              <div className={styles.badgeToast}>
                🏅 New Badge: {newBadge.icon} {newBadge.label}
              </div>
            )}
            <div className={styles.modalBtns}>
              <button className="btn-primary" onClick={restart}>Play Again</button>
              <button className="btn-ghost" onClick={onBack}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
