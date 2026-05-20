import { create } from 'zustand'

const BADGES = [
  { id: 'first_win',     label: 'First Win',       desc: 'Win your first game',               icon: '🏆', xp: 50  },
  { id: 'tile_master',   label: 'Tile Master',      desc: 'Score 500+ in Tile Match',          icon: '🧩', xp: 100 },
  { id: 'speed_demon',   label: 'Speed Demon',      desc: 'Clear Tile Match in under 60s',     icon: '⚡', xp: 150 },
  { id: 'memory_pro',    label: 'Memory Pro',       desc: 'Win Card Flip with 0 mismatches',   icon: '🃏', xp: 150 },
  { id: 'daily_player',  label: 'Daily Player',     desc: 'Complete a daily challenge',        icon: '📅', xp: 75  },
  { id: 'combo_king',    label: 'Combo King',       desc: 'Get a 5x combo in Tile Match',      icon: '🔥', xp: 200 },
  { id: 'high_scorer',   label: 'High Scorer',      desc: 'Reach 1000 total XP',               icon: '⭐', xp: 250 },
  { id: 'completionist', label: 'Completionist',    desc: 'Earn all other badges',             icon: '💎', xp: 500 },
]

const DAILY_CHALLENGES = [
  { id: 'dc1', label: 'Play Tile Match once',         game: 'tilematch', type: 'play',  target: 1  },
  { id: 'dc2', label: 'Score 300+ in Tile Match',     game: 'tilematch', type: 'score', target: 300 },
  { id: 'dc3', label: 'Win Card Flip on Hard mode',   game: 'cardflip',  type: 'win',   target: 1  },
  { id: 'dc4', label: 'Play Card Flip twice',         game: 'cardflip',  type: 'play',  target: 2  },
]

const todayKey = () => new Date().toISOString().split('T')[0]

const loadState = () => {
  try {
    const raw = localStorage.getItem('pogoclone_state')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

const saved = loadState()

export const useStore = create((set, get) => ({
  player: saved?.player ?? { name: 'Player', xp: 0, level: 1 },
  badges: saved?.badges ?? [],
  scores: saved?.scores ?? { tilematch: 0, cardflip: 0 },
  dailyProgress: saved?.dailyProgress ?? { date: todayKey(), completed: [] },
  allBadges: BADGES,
  dailyChallenges: DAILY_CHALLENGES,

  persist: () => {
    const s = get()
    localStorage.setItem('pogoclone_state', JSON.stringify({
      player: s.player,
      badges: s.badges,
      scores: s.scores,
      dailyProgress: s.dailyProgress,
    }))
  },

  addXP: (amount) => set(s => {
    const newXP = s.player.xp + amount
    const newLevel = Math.floor(newXP / 200) + 1
    const updated = { ...s, player: { ...s.player, xp: newXP, level: newLevel } }
    return updated
  }, false),

  updateScore: (game, score) => set(s => {
    const best = Math.max(s.scores[game] ?? 0, score)
    return { ...s, scores: { ...s.scores, [game]: best } }
  }),

  unlockBadge: (id) => set(s => {
    if (s.badges.includes(id)) return s
    const badge = BADGES.find(b => b.id === id)
    const updated = { ...s, badges: [...s.badges, id] }
    // Add XP for badge
    updated.player = { ...updated.player, xp: updated.player.xp + (badge?.xp ?? 0) }
    updated.player.level = Math.floor(updated.player.xp / 200) + 1
    return updated
  }),

  completeDailyChallenge: (id) => set(s => {
    const dp = s.dailyProgress
    const today = todayKey()
    const base = dp.date === today ? dp.completed : []
    if (base.includes(id)) return s
    return { ...s, dailyProgress: { date: today, completed: [...base, id] } }
  }),

  checkAndUnlockBadges: (game, score, combo, mismatches, timeLeft) => {
    const s = get()
    const grant = (id) => {
      if (!s.badges.includes(id)) get().unlockBadge(id)
    }
    if (score > 0) grant('first_win')
    if (game === 'tilematch' && score >= 500) grant('tile_master')
    if (game === 'tilematch' && timeLeft > 40) grant('speed_demon')
    if (game === 'tilematch' && combo >= 5) grant('combo_king')
    if (game === 'cardflip' && mismatches === 0) grant('memory_pro')
    if (get().player.xp >= 1000) grant('high_scorer')
    const nonComplete = BADGES.filter(b => b.id !== 'completionist')
    if (nonComplete.every(b => get().badges.includes(b.id))) grant('completionist')
    get().persist()
  },
}))
