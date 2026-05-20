import { useState, useEffect, useCallback, useRef } from 'react'
import { useStore } from '../store/useStore.js'
import {
  createDeck, flipCard, checkMatch, isGameWon,
  calculateCardScore, DIFFICULTY
} from '../games/cardFlipLogic.js'
import styles from './CardFlipGame.module.css'

export default function CardFlipGame({ onBack }) {
  const [difficulty, setDifficulty] = useState(null) // null = pick screen
  const [deck, setDeck]             = useState([])
  const [timeLeft, setTimeLeft]     = useState(0)
  const [mismatches, setMismatches] = useState(0)
  const [phase, setPhase]           = useState('idle') // idle|playing|checking|over|won
  const [score, setScore]           = useState(0)
  const [newBadge, setNewBadge]     = useState(null)
  const lockRef = useRef(false)
  const store = useStore()

  const startGame = (diff) => {
    setDifficulty(diff)
    setDeck(createDeck(diff))
    setTimeLeft(DIFFICULTY[diff].time)
    setMismatches(0)
    setScore(0)
    setPhase('playing')
    setNewBadge(null)
    lockRef.current = false
  }

  // Timer
  useEffect(() => {
    if (phase !== 'playing') return
    if (timeLeft <= 0) { endGame(false, deck, mismatches); return }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, phase])

  const endGame = useCallback((won, finalDeck, finalMismatches) => {
    const pairs = finalDeck.filter(c => c.matched).length / 2
    const s = won ? calculateCardScore(pairs, finalMismatches, timeLeft) : 0
    setScore(s)
    setPhase(won ? 'won' : 'over')
    store.updateScore('cardflip', s)
    store.addXP(Math.floor(s / 10))
    store.checkAndUnlockBadges('cardflip', s, 0, finalMismatches, timeLeft)
    store.persist?.()
  }, [timeLeft, store])

  const handleCardClick = useCallback((id) => {
    if (phase !== 'playing' || lockRef.current) return
    const card = deck.find(c => c.id === id)
    if (!card || card.flipped || card.matched) return

    const flippedDeck = flipCard(deck, id)
    const open = flippedDeck.filter(c => c.flipped && !c.matched)

    if (open.length < 2) { setDeck(flippedDeck); return }

    lockRef.current = true
    setDeck(flippedDeck)

    setTimeout(() => {
      const { deck: resolved, matched, mismatch } = checkMatch(flippedDeck)
      if (mismatch) setMismatches(p => p + 1)
      setDeck(resolved)
      lockRef.current = false

      if (matched && isGameWon(resolved)) {
        endGame(true, resolved, mismatch ? mismatches + 1 : mismatches)
      }
    }, 900)
  }, [deck, phase, mismatches, endGame])

  const timerPct = difficulty ? (timeLeft / DIFFICULTY[difficulty].time) * 100 : 100
  const timerColor = timeLeft > 20 ? 'var(--green)' : timeLeft > 8 ? 'var(--accent)' : 'var(--accent2)'

  if (!difficulty) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <button className="btn-ghost" onClick={onBack}>← Back</button>
          <h1 className={styles.title}>🃏 Card Flip Blitz</h1>
          <div />
        </header>
        <div className={styles.pickScreen}>
          <p className={styles.pickDesc}>Choose your difficulty</p>
          <div className={styles.diffGrid}>
            <DiffCard
              label="Easy"
              icon="🌱"
              info="6 pairs · 60 seconds"
              color="var(--green)"
              onClick={() => startGame('easy')}
            />
            <DiffCard
              label="Hard"
              icon="🔥"
              info="8 pairs · 45 seconds"
              color="var(--accent2)"
              onClick={() => startGame('hard')}
            />
          </div>
        </div>
      </div>
    )
  }

  const cols = difficulty === 'hard' ? 4 : 4

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className="btn-ghost" onClick={onBack}>← Back</button>
        <h1 className={styles.title}>🃏 Card Flip Blitz</h1>
        <div className={styles.statsRow}>
          <span className={styles.statPill}>⏱ {timeLeft}s</span>
          <span className={styles.statPill}>❌ {mismatches}</span>
        </div>
      </header>

      <div className={styles.timerBar}>
        <div className={styles.timerFill} style={{ width: `${timerPct}%`, background: timerColor }} />
      </div>

      <div className={styles.deckWrap}>
        <div className={styles.deck} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {deck.map(card => (
            <button
              key={card.id}
              className={`${styles.card} ${card.flipped || card.matched ? styles.flipped : ''} ${card.matched ? styles.matched : ''}`}
              onClick={() => handleCardClick(card.id)}
            >
              <div className={styles.cardInner}>
                <div className={styles.cardFront}>🎴</div>
                <div className={styles.cardBack}>{card.symbol}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {(phase === 'won' || phase === 'over') && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.modalEmoji}>{phase === 'won' ? '🎊' : '😔'}</div>
            <h2>{phase === 'won' ? 'You Win!' : 'Time\'s Up!'}</h2>
            <div className={styles.finalScore}>{score} pts</div>
            <div className={styles.statLine}>Mismatches: {mismatches}</div>
            {newBadge && (
              <div className={styles.badgeToast}>🏅 {newBadge.icon} {newBadge.label}</div>
            )}
            <div className={styles.modalBtns}>
              <button className="btn-primary" onClick={() => startGame(difficulty)}>Play Again</button>
              <button className="btn-ghost" onClick={() => setDifficulty(null)}>Change Mode</button>
              <button className="btn-ghost" onClick={onBack}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DiffCard({ label, icon, info, color, onClick }) {
  return (
    <button className={styles.diffCard} style={{ '--diff-color': color }} onClick={onClick}>
      <span className={styles.diffIcon}>{icon}</span>
      <span className={styles.diffLabel}>{label}</span>
      <span className={styles.diffInfo}>{info}</span>
    </button>
  )
}
