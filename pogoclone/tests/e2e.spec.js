import { test, expect } from '@playwright/test'

const BASE = process.env.BASE_URL || 'http://localhost:5173/pogoclone/'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE)
  })

  test('shows PogoClone logo', async ({ page }) => {
    await expect(page.getByText('PogoClone')).toBeVisible()
  })

  test('shows both games', async ({ page }) => {
    await expect(page.getByText('Tile Match')).toBeVisible()
    await expect(page.getByText('Card Flip Blitz')).toBeVisible()
  })

  test('shows daily challenges section', async ({ page }) => {
    await expect(page.getByText('Daily Challenges')).toBeVisible()
  })

  test('shows badges section', async ({ page }) => {
    await expect(page.getByText('Badges')).toBeVisible()
  })

  test('shows XP bar', async ({ page }) => {
    await expect(page.getByText(/XP total/)).toBeVisible()
  })
})

test.describe('Tile Match', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE)
    await page.getByRole('button', { name: 'Play Now' }).first().click()
  })

  test('game page loads with title', async ({ page }) => {
    await expect(page.getByText('Tile Match')).toBeVisible()
  })

  test('shows score and timer', async ({ page }) => {
    await expect(page.getByText(/Score:/)).toBeVisible()
    await expect(page.getByText(/\d+s/)).toBeVisible()
  })

  test('shows 36 tile buttons', async ({ page }) => {
    const tiles = page.locator('button[class*="tile"]')
    await expect(tiles).toHaveCount(36)
  })

  test('back button returns to dashboard', async ({ page }) => {
    await page.getByRole('button', { name: '← Back' }).click()
    await expect(page.getByText('PogoClone')).toBeVisible()
  })
})

test.describe('Card Flip Blitz', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE)
    await page.getByRole('button', { name: 'Play Now' }).nth(1).click()
  })

  test('shows difficulty selection', async ({ page }) => {
    await expect(page.getByText('Easy')).toBeVisible()
    await expect(page.getByText('Hard')).toBeVisible()
  })

  test('easy mode starts with cards', async ({ page }) => {
    await page.getByRole('button', { name: /Easy/ }).click()
    await expect(page.getByText(/\d+s/)).toBeVisible()
  })

  test('hard mode starts game', async ({ page }) => {
    await page.getByRole('button', { name: /Hard/ }).click()
    await expect(page.getByText(/\d+s/)).toBeVisible()
  })

  test('back button returns to dashboard', async ({ page }) => {
    await page.getByRole('button', { name: '← Back' }).click()
    await expect(page.getByText('PogoClone')).toBeVisible()
  })
})
