// Pure game logic — no React, fully unit-testable

export const GRID_SIZE = 6
export const TILE_TYPES = ['🍎', '🍊', '🍋', '🍇', '🫐', '🍓', '🍑', '🍉']
export const GAME_DURATION = 90 // seconds

export function createGrid() {
  const tiles = []
  for (let r = 0; r < GRID_SIZE; r++) {
    const row = []
    for (let c = 0; c < GRID_SIZE; c++) {
      row.push({
        id: `${r}-${c}`,
        type: TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)],
        selected: false,
        matched: false,
        row: r,
        col: c,
      })
    }
    tiles.push(row)
  }
  return tiles
}

export function selectTile(grid, row, col) {
  return grid.map((r, ri) =>
    r.map((tile, ci) => {
      if (ri === row && ci === col && !tile.matched) {
        return { ...tile, selected: !tile.selected }
      }
      return tile
    })
  )
}

export function getSelectedTiles(grid) {
  return grid.flat().filter(t => t.selected && !t.matched)
}

export function areAdjacent(a, b) {
  return (Math.abs(a.row - b.row) + Math.abs(a.col - b.col)) === 1
}

export function swapTiles(grid, a, b) {
  const newGrid = grid.map(row => row.map(t => ({ ...t })))
  const tmp = { ...newGrid[a.row][a.col] }
  newGrid[a.row][a.col] = {
    ...newGrid[b.row][b.col],
    row: a.row,
    col: a.col,
    selected: false,
  }
  newGrid[b.row][b.col] = {
    ...tmp,
    row: b.row,
    col: b.col,
    selected: false,
  }
  return newGrid
}

export function findMatches(grid) {
  const matched = new Set()

  // Horizontal
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c <= GRID_SIZE - 3; c++) {
      const t = grid[r][c]
      if (!t.matched && t.type === grid[r][c+1].type && t.type === grid[r][c+2].type) {
        matched.add(`${r}-${c}`)
        matched.add(`${r}-${c+1}`)
        matched.add(`${r}-${c+2}`)
        if (c + 3 < GRID_SIZE && grid[r][c+3].type === t.type) matched.add(`${r}-${c+3}`)
      }
    }
  }

  // Vertical
  for (let c = 0; c < GRID_SIZE; c++) {
    for (let r = 0; r <= GRID_SIZE - 3; r++) {
      const t = grid[r][c]
      if (!t.matched && t.type === grid[r+1][c].type && t.type === grid[r+2][c].type) {
        matched.add(`${r}-${c}`)
        matched.add(`${r+1}-${c}`)
        matched.add(`${r+2}-${c}`)
        if (r + 3 < GRID_SIZE && grid[r+3][c].type === t.type) matched.add(`${r+3}-${c}`)
      }
    }
  }

  return matched
}

export function applyMatches(grid, matched) {
  return grid.map(row =>
    row.map(tile => matched.has(tile.id) ? { ...tile, matched: true, selected: false } : tile)
  )
}

export function dropTiles(grid) {
  const newGrid = grid.map(row => row.map(t => ({ ...t })))
  for (let c = 0; c < GRID_SIZE; c++) {
    let writeRow = GRID_SIZE - 1
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      if (!newGrid[r][c].matched) {
        newGrid[writeRow][c] = { ...newGrid[r][c], row: writeRow, col: c }
        if (writeRow !== r) newGrid[r][c] = { ...newGrid[r][c], matched: true }
        writeRow--
      }
    }
    for (let r = writeRow; r >= 0; r--) {
      newGrid[r][c] = {
        id: `${r}-${c}`,
        type: TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)],
        selected: false,
        matched: false,
        row: r,
        col: c,
      }
    }
  }
  return newGrid
}

export function calculateScore(matchSize, combo) {
  const base = matchSize === 3 ? 30 : matchSize === 4 ? 60 : 100
  return base * Math.max(1, combo)
}
