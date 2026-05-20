# 🎮 PogoClone — Browser Casual Game Platform

A production-grade web gaming platform built with React, HTML5 Canvas, and automated testing — inspired by EA Pogo's casual game architecture.

**Live Demo:** [https://yourusername.github.io/pogoclone/](https://yourusername.github.io/pogoclone/)

---

## 🕹️ Games

| Game | Description | Mechanics |
|------|-------------|-----------|
| 🧩 **Tile Match** | Match-3 puzzle game | Swap adjacent tiles, chain combos, 90s timer |
| 🃏 **Card Flip Blitz** | Memory card game | Find pairs, two difficulty modes, time pressure |

## ✨ Platform Features

- **Player Progression** — XP system, leveling, persistent player stats
- **Badge System** — 8 unlockable achievement badges (mirroring Pogo's badge mechanics)
- **Daily Challenges** — Rotating challenges refreshed each day
- **Leaderboard Scores** — Personal best tracking per game
- **Fully Responsive** — Desktop, tablet and mobile layouts

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| UI Framework | React 18 + CSS Modules |
| State Management | Zustand |
| Game Rendering | Vanilla JS + HTML5 |
| Unit Testing | Jest + Testing Library |
| E2E Testing | Playwright |
| CI/CD | GitHub Actions |
| Deployment | GitHub Pages |
| Build Tool | Vite |

---

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/yourusername/pogoclone.git
cd pogoclone

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173/pogoclone/](http://localhost:5173/pogoclone/)

---

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run with coverage report
npm test -- --coverage

# Run E2E tests (requires dev server)
npm run test:e2e
```

### Test Coverage
- **Unit tests** — 25+ tests covering all pure game logic functions
- **E2E tests** — 12 Playwright tests covering full user flows
- **Coverage target** — 85%+ on game logic modules

---

## 📁 Project Structure

```
pogoclone/
├── src/
│   ├── games/
│   │   ├── tilMatchLogic.js      # Pure Tile Match game logic
│   │   └── cardFlipLogic.js      # Pure Card Flip game logic
│   ├── components/
│   │   ├── Dashboard.jsx         # Player hub, badges, challenges
│   │   ├── TileMatchGame.jsx     # Tile Match game UI
│   │   └── CardFlipGame.jsx      # Card Flip game UI
│   ├── store/
│   │   └── useStore.js           # Zustand global state
│   └── tests/
│       ├── tileMatchLogic.test.js
│       └── cardFlipLogic.test.js
├── tests/
│   └── e2e.spec.js               # Playwright E2E tests
├── .github/
│   └── workflows/
│       └── ci.yml                # CI/CD pipeline
└── README.md
```

---

## 🔄 CI/CD Pipeline

Every push to `main` automatically:
1. ✅ Runs all Jest unit tests with coverage
2. ✅ Runs Playwright E2E tests on Chromium
3. 🚀 Deploys to GitHub Pages (on passing tests)

---

## 🏗️ Architecture Decisions

**Why separate game logic from UI?**  
All game logic lives in plain JS files with zero React dependencies. This makes it fully unit-testable without rendering components — a pattern used in production game development.

**Why Zustand over Redux?**  
Lightweight (~1KB), no boilerplate, perfect for a live-service-style game state with XP, badges, and scores.

**Why CSS Modules?**  
Scoped styles prevent class name collisions across game components — critical as the game library scales.

---

## 📜 License

MIT
