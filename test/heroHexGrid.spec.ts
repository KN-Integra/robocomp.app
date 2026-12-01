/* eslint-env jest */

import {
  HERO_FRINGE_ROWS,
  HERO_MIN_SCALE,
  applyHeroCursorAtCell,
  canAddFringeHex,
  canRemoveFringeHex,
  clearHeroCursor,
  closeHeroPhotoWindow,
  createHeroHexFieldState,
  easeInOutCubic,
  getCellProgress,
  getCellVisualState,
  getHeroCellCenter,
  getHeroHexProfile,
  hasActiveAnimations,
  hexDistanceOddQ,
  isCursorHoleValid,
  isFringeConnected,
  isShowcaseHoleValid,
  oddQToCube,
  openHeroPhotoWindow,
  pickNextFringeToggle,
  pixelToOddQ,
  repositionOpenShowcaseWindow,
  resizeHeroHexFieldState,
  tickCursorEdge,
  tickShowcaseEdge,
  updateHeroCursor
} from '../helpers/heroHexGrid'
import { createSeededRng, getHexNeighbors } from '../helpers/hexGrid'

import type { HeroCursorConfig, HeroPhotoWindowRect } from '../helpers/heroHexGrid'

describe('heroHexGrid', () => {
  it('returns exact flat-top profiles for desktop, tablet, and mobile breakpoints', () => {
    const desktop = getHeroHexProfile(1280)
    expect(desktop.mode).toBe('desktop')
    expect(desktop.hexStep).toBe(16.5)
    expect(desktop.gap).toBe(2.5)
    expect(desktop.edgeOffset).toBe(8)
    expect(desktop.radius).toBeCloseTo(16.5 - 2.5 / Math.sqrt(3), 6)
    expect(desktop.dx).toBeCloseTo(1.5 * 16.5, 6)
    expect(desktop.dy).toBeCloseTo(Math.sqrt(3) * 16.5, 6)

    const tablet = getHeroHexProfile(800)
    expect(tablet.mode).toBe('tablet')
    expect(tablet.hexStep).toBe(14)
    expect(tablet.gap).toBe(2.2)
    expect(tablet.edgeOffset).toBe(6)
    expect(tablet.radius).toBeCloseTo(14 - 2.2 / Math.sqrt(3), 6)

    const mobile = getHeroHexProfile(390)
    expect(mobile.mode).toBe('mobile')
    expect(mobile.hexStep).toBe(18)
    expect(mobile.gap).toBe(2.4)
    expect(mobile.edgeOffset).toBe(6)
    expect(mobile.radius).toBeCloseTo(18 - 2.4 / Math.sqrt(3), 6)
  })

  it('maintains odd-q cube invariants and distance === 1 for all hex neighbors', () => {
    const cols = 12
    const rows = 12

    for (const [col, row] of [
      [4, 5],
      [5, 5],
      [0, 0],
      [7, 10]
    ]) {
      const cube = oddQToCube(col, row)
      expect(cube.q + cube.r + cube.s).toBe(0)

      const neighbors = getHexNeighbors(col, row, cols, rows)
      expect(neighbors.length).toBeGreaterThan(0)
      for (const n of neighbors) {
        const nCube = oddQToCube(n.col, n.row)
        expect(nCube.q + nCube.r + nCube.s).toBe(0)
        expect(hexDistanceOddQ(col, row, n.col, n.row)).toBe(1)
        expect(hexDistanceOddQ(n.col, n.row, col, row)).toBe(1)
      }
    }

    expect(hexDistanceOddQ(3, 4, 3, 4)).toBe(0)
    expect(hexDistanceOddQ(2, 2, 4, 2)).toBe(2)
  })

  it('roundtrips cell centers accurately through pixelToOddQ across profiles', () => {
    for (const width of [390, 820, 1440]) {
      const profile = getHeroHexProfile(width)
      for (let col = 0; col < 14; col++) {
        for (let row = 0; row < 12; row++) {
          const { cx, cy } = getHeroCellCenter(col, row, profile)
          expect(pixelToOddQ(cx, cy, profile)).toEqual({ col, row })
          expect(pixelToOddQ(cx + profile.radius * 0.25, cy - profile.radius * 0.2, profile)).toEqual({ col, row })
        }
      }
    }
  })

  it('covers full heroHeight and width with solidBottomRow leaving zero gaps on initial load', () => {
    for (const [width, heroHeight] of [
      [1440, 900],
      [1280, 720],
      [834, 1024],
      [390, 844]
    ]) {
      const state = createHeroHexFieldState({
        width,
        heroHeight,
        seed: 614657
      })

      expect(state.fringeRows).toBe(HERO_FRINGE_ROWS)
      expect(state.totalRows).toBe(state.solidBottomRow + HERO_FRINGE_ROWS)

      const lastColCenter = getHeroCellCenter(state.cols - 1, 0, state.profile)
      expect(lastColCenter.cx).toBeGreaterThan(width + state.profile.radius)

      const lastSolidEvenCenter = getHeroCellCenter(0, state.solidBottomRow - 1, state.profile)
      const lastSolidOddCenter = getHeroCellCenter(1, state.solidBottomRow - 1, state.profile)
      const firstFringeEvenCenter = getHeroCellCenter(0, state.solidBottomRow, state.profile)
      const hexHalfHeight = (Math.sqrt(3) / 2) * state.profile.radius

      expect(lastSolidOddCenter.cy + hexHalfHeight).toBeGreaterThan(heroHeight)
      expect(Math.max(lastSolidEvenCenter.cy, firstFringeEvenCenter.cy) + hexHalfHeight).toBeGreaterThan(heroHeight)
      expect(firstFringeEvenCenter.cy - hexHalfHeight).toBeGreaterThanOrEqual(heroHeight - state.profile.gap)

      for (let c = 0; c < state.cols; c++) {
        expect(state.baseDepth[c]).toBeGreaterThanOrEqual(1)
        expect(state.baseDepth[c]).toBeLessThanOrEqual(3)
        for (let r = 0; r < state.solidBottomRow; r++) {
          expect(state.baseActive[c][r]).toBe(true)
          expect(getCellVisualState(state, c, r, 0).opacity).toBe(1)
        }
      }

      expect(isFringeConnected(state)).toBe(true)
    }
  })

  it('preserves upward anchor connectivity and outer-layer bounds over 250+ fringe toggles', () => {
    const state = createHeroHexFieldState({
      width: 1280,
      heroHeight: 820,
      seed: 12345
    })
    const rng = createSeededRng(98765)
    let now = 1000
    let appliedCount = 0

    for (let step = 0; step < 260; step++) {
      now += 220
      const toggle = pickNextFringeToggle(state, now, rng, 1800)
      if (toggle) {
        appliedCount++
        expect(toggle.row).toBeGreaterThanOrEqual(state.solidBottomRow)
        expect(toggle.row).toBeLessThan(state.totalRows)

        const minAllowedRow = state.solidBottomRow + Math.max(0, state.baseDepth[toggle.col] - 2)
        const maxAllowedRow = Math.min(state.totalRows - 1, state.solidBottomRow + state.baseDepth[toggle.col])
        expect(toggle.row).toBeGreaterThanOrEqual(minAllowedRow)
        expect(toggle.row).toBeLessThanOrEqual(maxAllowedRow)
      }

      expect(isFringeConnected(state)).toBe(true)

      for (let c = 0; c < state.cols; c++) {
        for (let r = 0; r < state.solidBottomRow; r++) {
          expect(state.baseActive[c][r]).toBe(true)
        }
        const protectedFloor = state.solidBottomRow + Math.max(0, state.baseDepth[c] - 2)
        for (let r = state.solidBottomRow; r < protectedFloor; r++) {
          expect(state.baseActive[c][r]).toBe(true)
        }
      }
    }

    expect(appliedCount).toBeGreaterThan(150)
  })

  it('respects cooldown and animationEndAt guards on fringe cells', () => {
    const state = createHeroHexFieldState({
      width: 1024,
      heroHeight: 700,
      seed: 4242
    })
    const rng = createSeededRng(777)
    const now = 5000
    const toggle = pickNextFringeToggle(state, now, rng, 1800)
    expect(toggle).not.toBeNull()

    if (toggle) {
      expect(state.fringeAnimationEndAt[toggle.col][toggle.row]).toBe(now + 1800)
      expect(state.fringeCooldownUntil[toggle.col][toggle.row]).toBeGreaterThan(now + 1800)

      if (toggle.nextActive) {
        expect(canRemoveFringeHex(state, toggle.col, toggle.row, now + 100)).toBe(true)
        const outerNeighborRow = toggle.row + 1
        if (outerNeighborRow < state.totalRows && !state.baseActive[toggle.col][outerNeighborRow]) {
          expect(canAddFringeHex(state, toggle.col, outerNeighborRow, now + 100)).toBe(
            getHexNeighbors(toggle.col, outerNeighborRow, state.cols, state.totalRows).some(
              (n) => state.baseActive[n.col][n.row] && now + 100 >= state.fringeAnimationEndAt[n.col][n.row]
            )
          )
        }
      }
    }
  })

  it('keeps minRadius always hidden, respects maxRadius, and maintains hole invariants across moves and ticks', () => {
    const state = createHeroHexFieldState({
      width: 1280,
      heroHeight: 800,
      seed: 10101
    })
    const rng = createSeededRng(55555)
    const cursorConfig: HeroCursorConfig = {
      minRadius: 2,
      maxRadius: 4,
      animationDurationSeconds: 0.8
    }

    const path: Array<[number, number]> = [
      [18, 12],
      [19, 12],
      [20, 13],
      [21, 13],
      [28, 16],
      [10, 8]
    ]

    let now = 2000
    for (const [cc, cr] of path) {
      now += 150
      applyHeroCursorAtCell(state, cc, cr, cursorConfig, now, rng)

      const validity = isCursorHoleValid(state)
      expect(validity.connected).toBe(true)
      expect(validity.noStrandedIslands).toBe(true)

      let rimHiddenCount = 0
      for (let c = 0; c < state.cols; c++) {
        for (let r = 0; r < state.totalRows; r++) {
          const dist = hexDistanceOddQ(c, r, cc, cr)
          if (dist <= cursorConfig.minRadius) {
            expect(state.cursorHidden[c][r]).toBe(true)
          } else if (dist > cursorConfig.maxRadius) {
            expect(state.cursorHidden[c][r]).toBe(false)
          } else if (state.cursorHidden[c][r]) {
            rimHiddenCount++
          }
        }
      }

      expect(rimHiddenCount).toBeGreaterThan(0)

      for (let tick = 0; tick < 30; tick++) {
        now += 250
        tickCursorEdge(state, now, rng, 800)
        const tickValidity = isCursorHoleValid(state)
        expect(tickValidity.connected).toBe(true)
        expect(tickValidity.noStrandedIslands).toBe(true)

        for (let c = 0; c < state.cols; c++) {
          for (let r = 0; r < state.totalRows; r++) {
            const dist = hexDistanceOddQ(c, r, cc, cr)
            if (dist <= cursorConfig.minRadius) {
              expect(state.cursorHidden[c][r]).toBe(true)
            } else if (dist > cursorConfig.maxRadius) {
              expect(state.cursorHidden[c][r]).toBe(false)
            }
          }
        }
      }
    }
  })

  it('supports minRadius === 0 while keeping rim connected to center cell', () => {
    const state = createHeroHexFieldState({
      width: 1024,
      heroHeight: 720,
      seed: 31415
    })
    const rng = createSeededRng(27182)
    const cursorConfig: HeroCursorConfig = {
      minRadius: 0,
      maxRadius: 3,
      animationDurationSeconds: 0.6
    }

    applyHeroCursorAtCell(state, 15, 10, cursorConfig, 1000, rng)
    expect(state.cursorHidden[15][10]).toBe(true)
    expect(isCursorHoleValid(state)).toEqual({ connected: true, noStrandedIslands: true })

    for (let i = 0; i < 20; i++) {
      tickCursorEdge(state, 2000 + i * 250, rng, 600)
      expect(state.cursorHidden[15][10]).toBe(true)
      expect(isCursorHoleValid(state)).toEqual({ connected: true, noStrandedIslands: true })
    }
  })

  it('disables cursor clearing completely when maxRadius === 0', () => {
    const state = createHeroHexFieldState({
      width: 1280,
      heroHeight: 800,
      seed: 614657
    })
    const center = getHeroCellCenter(15, 10, state.profile)

    updateHeroCursor(
      state,
      center.cx,
      center.cy,
      { minRadius: 0, maxRadius: 0, animationDurationSeconds: 0.8 },
      1000,
      createSeededRng(9)
    )

    expect(state.cursorActive).toBe(false)
    for (let c = 0; c < state.cols; c++) {
      for (let r = 0; r < state.totalRows; r++) {
        expect(state.cursorHidden[c][r]).toBe(false)
      }
    }
  })

  it('restores all hidden cells when cursor leaves and settles animations cleanly', () => {
    const state = createHeroHexFieldState({
      width: 1280,
      heroHeight: 800,
      seed: 614657
    })
    const cursorConfig: HeroCursorConfig = {
      minRadius: 2,
      maxRadius: 4,
      animationDurationSeconds: 0.8
    }
    const center = getHeroCellCenter(20, 12, state.profile)
    updateHeroCursor(state, center.cx, center.cy, cursorConfig, 1000, createSeededRng(123))

    expect(state.cursorHidden[20][12]).toBe(true)
    expect(getCellVisualState(state, 20, 12, 1800).opacity).toBe(0)
    expect(getCellVisualState(state, 20, 12, 1800).scale).toBe(HERO_MIN_SCALE)

    const cleared = clearHeroCursor(state, cursorConfig, 2000)
    expect(cleared).toBe(true)
    expect(state.cursorActive).toBe(false)
    expect(state.cursorCol).toBeNull()
    expect(state.cursorRow).toBeNull()

    for (let c = 0; c < state.cols; c++) {
      for (let r = 0; r < state.totalRows; r++) {
        expect(state.cursorHidden[c][r]).toBe(false)
      }
    }

    const settledAt = 3200
    expect(hasActiveAnimations(state, settledAt)).toBe(false)
    for (let c = 0; c < state.cols; c++) {
      for (let r = 0; r < state.solidBottomRow; r++) {
        const visual = getCellVisualState(state, c, r, settledAt)
        expect(visual.opacity).toBe(1)
        expect(visual.scale).toBe(1)
      }
    }
  })

  it('interpolates ease-in-out progress within [0, 1] and scale within [0.72, 1]', () => {
    expect(easeInOutCubic(-0.5)).toBe(0)
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(0.5)).toBe(0.5)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(1.5)).toBe(1)

    let prev = 0
    for (let i = 0; i <= 20; i++) {
      const val = easeInOutCubic(i / 20)
      expect(val).toBeGreaterThanOrEqual(prev)
      expect(val).toBeGreaterThanOrEqual(0)
      expect(val).toBeLessThanOrEqual(1)
      prev = val
    }

    const state = createHeroHexFieldState({
      width: 1280,
      heroHeight: 800,
      seed: 614657
    })
    const cursorConfig: HeroCursorConfig = {
      minRadius: 2,
      maxRadius: 4,
      animationDurationSeconds: 0.8
    }

    applyHeroCursorAtCell(state, 14, 10, cursorConfig, 1000, createSeededRng(7))
    expect(hasActiveAnimations(state, 1050)).toBe(true)

    let prevOpacity = 1
    for (let t = 1000; t <= 1800; t += 40) {
      const visual = getCellVisualState(state, 14, 10, t)
      expect(visual.progress).toBeGreaterThanOrEqual(0)
      expect(visual.progress).toBeLessThanOrEqual(1)
      expect(visual.opacity).toBe(visual.progress)
      expect(visual.scale).toBeGreaterThanOrEqual(HERO_MIN_SCALE)
      expect(visual.scale).toBeLessThanOrEqual(1)
      expect(visual.opacity).toBeLessThanOrEqual(prevOpacity)
      prevOpacity = visual.opacity
    }

    expect(getCellVisualState(state, 14, 10, 1800)).toEqual({
      progress: 0,
      opacity: 0,
      scale: HERO_MIN_SCALE
    })
    expect(hasActiveAnimations(state, 1800)).toBe(false)

    applyHeroCursorAtCell(state, 14, 10, cursorConfig, 2000, createSeededRng(7))
    clearHeroCursor(state, { minRadius: 2, maxRadius: 4, animationDurationSeconds: 0.8 }, 2000)
    const halfway = getCellVisualState(state, 14, 10, 2400)
    expect(halfway.progress).toBeGreaterThan(0)
    expect(halfway.progress).toBeLessThan(1)
    expect(halfway.scale).toBeGreaterThan(HERO_MIN_SCALE)
    expect(halfway.scale).toBeLessThan(1)

    const interrupted = getCellProgress(state, 14, 10, 2400)
    applyHeroCursorAtCell(state, 14, 10, cursorConfig, 2400, createSeededRng(7))
    expect(getCellProgress(state, 14, 10, 2400)).toBeCloseTo(interrupted, 6)
  })

  it('keeps solid anchor immediately settled when resizing heroHeight', () => {
    const initial = createHeroHexFieldState({
      width: 1280,
      heroHeight: 700,
      seed: 614657
    })
    const resized = resizeHeroHexFieldState(
      initial,
      {
        width: 1280,
        heroHeight: 960,
        seed: 614657
      },
      100
    )

    expect(resized.solidBottomRow).toBeGreaterThan(initial.solidBottomRow)
    for (let c = 0; c < resized.cols; c++) {
      for (let r = 0; r < resized.solidBottomRow; r++) {
        expect(resized.baseActive[c][r]).toBe(true)
        expect(getCellVisualState(resized, c, r, 100).opacity).toBe(1)
      }
    }
  })

  it('opens a 4:3 showcase window with outward center-first wave and valid organic rim', () => {
    const state = createHeroHexFieldState({
      width: 1440,
      heroHeight: 900,
      seed: 614657
    })
    const rng = createSeededRng(4242)
    const rect: HeroPhotoWindowRect = { x: 760, y: 260, width: 480, height: 360 }

    const openResult = openHeroPhotoWindow(state, rect, 1200, 1000, rng)
    expect(openResult.changed).toBe(true)
    expect(openResult.totalDurationMs).toBe(1200)
    expect(state.showcaseOpen).toBe(true)

    const validity = isShowcaseHoleValid(state)
    expect(validity).toEqual({ connected: true, noStrandedIslands: true })

    let coreCount = 0
    let rimHiddenCount = 0
    let centerStart = Number.POSITIVE_INFINITY
    let edgeStart = 0

    for (let c = 0; c < state.cols; c++) {
      for (let r = 0; r < state.totalRows; r++) {
        if (r >= state.solidBottomRow) {
          expect(state.showcaseHidden[c][r]).toBe(false)
          expect(state.showcaseRole[c][r]).toBe(0)
        }
        if (state.showcaseRole[c][r] === 1) {
          coreCount++
          expect(state.showcaseHidden[c][r]).toBe(true)
          const { cx, cy } = getHeroCellCenter(c, r, state.profile)
          const distFromCenter = Math.hypot(cx - 1000, cy - 440)
          if (distFromCenter < 30) {
            centerStart = Math.min(centerStart, state.startTime[c][r])
          } else if (distFromCenter > 210) {
            edgeStart = Math.max(edgeStart, state.startTime[c][r])
          }
        } else if (state.showcaseRole[c][r] === 2 && state.showcaseHidden[c][r]) {
          rimHiddenCount++
        }
      }
    }

    expect(coreCount).toBeGreaterThan(80)
    expect(rimHiddenCount).toBeGreaterThan(0)
    expect(centerStart).toBeLessThan(edgeStart)
    expect(hasActiveAnimations(state, 1050)).toBe(true)
    expect(hasActiveAnimations(state, 2500)).toBe(false)
  })

  it('keeps showcase rim organic, connected, and island-free across 150 edge ticks', () => {
    const state = createHeroHexFieldState({
      width: 1440,
      heroHeight: 900,
      seed: 614657
    })
    const rng = createSeededRng(9001)
    const rect: HeroPhotoWindowRect = { x: 760, y: 260, width: 480, height: 360 }

    openHeroPhotoWindow(state, rect, 1200, 1000, rng)

    let now = 2500
    let toggles = 0
    for (let i = 0; i < 150; i++) {
      now += 280
      const res = tickShowcaseEdge(state, now, rng, 1800)
      if (res) {
        toggles++
        expect(state.showcaseRole[res.col][res.row]).toBe(2)
      }
      expect(isShowcaseHoleValid(state)).toEqual({ connected: true, noStrandedIslands: true })
    }

    expect(toggles).toBeGreaterThan(20)
  })

  it('closes showcase window inward and restores all cells cleanly without affecting cursor hole', () => {
    const state = createHeroHexFieldState({
      width: 1440,
      heroHeight: 900,
      seed: 614657
    })
    const rng = createSeededRng(777)
    const rect: HeroPhotoWindowRect = { x: 760, y: 260, width: 480, height: 360 }

    openHeroPhotoWindow(state, rect, 1200, 1000, rng)
    const cursorConfig: HeroCursorConfig = { minRadius: 2, maxRadius: 4, animationDurationSeconds: 0.8 }
    applyHeroCursorAtCell(state, 10, 10, cursorConfig, 2500, rng)
    expect(state.cursorHidden[10][10]).toBe(true)

    const closeRes = closeHeroPhotoWindow(state, 1200, 3000, rng)
    expect(closeRes.changed).toBe(true)
    expect(state.showcaseOpen).toBe(false)
    expect(state.cursorHidden[10][10]).toBe(true)

    for (let c = 0; c < state.cols; c++) {
      for (let r = 0; r < state.totalRows; r++) {
        expect(state.showcaseHidden[c][r]).toBe(false)
        expect(state.showcaseRole[c][r]).toBe(0)
      }
    }

    expect(getCellVisualState(state, 10, 10, 5000).opacity).toBe(0)

    clearHeroCursor(state, cursorConfig, 5000)
    expect(getCellVisualState(state, 10, 10, 6200).opacity).toBe(1)

    openHeroPhotoWindow(state, rect, 1000, 6500, rng)
    const moved = repositionOpenShowcaseWindow(state, { x: 720, y: 240, width: 440, height: 330 }, 7000, rng)
    expect(moved).toBe(true)
    expect(isShowcaseHoleValid(state)).toEqual({ connected: true, noStrandedIslands: true })
  })
})
