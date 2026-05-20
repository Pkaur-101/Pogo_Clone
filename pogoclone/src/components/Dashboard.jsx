import { useStore } from '../store/useStore.js'
import styles from './Dashboard.module.css'

const XP_PER_LEVEL = 200

export default function Dashboard({ onPlay }) {
  const { player, badges, allBadges, scores, dailyChallenges, dailyProgress } = useStore()
  const xpInLevel = player.xp % XP_PER_LEVEL
  const xpPct = (xpInLevel / XP_PER_LEVEL) * 100
  const today = new Date().toISOString().split('T')[0]
  const completedToday = dailyProgress.date === today ? dailyProgress.completed : []

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🎮</span>
          <span className={styles.logoText}>PogoClone</span>
        </div>
        <div className={styles.playerBadge}>
          <span className={styles.levelPill}>Lv.{player.level}</span>
          <span className={styles.playerName}>{player.name}</span>
        </div>
      </header>

      <main className={styles.main}>
        {/* XP Bar */}
        <section className={styles.xpSection}>
          <div className={styles.xpInfo}>
            <span>⭐ {player.xp} XP total</span>
            <span className={styles.xpNext}>{XP_PER_LEVEL - xpInLevel} XP to Level {player.level + 1}</span>
          </div>
          <div className={styles.xpBarBg}>
            <div className={styles.xpBarFill} style={{ width: `${xpPct}%` }} />
          </div>
        </section>

        {/* Games */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>🕹️ Games</h2>
          <div className={styles.gameGrid}>
            <GameCard
              title="Tile Match"
              desc="Swap colorful tiles to make matches of 3 or more!"
              emoji="🧩"
              color="var(--accent)"
              bestScore={scores.tilematch}
              onPlay={() => onPlay('tilematch')}
            />
            <GameCard
              title="Card Flip Blitz"
              desc="Find all matching pairs before time runs out!"
              emoji="🃏"
              color="var(--accent3)"
              bestScore={scores.cardflip}
              onPlay={() => onPlay('cardflip')}
            />
          </div>
        </section>

        {/* Daily Challenges */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>📅 Daily Challenges</h2>
          <div className={styles.challengeList}>
            {dailyChallenges.map(ch => {
              const done = completedToday.includes(ch.id)
              return (
                <div key={ch.id} className={`${styles.challenge} ${done ? styles.challengeDone : ''}`}>
                  <span className={styles.challengeIcon}>{done ? '✅' : '🎯'}</span>
                  <span className={styles.challengeLabel}>{ch.label}</span>
                  {done && <span className={styles.doneTag}>Done!</span>}
                </div>
              )
            })}
          </div>
        </section>

        {/* Badges */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>🏅 Badges ({badges.length}/{allBadges.length})</h2>
          <div className={styles.badgeGrid}>
            {allBadges.map(b => {
              const earned = badges.includes(b.id)
              return (
                <div key={b.id} className={`${styles.badge} ${earned ? styles.badgeEarned : styles.badgeLocked}`} title={b.desc}>
                  <div className={styles.badgeIcon}>{earned ? b.icon : '🔒'}</div>
                  <div className={styles.badgeName}>{b.label}</div>
                  <div className={styles.badgeXP}>+{b.xp} XP</div>
                </div>
              )
            })}
          </div>
        </section>
      </main>
    </div>
  )
}

function GameCard({ title, desc, emoji, color, bestScore, onPlay }) {
  return (
    <div className={styles.gameCard} style={{ '--game-color': color }}>
      <div className={styles.gameEmoji}>{emoji}</div>
      <h3 className={styles.gameTitle}>{title}</h3>
      <p className={styles.gameDesc}>{desc}</p>
      {bestScore > 0 && <div className={styles.bestScore}>🏆 Best: {bestScore}</div>}
      <button className={styles.playBtn} onClick={onPlay}>Play Now</button>
    </div>
  )
}
