// Pure game logic — no React, fully unit-testable

export const CARD_SYMBOLS = ['🦊','🐼','🦋','🐬','🦁','🐸','🦄','🐙']

export const DIFFICULTY = {
  easy: { pairs: 6, time: 60 },
  hard: { pairs: 8, time: 45 },
}

export function createDeck(difficulty = 'easy') {
  const { pairs } = DIFFICULTY[difficulty]
  const symbols = CARD_SYMBOLS.slice(0, pairs)
  const deck = [...symbols, ...symbols]
    .map((sym, i) => ({ id: i, symbol: sym, flipped: false, matched: false }))
  return shuffleDeck(deck)
}

export function shuffleDeck(deck) {
  const d = [...deck]
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

export function flipCard(deck, id) {
  return deck.map(card =>
    card.id === id && !card.matched ? { ...card, flipped: true } : card
  )
}

export function getFlippedUnmatched(deck) {
  return deck.filter(c => c.flipped && !c.matched)
}

export function checkMatch(deck) {
  const flipped = getFlippedUnmatched(deck)
  if (flipped.length !== 2) return { deck, matched: false, mismatch: false }

  const [a, b] = flipped
  if (a.symbol === b.symbol) {
    return {
      deck: deck.map(c =>
        c.id === a.id || c.id === b.id ? { ...c, matched: true, flipped: true } : c
      ),
      matched: true,
      mismatch: false,
    }
  } else {
    return {
      deck: deck.map(c =>
        c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c
      ),
      matched: false,
      mismatch: true,
    }
  }
}

export function isGameWon(deck) {
  return deck.every(c => c.matched)
}

export function calculateCardScore(pairs, mismatches, timeLeft) {
  const base = pairs * 50
  const mismatchPenalty = mismatches * 10
  const timeBonus = timeLeft * 2
  return Math.max(0, base - mismatchPenalty + timeBonus)
}
