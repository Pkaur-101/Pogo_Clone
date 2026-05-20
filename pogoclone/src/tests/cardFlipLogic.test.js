import {
  createDeck, shuffleDeck, flipCard, getFlippedUnmatched,
  checkMatch, isGameWon, calculateCardScore, DIFFICULTY, CARD_SYMBOLS
} from '../games/cardFlipLogic.js'

describe('createDeck', () => {
  test('easy deck has 12 cards (6 pairs)', () => {
    expect(createDeck('easy').length).toBe(12)
  })

  test('hard deck has 16 cards (8 pairs)', () => {
    expect(createDeck('hard').length).toBe(16)
  })

  test('every symbol appears exactly twice in easy deck', () => {
    const deck = createDeck('easy')
    const counts = {}
    deck.forEach(c => { counts[c.symbol] = (counts[c.symbol] || 0) + 1 })
    Object.values(counts).forEach(v => expect(v).toBe(2))
  })

  test('cards start unflipped and unmatched', () => {
    createDeck('easy').forEach(c => {
      expect(c.flipped).toBe(false)
      expect(c.matched).toBe(false)
    })
  })

  test('card IDs are unique', () => {
    const deck = createDeck('easy')
    const ids = deck.map(c => c.id)
    expect(new Set(ids).size).toBe(12)
  })
})

describe('shuffleDeck', () => {
  test('preserves deck length', () => {
    const deck = createDeck('easy')
    expect(shuffleDeck(deck).length).toBe(deck.length)
  })

  test('preserves all symbols', () => {
    const deck = createDeck('easy')
    const original = deck.map(c => c.symbol).sort()
    const shuffled = shuffleDeck(deck).map(c => c.symbol).sort()
    expect(shuffled).toEqual(original)
  })
})

describe('flipCard', () => {
  test('flips the correct card', () => {
    const deck = createDeck('easy')
    const updated = flipCard(deck, deck[0].id)
    expect(updated[0].flipped).toBe(true)
  })

  test('does not flip matched cards', () => {
    const deck = createDeck('easy')
    const withMatched = deck.map((c, i) => i === 0 ? { ...c, matched: true } : c)
    const updated = flipCard(withMatched, withMatched[0].id)
    expect(updated[0].flipped).toBe(false)
  })

  test('does not affect other cards', () => {
    const deck = createDeck('easy')
    const updated = flipCard(deck, deck[0].id)
    updated.slice(1).forEach(c => expect(c.flipped).toBe(false))
  })
})

describe('getFlippedUnmatched', () => {
  test('returns only flipped unmatched cards', () => {
    const deck = createDeck('easy')
    const d1 = flipCard(deck, deck[0].id)
    const d2 = flipCard(d1, d1[1].id)
    expect(getFlippedUnmatched(d2).length).toBe(2)
  })
})

describe('checkMatch', () => {
  test('matches two cards with same symbol', () => {
    const deck = createDeck('easy')
    // Find a matching pair
    const sym = deck[0].symbol
    const pair = deck.filter(c => c.symbol === sym)
    let d = flipCard(deck, pair[0].id)
    d = flipCard(d, pair[1].id)
    const { matched } = checkMatch(d)
    expect(matched).toBe(true)
  })

  test('mismatches two cards with different symbols', () => {
    const deck = createDeck('easy')
    const diff = deck.filter((c, i, arr) => i === arr.findIndex(x => x.symbol === c.symbol))
    if (diff.length < 2) return // skip if not enough unique
    let d = flipCard(deck, diff[0].id)
    d = flipCard(d, diff[1].id)
    const { mismatch } = checkMatch(d)
    expect(mismatch).toBe(true)
  })

  test('returns unchanged deck when fewer than 2 cards flipped', () => {
    const deck = createDeck('easy')
    const d = flipCard(deck, deck[0].id)
    const { matched, mismatch } = checkMatch(d)
    expect(matched).toBe(false)
    expect(mismatch).toBe(false)
  })

  test('resets flipped state on mismatch', () => {
    const deck = createDeck('easy')
    const diff = deck.filter((c, i, arr) => i === arr.findIndex(x => x.symbol === c.symbol))
    if (diff.length < 2) return
    let d = flipCard(deck, diff[0].id)
    d = flipCard(d, diff[1].id)
    const { deck: resolved, mismatch } = checkMatch(d)
    if (mismatch) {
      resolved.filter(c => !c.matched).forEach(c => expect(c.flipped).toBe(false))
    }
  })
})

describe('isGameWon', () => {
  test('returns false when cards unmatched', () => {
    expect(isGameWon(createDeck('easy'))).toBe(false)
  })

  test('returns true when all matched', () => {
    const deck = createDeck('easy').map(c => ({ ...c, matched: true }))
    expect(isGameWon(deck)).toBe(true)
  })
})

describe('calculateCardScore', () => {
  test('base score from pairs', () => {
    expect(calculateCardScore(6, 0, 0)).toBe(300)
  })

  test('mismatch penalty reduces score', () => {
    expect(calculateCardScore(6, 5, 0)).toBe(250)
  })

  test('time bonus increases score', () => {
    expect(calculateCardScore(6, 0, 20)).toBe(340)
  })

  test('score never goes below 0', () => {
    expect(calculateCardScore(1, 100, 0)).toBeGreaterThanOrEqual(0)
  })
})

describe('DIFFICULTY config', () => {
  test('easy has 60s and 6 pairs', () => {
    expect(DIFFICULTY.easy.time).toBe(60)
    expect(DIFFICULTY.easy.pairs).toBe(6)
  })
  test('hard has 45s and 8 pairs', () => {
    expect(DIFFICULTY.hard.time).toBe(45)
    expect(DIFFICULTY.hard.pairs).toBe(8)
  })
})
