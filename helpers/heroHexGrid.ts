import { createSeededRng, getHexNeighbors } from '~/helpers/hexGrid'

import type { HexCellCoord } from '~/helpers/hexGrid'

export type HeroBreakpointMode = 'mobile' | 'tablet' | 'desktop'

export interface HeroHexProfile {
  mode: HeroBreakpointMode
  hexStep: number
  gap: number
  edgeOffset: number
  radius: number
  dx: number
  dy: number
}

export interface CubeCoord {
  q: number
  r: number
  s: number
}

export interface HeroHexDimensions {
  cols: number
  solidBottomRow: number
  fringeRows: number
  totalRows: number
  canvasHeight: number
}

export interface HeroHexFieldConfig {
  width: number
  heroHeight: number
  seed?: number
  rng?: () => number
}

export interface HeroCursorConfig {
  minRadius: number
  maxRadius: number
  animationDurationSeconds?: number
}

export interface HeroFringeToggleResult {
  col: number
  row: number
  nextActive: boolean
}

export interface HeroCursorEdgeResult {
  col: number
  row: number
  cursorHidden: boolean
}

export interface HeroPhotoWindowRect {
  x: number
  y: number
  width: number
  height: number
}

export type HeroShowcaseCellRole = 0 | 1 | 2

export interface HeroShowcaseTransitionResult {
  changed: boolean
  totalDurationMs: number
}

export interface HeroShowcaseEdgeResult {
  col: number
  row: number
  showcaseHidden: boolean
}

export interface HeroCellVisualState {
  progress: number
  opacity: number
  scale: number
}

export interface HeroHexFieldState {
  width: number
  heroHeight: number
  profile: HeroHexProfile
  cols: number
  solidBottomRow: number
  fringeRows: number
  totalRows: number
  canvasHeight: number
  baseDepth: number[]
  baseActive: boolean[][]
  cursorHidden: boolean[][]
  showcaseHidden: boolean[][]
  showcaseRole: HeroShowcaseCellRole[][]
  fringeCooldownUntil: number[][]
  fringeAnimationEndAt: number[][]
  cursorCooldownUntil: number[][]
  cursorAnimationEndAt: number[][]
  showcaseCooldownUntil: number[][]
  showcaseAnimationEndAt: number[][]
  fromProgress: number[][]
  toProgress: number[][]
  startTime: number[][]
  durationMs: number[][]
  targetActiveCount: number
  phase1: number
  phase2: number
  cursorActive: boolean
  cursorCol: number | null
  cursorRow: number | null
  cursorMinRadius: number
  cursorMaxRadius: number
  cursorTargetRimCount: number
  showcaseOpen: boolean
  showcaseRect: HeroPhotoWindowRect | null
  showcaseTargetRimCount: number
}

export const HERO_FRINGE_ROWS = 4
export const HERO_MIN_SCALE = 0.72
export const HERO_FRINGE_ANIMATION_DURATION_MS = 1800
export const HERO_CURSOR_ANIMATION_DURATION_MS = 800

export const HERO_UNIT_HEX_VERTICES: ReadonlyArray<readonly [number, number]> = Array.from({ length: 6 }, (_, i) => {
  const angle = (i * Math.PI) / 3
  return [Math.cos(angle), Math.sin(angle)] as const
})

const SQRT_3 = Math.sqrt(3)

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value
}

export function getHeroHexProfile(width: number): HeroHexProfile {
  const safeWidth = Number.isFinite(width) ? width : 1024

  if (safeWidth >= 1024) {
    const hexStep = 16.5
    const gap = 2.5
    return {
      mode: 'desktop',
      hexStep,
      gap,
      edgeOffset: 8,
      radius: hexStep - gap / SQRT_3,
      dx: 1.5 * hexStep,
      dy: SQRT_3 * hexStep
    }
  }

  if (safeWidth >= 768) {
    const hexStep = 14
    const gap = 2.2
    return {
      mode: 'tablet',
      hexStep,
      gap,
      edgeOffset: 6,
      radius: hexStep - gap / SQRT_3,
      dx: 1.5 * hexStep,
      dy: SQRT_3 * hexStep
    }
  }

  const hexStep = 18
  const gap = 2.4
  return {
    mode: 'mobile',
    hexStep,
    gap,
    edgeOffset: 6,
    radius: hexStep - gap / SQRT_3,
    dx: 1.5 * hexStep,
    dy: SQRT_3 * hexStep
  }
}

export function getHeroCellCenter(col: number, row: number, profile: HeroHexProfile): { cx: number; cy: number } {
  const cx = profile.edgeOffset + col * profile.dx
  const cy = row * profile.dy + ((col & 1) !== 0 ? profile.dy / 2 : 0)
  return { cx: normalizeZero(cx), cy: normalizeZero(cy) }
}

export function oddQToCube(col: number, row: number): CubeCoord {
  const q = normalizeZero(col)
  const r = normalizeZero(row - (col - (col & 1)) / 2)
  const s = normalizeZero(-q - r)
  return { q, r, s }
}

export function hexDistanceOddQ(colA: number, rowA: number, colB: number, rowB: number): number {
  const a = oddQToCube(colA, rowA)
  const b = oddQToCube(colB, rowB)
  return (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.s - b.s)) / 2
}

export function pixelToOddQ(px: number, py: number, profile: HeroHexProfile): HexCellCoord {
  const approxCol = Math.round((px - profile.edgeOffset) / profile.dx)
  let bestCol = approxCol
  let bestRow = Math.round((py - ((approxCol & 1) !== 0 ? profile.dy / 2 : 0)) / profile.dy)
  let bestDistSq = Number.POSITIVE_INFINITY

  for (let dc = -1; dc <= 1; dc++) {
    const c = approxCol + dc
    const colOffset = (c & 1) !== 0 ? profile.dy / 2 : 0
    const centerRow = Math.round((py - colOffset) / profile.dy)
    for (let dr = -1; dr <= 1; dr++) {
      const r = centerRow + dr
      const { cx, cy } = getHeroCellCenter(c, r, profile)
      const distX = cx - px
      const distY = cy - py
      const distSq = distX * distX + distY * distY
      if (distSq < bestDistSq) {
        bestDistSq = distSq
        bestCol = c
        bestRow = r
      }
    }
  }

  return {
    col: normalizeZero(bestCol),
    row: normalizeZero(bestRow)
  }
}

export function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  if (clamped < 0.5) {
    return 4 * clamped * clamped * clamped
  }
  const factor = -2 * clamped + 2
  return 1 - (factor * factor * factor) / 2
}

export function computeHeroGridDimensions(
  width: number,
  heroHeight: number,
  profile: HeroHexProfile
): HeroHexDimensions {
  const safeWidth = Number.isFinite(width) ? Math.max(1, width) : 1024
  const safeHeight = Number.isFinite(heroHeight) ? Math.max(1, heroHeight) : 900
  const cols = Math.ceil((safeWidth + profile.radius * 2) / profile.dx) + 2
  const solidBottomRow = Math.ceil((safeHeight + profile.radius) / profile.dy)
  const fringeRows = HERO_FRINGE_ROWS
  const totalRows = solidBottomRow + fringeRows
  const canvasHeight = Math.max(1, Math.ceil(totalRows * profile.dy))
  return {
    cols,
    solidBottomRow,
    fringeRows,
    totalRows,
    canvasHeight
  }
}

function createNumberMatrix(cols: number, rows: number, initialValue: number): number[][] {
  return Array.from({ length: cols }, () => new Array<number>(rows).fill(initialValue))
}

function createBooleanMatrix(cols: number, rows: number, initialValue: boolean): boolean[][] {
  return Array.from({ length: cols }, () => new Array<boolean>(rows).fill(initialValue))
}

function createShowcaseRoleMatrix(cols: number, rows: number): HeroShowcaseCellRole[][] {
  return Array.from({ length: cols }, () => new Array<HeroShowcaseCellRole>(rows).fill(0))
}

function computeColBaseDepth(
  col: number,
  minDepth: number,
  maxDepth: number,
  phase1: number,
  phase2: number,
  rng: () => number
): number {
  const wave = 0.5 + 0.26 * Math.sin(col * 0.27 + phase1) + 0.16 * Math.cos(col * 0.63 + phase2) + (rng() - 0.5) * 0.24
  const clamped = Math.max(0, Math.min(1, wave))
  return Math.round(minDepth + clamped * (maxDepth - minDepth))
}

function canReachSolidAnchor(state: HeroHexFieldState, startCol: number, startRow: number): boolean {
  if (startRow < state.solidBottomRow) {
    return state.baseActive[startCol][startRow]
  }

  const visited = new Set<number>()
  visited.add(startCol * state.totalRows + startRow)
  const queue: HexCellCoord[] = [{ col: startCol, row: startRow }]
  let head = 0

  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (!state.baseActive[n.col][n.row]) {
        continue
      }
      if (n.row < state.solidBottomRow) {
        return true
      }
      const key = n.col * state.totalRows + n.row
      if (!visited.has(key)) {
        visited.add(key)
        queue.push(n)
      }
    }
  }

  return false
}

function repairFringeConnectivity(state: HeroHexFieldState): void {
  if (state.cols <= 0 || state.totalRows <= 0 || state.solidBottomRow <= 0) {
    return
  }

  const visited = createBooleanMatrix(state.cols, state.totalRows, false)
  const queue: HexCellCoord[] = []
  const anchorRow = state.solidBottomRow - 1

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.solidBottomRow; r++) {
      state.baseActive[c][r] = true
      visited[c][r] = true
    }
    queue.push({ col: c, row: anchorRow })
  }

  let head = 0
  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (n.row >= state.solidBottomRow && state.baseActive[n.col][n.row] && !visited[n.col][n.row]) {
        visited[n.col][n.row] = true
        queue.push(n)
      }
    }
  }

  for (let c = 0; c < state.cols; c++) {
    for (let r = state.solidBottomRow; r < state.totalRows; r++) {
      if (state.baseActive[c][r] && !visited[c][r]) {
        state.baseActive[c][r] = false
      }
    }
  }
}

export function isFringeConnected(state: HeroHexFieldState): boolean {
  if (state.cols <= 0 || state.totalRows <= 0 || state.solidBottomRow <= 0) {
    return true
  }

  const visited = createBooleanMatrix(state.cols, state.totalRows, false)
  const queue: HexCellCoord[] = []
  let totalActive = 0

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.solidBottomRow; r++) {
      if (!state.baseActive[c][r]) {
        return false
      }
      totalActive++
      visited[c][r] = true
      if (r === state.solidBottomRow - 1) {
        queue.push({ col: c, row: r })
      }
    }
    for (let r = state.solidBottomRow; r < state.totalRows; r++) {
      if (state.baseActive[c][r]) {
        totalActive++
      }
    }
  }

  let visitedFringe = state.cols * state.solidBottomRow
  let head = 0
  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (state.baseActive[n.col][n.row] && !visited[n.col][n.row]) {
        visited[n.col][n.row] = true
        visitedFringe++
        queue.push(n)
      }
    }
  }

  return visitedFringe === totalActive
}

function countActiveBaseCells(state: HeroHexFieldState): number {
  let count = state.cols * state.solidBottomRow
  for (let c = 0; c < state.cols; c++) {
    for (let r = state.solidBottomRow; r < state.totalRows; r++) {
      if (state.baseActive[c][r]) {
        count++
      }
    }
  }
  return count
}

export function bordersEmptySpaceFringe(state: HeroHexFieldState, col: number, row: number, now: number): boolean {
  if (!state.baseActive[col]?.[row]) {
    return false
  }
  if (row === state.totalRows - 1) {
    return true
  }
  const neighbors = getHexNeighbors(col, row, state.cols, state.totalRows)
  return neighbors.some((n) => !state.baseActive[n.col][n.row] && now >= state.fringeAnimationEndAt[n.col][n.row])
}

export function canRemoveFringeHex(
  state: HeroHexFieldState,
  col: number,
  row: number,
  now = Number.POSITIVE_INFINITY
): boolean {
  if (col < 0 || col >= state.cols || row < state.solidBottomRow || row >= state.totalRows) {
    return false
  }
  if (!state.baseActive[col][row]) {
    return false
  }

  const minAllowedRow = state.solidBottomRow + Math.max(0, state.baseDepth[col] - 2)
  if (row < minAllowedRow) {
    return false
  }

  if (!bordersEmptySpaceFringe(state, col, row, now)) {
    return false
  }

  const neighbors = getHexNeighbors(col, row, state.cols, state.totalRows)
  state.baseActive[col][row] = false
  let staysConnected = true

  for (const n of neighbors) {
    if (n.row >= state.solidBottomRow && state.baseActive[n.col][n.row] && !canReachSolidAnchor(state, n.col, n.row)) {
      staysConnected = false
      break
    }
  }

  state.baseActive[col][row] = true
  return staysConnected
}

export function canAddFringeHex(
  state: HeroHexFieldState,
  col: number,
  row: number,
  now = Number.POSITIVE_INFINITY
): boolean {
  if (col < 0 || col >= state.cols || row < state.solidBottomRow || row >= state.totalRows) {
    return false
  }
  if (state.baseActive[col][row]) {
    return false
  }

  const maxAllowedRow = Math.min(state.totalRows - 1, state.solidBottomRow + state.baseDepth[col])
  if (row > maxAllowedRow) {
    return false
  }

  const neighbors = getHexNeighbors(col, row, state.cols, state.totalRows)
  return neighbors.some((n) => state.baseActive[n.col][n.row] && now >= state.fringeAnimationEndAt[n.col][n.row])
}

function collectFringeToggleCandidates(
  state: HeroHexFieldState,
  now: number
): {
  removeCandidates: HexCellCoord[]
  addCandidates: Array<HexCellCoord & { weight: number }>
} {
  const removeCandidates: HexCellCoord[] = []
  const addCandidates: Array<HexCellCoord & { weight: number }> = []

  for (let c = 0; c < state.cols; c++) {
    for (let r = state.solidBottomRow; r < state.totalRows; r++) {
      if (now < state.fringeCooldownUntil[c][r]) {
        continue
      }
      if (state.baseActive[c][r]) {
        if (canRemoveFringeHex(state, c, r, now)) {
          removeCandidates.push({ col: c, row: r })
        }
      } else if (canAddFringeHex(state, c, r, now)) {
        const activeNeighborCount = getHexNeighbors(c, r, state.cols, state.totalRows).filter(
          (n) => state.baseActive[n.col][n.row]
        ).length
        addCandidates.push({
          col: c,
          row: r,
          weight: activeNeighborCount >= 2 ? 3 : 1
        })
      }
    }
  }

  return { removeCandidates, addCandidates }
}

function pickWeightedCandidate(candidates: Array<HexCellCoord & { weight: number }>, rng: () => number): HexCellCoord {
  let totalWeight = 0
  for (const item of candidates) {
    totalWeight += item.weight
  }
  let threshold = rng() * totalWeight
  for (const item of candidates) {
    threshold -= item.weight
    if (threshold <= 0) {
      return { col: item.col, row: item.row }
    }
  }
  const last = candidates[candidates.length - 1]
  return { col: last.col, row: last.row }
}

export function getCellProgress(state: HeroHexFieldState, col: number, row: number, now: number): number {
  const start = state.startTime[col][row]
  const duration = state.durationMs[col][row]
  const from = state.fromProgress[col][row]
  const to = state.toProgress[col][row]

  if (duration <= 0 || now >= start + duration) {
    return to
  }
  if (now <= start) {
    return from
  }
  const rawT = (now - start) / duration
  const eased = easeInOutCubic(rawT)
  const value = from + (to - from) * eased
  return Math.max(0, Math.min(1, value))
}

export function getCellVisualState(
  state: HeroHexFieldState,
  col: number,
  row: number,
  now: number
): HeroCellVisualState {
  const progress = getCellProgress(state, col, row, now)
  const scale = HERO_MIN_SCALE + (1 - HERO_MIN_SCALE) * progress
  return {
    progress,
    opacity: progress,
    scale
  }
}

export function hasActiveAnimations(state: HeroHexFieldState, now: number): boolean {
  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      const duration = state.durationMs[c][r]
      if (duration <= 0) {
        continue
      }
      if (state.fromProgress[c][r] !== state.toProgress[c][r] && now < state.startTime[c][r] + duration) {
        return true
      }
    }
  }
  return false
}

function syncCellTransition(
  state: HeroHexFieldState,
  col: number,
  row: number,
  now: number,
  durationMs: number,
  delayMs = 0
): boolean {
  const targetVisible = state.baseActive[col][row] && !state.cursorHidden[col][row] && !state.showcaseHidden[col][row]
  const nextTarget = targetVisible ? 1 : 0
  if (state.toProgress[col][row] === nextTarget) {
    return false
  }

  const currentProgress = getCellProgress(state, col, row, now)
  const safeDuration = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0
  const safeDelay = Number.isFinite(delayMs) ? Math.max(0, delayMs) : 0
  const distance = Math.abs(nextTarget - currentProgress)

  if (safeDuration <= 0 || distance < 1e-6) {
    state.fromProgress[col][row] = nextTarget
    state.toProgress[col][row] = nextTarget
    state.startTime[col][row] = now
    state.durationMs[col][row] = 0
    return true
  }

  const effectiveDuration = Math.max(16, Math.round(safeDuration * distance))
  state.fromProgress[col][row] = currentProgress
  state.toProgress[col][row] = nextTarget
  state.startTime[col][row] = now + safeDelay
  state.durationMs[col][row] = effectiveDuration
  return true
}

export function pickNextFringeToggle(
  state: HeroHexFieldState,
  now: number,
  rng: () => number = Math.random,
  animationDurationMs: number = HERO_FRINGE_ANIMATION_DURATION_MS
): HeroFringeToggleResult | null {
  if (state.cols <= 0 || state.totalRows <= state.solidBottomRow) {
    return null
  }

  const { removeCandidates, addCandidates } = collectFringeToggleCandidates(state, now)
  if (removeCandidates.length === 0 && addCandidates.length === 0) {
    return null
  }

  let shouldRemove = false
  if (removeCandidates.length > 0 && addCandidates.length > 0) {
    const activeCount = countActiveBaseCells(state)
    let removeProb = 0.5
    if (activeCount > state.targetActiveCount) {
      removeProb = 0.62
    } else if (activeCount < state.targetActiveCount) {
      removeProb = 0.38
    }
    shouldRemove = rng() < removeProb
  } else {
    shouldRemove = removeCandidates.length > 0
  }

  const chosen = shouldRemove
    ? removeCandidates[Math.floor(rng() * removeCandidates.length)]
    : pickWeightedCandidate(addCandidates, rng)

  const safeDurationMs = Number.isFinite(animationDurationMs)
    ? Math.max(0, Math.round(animationDurationMs))
    : HERO_FRINGE_ANIMATION_DURATION_MS
  const restMs = Math.min(400, Math.round(safeDurationMs * 0.25))
  const nextActive = !shouldRemove

  state.baseActive[chosen.col][chosen.row] = nextActive
  state.fringeAnimationEndAt[chosen.col][chosen.row] = now + safeDurationMs
  state.fringeCooldownUntil[chosen.col][chosen.row] = now + safeDurationMs + restMs
  syncCellTransition(state, chosen.col, chosen.row, now, safeDurationMs)

  return {
    col: chosen.col,
    row: chosen.row,
    nextActive
  }
}

export function normalizeCursorRadii(cursor: HeroCursorConfig): { minRadius: number; maxRadius: number } {
  if (!Number.isFinite(cursor.maxRadius) || cursor.maxRadius <= 0) {
    return { minRadius: 0, maxRadius: 0 }
  }
  const minRadius = Number.isFinite(cursor.minRadius) ? Math.max(0, Math.round(cursor.minRadius)) : 0
  const maxRadius = Math.max(minRadius, Math.round(cursor.maxRadius))
  return { minRadius, maxRadius }
}

function getCursorDurationMs(cursor: HeroCursorConfig): number {
  if (typeof cursor.animationDurationSeconds === 'number' && Number.isFinite(cursor.animationDurationSeconds)) {
    return Math.max(0, Math.round(cursor.animationDurationSeconds * 1000))
  }
  return HERO_CURSOR_ANIMATION_DURATION_MS
}

function getHoleBounds(
  state: HeroHexFieldState,
  centerCol: number,
  centerRow: number,
  radius: number
): { minCol: number; maxCol: number; minRow: number; maxRow: number } {
  const pad = radius + 1
  return {
    minCol: Math.max(0, centerCol - pad),
    maxCol: Math.min(state.cols - 1, centerCol + pad),
    minRow: Math.max(0, centerRow - pad),
    maxRow: Math.min(state.totalRows - 1, centerRow + pad)
  }
}

function repairCursorHole(
  state: HeroHexFieldState,
  centerCol: number,
  centerRow: number,
  minRadius: number,
  maxRadius: number
): void {
  const { minCol, maxCol, minRow, maxRow } = getHoleBounds(state, centerCol, centerRow, maxRadius)
  const visitedCore = new Set<number>()
  const coreQueue: HexCellCoord[] = []
  let bestFallbackDist = Number.POSITIVE_INFINITY

  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, centerCol, centerRow)
      if (dist <= minRadius) {
        state.cursorHidden[c][r] = true
        visitedCore.add(c * state.totalRows + r)
        coreQueue.push({ col: c, row: r })
      } else if (dist > maxRadius) {
        state.cursorHidden[c][r] = false
      } else if (state.cursorHidden[c][r] && dist < bestFallbackDist) {
        bestFallbackDist = dist
      }
    }
  }

  if (coreQueue.length === 0 && Number.isFinite(bestFallbackDist)) {
    for (let c = minCol; c <= maxCol; c++) {
      for (let r = minRow; r <= maxRow; r++) {
        if (state.cursorHidden[c][r] && hexDistanceOddQ(c, r, centerCol, centerRow) === bestFallbackDist) {
          visitedCore.add(c * state.totalRows + r)
          coreQueue.push({ col: c, row: r })
        }
      }
    }
  }

  let head = 0
  while (head < coreQueue.length) {
    const curr = coreQueue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (!state.cursorHidden[n.col][n.row]) {
        continue
      }
      if (hexDistanceOddQ(n.col, n.row, centerCol, centerRow) > maxRadius) {
        continue
      }
      const key = n.col * state.totalRows + n.row
      if (!visitedCore.has(key)) {
        visitedCore.add(key)
        coreQueue.push(n)
      }
    }
  }

  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, centerCol, centerRow)
      if (dist > minRadius && dist <= maxRadius && state.cursorHidden[c][r]) {
        if (!visitedCore.has(c * state.totalRows + r)) {
          state.cursorHidden[c][r] = false
        }
      }
    }
  }

  const visitedExterior = new Set<number>()
  const exteriorQueue: HexCellCoord[] = []
  let hasExteriorSeed = false

  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      if (hexDistanceOddQ(c, r, centerCol, centerRow) === maxRadius + 1) {
        hasExteriorSeed = true
        visitedExterior.add(c * state.totalRows + r)
        exteriorQueue.push({ col: c, row: r })
      }
    }
  }

  if (!hasExteriorSeed) {
    return
  }

  let extHead = 0
  while (extHead < exteriorQueue.length) {
    const curr = exteriorQueue[extHead++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (state.cursorHidden[n.col][n.row]) {
        continue
      }
      if (hexDistanceOddQ(n.col, n.row, centerCol, centerRow) > maxRadius) {
        continue
      }
      const key = n.col * state.totalRows + n.row
      if (!visitedExterior.has(key)) {
        visitedExterior.add(key)
        exteriorQueue.push(n)
      }
    }
  }

  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, centerCol, centerRow)
      if (dist <= maxRadius && !state.cursorHidden[c][r]) {
        if (!visitedExterior.has(c * state.totalRows + r)) {
          state.cursorHidden[c][r] = true
        }
      }
    }
  }
}

export function isCursorHoleValid(state: HeroHexFieldState): { connected: boolean; noStrandedIslands: boolean } {
  if (!state.cursorActive || state.cursorCol === null || state.cursorRow === null || state.cursorMaxRadius <= 0) {
    return { connected: true, noStrandedIslands: true }
  }

  const cc = state.cursorCol
  const cr = state.cursorRow
  const minR = state.cursorMinRadius
  const maxR = state.cursorMaxRadius

  const visitedCore = new Set<number>()
  const coreQueue: HexCellCoord[] = []
  let hiddenCount = 0

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      const dist = hexDistanceOddQ(c, r, cc, cr)
      if (dist <= minR) {
        if (!state.cursorHidden[c][r]) {
          return { connected: false, noStrandedIslands: false }
        }
        visitedCore.add(c * state.totalRows + r)
        coreQueue.push({ col: c, row: r })
      } else if (dist > maxR && state.cursorHidden[c][r]) {
        return { connected: false, noStrandedIslands: false }
      }
      if (state.cursorHidden[c][r]) {
        hiddenCount++
      }
    }
  }

  let head = 0
  while (head < coreQueue.length) {
    const curr = coreQueue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (state.cursorHidden[n.col][n.row]) {
        const key = n.col * state.totalRows + n.row
        if (!visitedCore.has(key)) {
          visitedCore.add(key)
          coreQueue.push(n)
        }
      }
    }
  }

  const connected = visitedCore.size === hiddenCount

  const { minCol, maxCol, minRow, maxRow } = getHoleBounds(state, cc, cr, maxR)
  const visitedExterior = new Set<number>()
  const exteriorQueue: HexCellCoord[] = []
  let hasExteriorSeed = false

  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      if (hexDistanceOddQ(c, r, cc, cr) === maxR + 1) {
        hasExteriorSeed = true
        visitedExterior.add(c * state.totalRows + r)
        exteriorQueue.push({ col: c, row: r })
      }
    }
  }

  if (!hasExteriorSeed) {
    return { connected, noStrandedIslands: true }
  }

  let extHead = 0
  while (extHead < exteriorQueue.length) {
    const curr = exteriorQueue[extHead++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (!state.cursorHidden[n.col][n.row] && hexDistanceOddQ(n.col, n.row, cc, cr) <= maxR) {
        const key = n.col * state.totalRows + n.row
        if (!visitedExterior.has(key)) {
          visitedExterior.add(key)
          exteriorQueue.push(n)
        }
      }
    }
  }

  let noStrandedIslands = true
  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, cc, cr)
      if (dist <= maxR && !state.cursorHidden[c][r] && !visitedExterior.has(c * state.totalRows + r)) {
        noStrandedIslands = false
        break
      }
    }
    if (!noStrandedIslands) {
      break
    }
  }

  return { connected, noStrandedIslands }
}

function canRimCellReachCore(
  state: HeroHexFieldState,
  startCol: number,
  startRow: number,
  centerCol: number,
  centerRow: number,
  minRadius: number,
  maxRadius: number
): boolean {
  const startDist = hexDistanceOddQ(startCol, startRow, centerCol, centerRow)
  if (startDist <= minRadius) {
    return state.cursorHidden[startCol][startRow]
  }

  const visited = new Set<number>()
  visited.add(startCol * state.totalRows + startRow)
  const queue: HexCellCoord[] = [{ col: startCol, row: startRow }]
  let head = 0

  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (!state.cursorHidden[n.col][n.row]) {
        continue
      }
      const d = hexDistanceOddQ(n.col, n.row, centerCol, centerRow)
      if (d <= minRadius) {
        return true
      }
      if (d <= maxRadius) {
        const key = n.col * state.totalRows + n.row
        if (!visited.has(key)) {
          visited.add(key)
          queue.push(n)
        }
      }
    }
  }

  return false
}

function canSolidCellReachExterior(
  state: HeroHexFieldState,
  startCol: number,
  startRow: number,
  centerCol: number,
  centerRow: number,
  maxRadius: number
): boolean {
  const startDist = hexDistanceOddQ(startCol, startRow, centerCol, centerRow)
  if (startDist > maxRadius) {
    return !state.cursorHidden[startCol][startRow]
  }

  const visited = new Set<number>()
  visited.add(startCol * state.totalRows + startRow)
  const queue: HexCellCoord[] = [{ col: startCol, row: startRow }]
  let head = 0

  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, state.totalRows)
    for (const n of neighbors) {
      if (state.cursorHidden[n.col][n.row]) {
        continue
      }
      const d = hexDistanceOddQ(n.col, n.row, centerCol, centerRow)
      if (d > maxRadius) {
        return true
      }
      const key = n.col * state.totalRows + n.row
      if (!visited.has(key)) {
        visited.add(key)
        queue.push(n)
      }
    }
  }

  return false
}

export function clearHeroCursor(state: HeroHexFieldState, cursor: HeroCursorConfig | number, now: number): boolean {
  const durationMs = typeof cursor === 'number' ? Math.max(0, Math.round(cursor)) : getCursorDurationMs(cursor)
  const prevCol = state.cursorCol
  const prevRow = state.cursorRow
  const maxStaggerMs = durationMs > 0 ? Math.min(120, Math.round(durationMs * 0.15)) : 0
  const maxDist = Math.max(1, state.cursorMaxRadius)
  let changed = false

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      if (!state.cursorHidden[c][r]) {
        continue
      }
      state.cursorHidden[c][r] = false
      let delayMs = 0
      if (maxStaggerMs > 0 && prevCol !== null && prevRow !== null) {
        const dist = hexDistanceOddQ(c, r, prevCol, prevRow)
        const ratio = Math.max(0, Math.min(1, (maxDist - dist) / maxDist))
        delayMs = Math.round(ratio * maxStaggerMs)
      }
      if (syncCellTransition(state, c, r, now, durationMs, delayMs)) {
        changed = true
      }
    }
  }

  state.cursorActive = false
  state.cursorCol = null
  state.cursorRow = null
  state.cursorMinRadius = 0
  state.cursorMaxRadius = 0
  state.cursorTargetRimCount = 0
  return changed
}

export function applyHeroCursorAtCell(
  state: HeroHexFieldState,
  cursorCol: number,
  cursorRow: number,
  cursor: HeroCursorConfig,
  now: number,
  rng: () => number = Math.random
): boolean {
  const { minRadius, maxRadius } = normalizeCursorRadii(cursor)
  const durationMs = getCursorDurationMs(cursor)

  if (maxRadius <= 0) {
    return clearHeroCursor(state, durationMs, now)
  }

  if (
    state.cursorActive &&
    state.cursorCol === cursorCol &&
    state.cursorRow === cursorRow &&
    state.cursorMinRadius === minRadius &&
    state.cursorMaxRadius === maxRadius
  ) {
    return false
  }

  const prevActive = state.cursorActive
  const prevCol = state.cursorCol
  const prevRow = state.cursorRow
  const prevMaxRadius = state.cursorMaxRadius
  const prevMinRadius = state.cursorMinRadius

  const moveDist =
    prevActive && prevCol !== null && prevRow !== null
      ? hexDistanceOddQ(prevCol, prevRow, cursorCol, cursorRow)
      : Number.POSITIVE_INFINITY

  const isFreshOrJump =
    !prevActive || moveDist > maxRadius || prevMinRadius !== minRadius || prevMaxRadius !== maxRadius

  const oldSnapshot = createBooleanMatrix(state.cols, state.totalRows, false)
  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      oldSnapshot[c][r] = state.cursorHidden[c][r]
    }
  }

  if (isFreshOrJump) {
    for (let c = 0; c < state.cols; c++) {
      for (let r = 0; r < state.totalRows; r++) {
        state.cursorHidden[c][r] = false
      }
    }
  } else {
    for (let c = 0; c < state.cols; c++) {
      for (let r = 0; r < state.totalRows; r++) {
        if (state.cursorHidden[c][r] && hexDistanceOddQ(c, r, cursorCol, cursorRow) > maxRadius) {
          state.cursorHidden[c][r] = false
        }
      }
    }
  }

  const { minCol, maxCol, minRow, maxRow } = getHoleBounds(state, cursorCol, cursorRow, maxRadius)
  const span = Math.max(1, maxRadius - minRadius)
  let totalRimCells = 0

  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, cursorCol, cursorRow)
      if (dist <= minRadius) {
        state.cursorHidden[c][r] = true
      } else if (dist <= maxRadius) {
        totalRimCells++
        const rank = dist - minRadius
        const prob = Math.max(0.16, 0.78 - (rank / (span + 0.5)) * 0.55)
        if (isFreshOrJump) {
          state.cursorHidden[c][r] = rng() < prob
        } else if (prevCol !== null && prevRow !== null) {
          const prevDist = hexDistanceOddQ(c, r, prevCol, prevRow)
          if (prevDist > prevMaxRadius) {
            state.cursorHidden[c][r] = rng() < prob * 0.75
          }
        }
      }
    }
  }

  repairCursorHole(state, cursorCol, cursorRow, minRadius, maxRadius)

  let hiddenRimCount = 0
  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, cursorCol, cursorRow)
      if (dist > minRadius && dist <= maxRadius && state.cursorHidden[c][r]) {
        hiddenRimCount++
      }
    }
  }

  const restMs = Math.min(250, Math.round(durationMs * 0.25))
  let anyTransition = false

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      if (oldSnapshot[c][r] !== state.cursorHidden[c][r]) {
        state.cursorAnimationEndAt[c][r] = now + durationMs
        state.cursorCooldownUntil[c][r] = now + durationMs + restMs
      }
      if (syncCellTransition(state, c, r, now, durationMs)) {
        anyTransition = true
      }
    }
  }

  state.cursorActive = true
  state.cursorCol = cursorCol
  state.cursorRow = cursorRow
  state.cursorMinRadius = minRadius
  state.cursorMaxRadius = maxRadius
  state.cursorTargetRimCount =
    isFreshOrJump || state.cursorTargetRimCount <= 0
      ? Math.max(hiddenRimCount, Math.round(totalRimCells * 0.42))
      : state.cursorTargetRimCount

  return anyTransition || isFreshOrJump
}

export function updateHeroCursor(
  state: HeroHexFieldState,
  cursorX: number,
  cursorY: number,
  cursor: HeroCursorConfig,
  now: number,
  rng: () => number = Math.random
): boolean {
  const { col, row } = pixelToOddQ(cursorX, cursorY, state.profile)
  return applyHeroCursorAtCell(state, col, row, cursor, now, rng)
}

export function tickCursorEdge(
  state: HeroHexFieldState,
  now: number,
  rng: () => number = Math.random,
  animationDurationMs: number = HERO_CURSOR_ANIMATION_DURATION_MS
): HeroCursorEdgeResult | null {
  if (
    !state.cursorActive ||
    state.cursorCol === null ||
    state.cursorRow === null ||
    state.cursorMaxRadius <= state.cursorMinRadius
  ) {
    return null
  }

  const cc = state.cursorCol
  const cr = state.cursorRow
  const minR = state.cursorMinRadius
  const maxR = state.cursorMaxRadius
  const { minCol, maxCol, minRow, maxRow } = getHoleBounds(state, cc, cr, maxR)

  let hasExteriorSeed = false
  let hiddenRimCount = 0
  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, cc, cr)
      if (dist === maxR + 1) {
        hasExteriorSeed = true
      } else if (dist > minR && dist <= maxR && state.cursorHidden[c][r]) {
        hiddenRimCount++
      }
    }
  }

  const erodeCandidates: Array<HexCellCoord & { weight: number }> = []
  const regrowCandidates: Array<HexCellCoord & { weight: number }> = []

  for (let c = minCol; c <= maxCol; c++) {
    for (let r = minRow; r <= maxRow; r++) {
      const dist = hexDistanceOddQ(c, r, cc, cr)
      if (dist <= minR || dist > maxR) {
        continue
      }
      if (now < state.cursorCooldownUntil[c][r]) {
        continue
      }

      const neighbors = getHexNeighbors(c, r, state.cols, state.totalRows)
      if (!state.cursorHidden[c][r]) {
        const bordersHole = neighbors.some((n) => state.cursorHidden[n.col][n.row])
        if (!bordersHole) {
          continue
        }
        let keepsExteriorReach = true
        if (hasExteriorSeed) {
          state.cursorHidden[c][r] = true
          for (const n of neighbors) {
            if (
              !state.cursorHidden[n.col][n.row] &&
              hexDistanceOddQ(n.col, n.row, cc, cr) <= maxR &&
              !canSolidCellReachExterior(state, n.col, n.row, cc, cr, maxR)
            ) {
              keepsExteriorReach = false
              break
            }
          }
          state.cursorHidden[c][r] = false
        }
        if (keepsExteriorReach) {
          erodeCandidates.push({
            col: c,
            row: r,
            weight: Math.max(1, maxR - dist + 1)
          })
        }
      } else {
        const bordersSolid = neighbors.some((n) => !state.cursorHidden[n.col][n.row])
        if (!bordersSolid) {
          continue
        }
        state.cursorHidden[c][r] = false
        let keepsCoreConnectivity = true
        for (const n of neighbors) {
          if (state.cursorHidden[n.col][n.row] && !canRimCellReachCore(state, n.col, n.row, cc, cr, minR, maxR)) {
            keepsCoreConnectivity = false
            break
          }
        }
        state.cursorHidden[c][r] = true
        if (keepsCoreConnectivity) {
          regrowCandidates.push({
            col: c,
            row: r,
            weight: Math.max(1, dist - minR)
          })
        }
      }
    }
  }

  if (erodeCandidates.length === 0 && regrowCandidates.length === 0) {
    return null
  }

  let shouldErode = false
  if (erodeCandidates.length > 0 && regrowCandidates.length > 0) {
    let erodeProb = 0.5
    if (hiddenRimCount < state.cursorTargetRimCount) {
      erodeProb = 0.62
    } else if (hiddenRimCount > state.cursorTargetRimCount) {
      erodeProb = 0.38
    }
    shouldErode = rng() < erodeProb
  } else {
    shouldErode = erodeCandidates.length > 0
  }

  const chosen = shouldErode
    ? pickWeightedCandidate(erodeCandidates, rng)
    : pickWeightedCandidate(regrowCandidates, rng)

  const safeDurationMs = Number.isFinite(animationDurationMs)
    ? Math.max(0, Math.round(animationDurationMs))
    : HERO_CURSOR_ANIMATION_DURATION_MS
  const restMs = Math.min(250, Math.round(safeDurationMs * 0.25))

  state.cursorHidden[chosen.col][chosen.row] = shouldErode
  state.cursorAnimationEndAt[chosen.col][chosen.row] = now + safeDurationMs
  state.cursorCooldownUntil[chosen.col][chosen.row] = now + safeDurationMs + restMs
  syncCellTransition(state, chosen.col, chosen.row, now, safeDurationMs)

  return {
    col: chosen.col,
    row: chosen.row,
    cursorHidden: shouldErode
  }
}

export function createHeroHexFieldState(config: HeroHexFieldConfig): HeroHexFieldState {
  const profile = getHeroHexProfile(config.width)
  const dims = computeHeroGridDimensions(config.width, config.heroHeight, profile)
  const rng = config.rng ?? createSeededRng(config.seed ?? 614657)
  const phase1 = rng() * Math.PI * 2
  const phase2 = rng() * Math.PI * 2

  const baseDepth = new Array<number>(dims.cols)
  const baseActive = createBooleanMatrix(dims.cols, dims.totalRows, false)
  const cursorHidden = createBooleanMatrix(dims.cols, dims.totalRows, false)
  const showcaseHidden = createBooleanMatrix(dims.cols, dims.totalRows, false)
  const showcaseRole = createShowcaseRoleMatrix(dims.cols, dims.totalRows)
  const fringeCooldownUntil = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const fringeAnimationEndAt = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const cursorCooldownUntil = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const cursorAnimationEndAt = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const showcaseCooldownUntil = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const showcaseAnimationEndAt = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const fromProgress = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const toProgress = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const startTime = createNumberMatrix(dims.cols, dims.totalRows, 0)
  const durationMs = createNumberMatrix(dims.cols, dims.totalRows, 0)

  for (let c = 0; c < dims.cols; c++) {
    baseDepth[c] = computeColBaseDepth(c, 1, 3, phase1, phase2, rng)
    for (let r = 0; r < dims.solidBottomRow; r++) {
      baseActive[c][r] = true
    }
    const depth = Math.min(dims.fringeRows, baseDepth[c])
    for (let offset = 0; offset < depth; offset++) {
      baseActive[c][dims.solidBottomRow + offset] = true
    }
  }

  const state: HeroHexFieldState = {
    width: config.width,
    heroHeight: config.heroHeight,
    profile,
    cols: dims.cols,
    solidBottomRow: dims.solidBottomRow,
    fringeRows: dims.fringeRows,
    totalRows: dims.totalRows,
    canvasHeight: dims.canvasHeight,
    baseDepth,
    baseActive,
    cursorHidden,
    showcaseHidden,
    showcaseRole,
    fringeCooldownUntil,
    fringeAnimationEndAt,
    cursorCooldownUntil,
    cursorAnimationEndAt,
    showcaseCooldownUntil,
    showcaseAnimationEndAt,
    fromProgress,
    toProgress,
    startTime,
    durationMs,
    targetActiveCount: 0,
    phase1,
    phase2,
    cursorActive: false,
    cursorCol: null,
    cursorRow: null,
    cursorMinRadius: 0,
    cursorMaxRadius: 0,
    cursorTargetRimCount: 0,
    showcaseOpen: false,
    showcaseRect: null,
    showcaseTargetRimCount: 0
  }

  for (let c = 0; c < dims.cols; c++) {
    const frontierRow = dims.solidBottomRow + baseDepth[c] - 1
    if (frontierRow >= dims.solidBottomRow && frontierRow < dims.totalRows && rng() < 0.15) {
      if (canRemoveFringeHex(state, c, frontierRow)) {
        state.baseActive[c][frontierRow] = false
      }
    }
  }

  repairFringeConnectivity(state)
  state.targetActiveCount = countActiveBaseCells(state)

  for (let c = 0; c < dims.cols; c++) {
    for (let r = 0; r < dims.totalRows; r++) {
      const initialVal = state.baseActive[c][r] ? 1 : 0
      state.fromProgress[c][r] = initialVal
      state.toProgress[c][r] = initialVal
    }
  }

  return state
}

export function resizeHeroHexFieldState(
  prev: HeroHexFieldState,
  config: HeroHexFieldConfig,
  now = 0
): HeroHexFieldState {
  const nextProfile = getHeroHexProfile(config.width)
  const nextDims = computeHeroGridDimensions(config.width, config.heroHeight, nextProfile)

  if (
    prev.profile.mode === nextProfile.mode &&
    prev.cols === nextDims.cols &&
    prev.solidBottomRow === nextDims.solidBottomRow
  ) {
    prev.width = config.width
    prev.heroHeight = config.heroHeight
    return prev
  }

  const nextState = createHeroHexFieldState(config)
  if (prev.profile.mode === nextProfile.mode) {
    const sharedCols = Math.min(prev.cols, nextState.cols)
    const sharedRows = Math.min(prev.totalRows, nextState.totalRows)
    for (let c = 0; c < sharedCols; c++) {
      for (let r = nextState.solidBottomRow; r < sharedRows; r++) {
        const currentProgress = getCellProgress(prev, c, r, now)
        const target = nextState.baseActive[c][r] ? 1 : 0
        if (Math.abs(currentProgress - target) > 0.01) {
          nextState.fromProgress[c][r] = currentProgress
          nextState.toProgress[c][r] = target
          nextState.startTime[c][r] = now
          nextState.durationMs[c][r] = 240
        }
      }
    }
  }

  return nextState
}

function computeShowcaseWaveRatio(cx: number, cy: number, rect: HeroPhotoWindowRect): number {
  const centerX = rect.x + rect.width / 2
  const centerY = rect.y + rect.height / 2
  const halfWidth = Math.max(1, rect.width / 2)
  const halfHeight = Math.max(1, rect.height / 2)
  const nx = (cx - centerX) / halfWidth
  const ny = (cy - centerY) / halfHeight
  return Math.min(1.35, Math.hypot(nx, ny)) / 1.35
}

function isRectValid(rect: HeroPhotoWindowRect | null | undefined): rect is HeroPhotoWindowRect {
  return Boolean(
    rect &&
    Number.isFinite(rect.x) &&
    Number.isFinite(rect.y) &&
    Number.isFinite(rect.width) &&
    Number.isFinite(rect.height) &&
    rect.width > 0 &&
    rect.height > 0
  )
}

export function computeShowcaseRoles(
  state: HeroHexFieldState,
  rect: HeroPhotoWindowRect,
  rimRings = 2
): {
  coreCount: number
  ring1: HexCellCoord[]
  ring2: HexCellCoord[]
} {
  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      state.showcaseRole[c][r] = 0
    }
  }

  if (!isRectValid(rect) || state.cols <= 0 || state.solidBottomRow <= 0) {
    return { coreCount: 0, ring1: [], ring2: [] }
  }

  const maxRow = state.solidBottomRow
  const distFromCore = createNumberMatrix(state.cols, maxRow, -1)
  const queue: HexCellCoord[] = []
  let coreCount = 0

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      const { cx, cy } = getHeroCellCenter(c, r, state.profile)
      if (cx >= rect.x && cx <= rect.x + rect.width && cy >= rect.y && cy <= rect.y + rect.height) {
        state.showcaseRole[c][r] = 1
        distFromCore[c][r] = 0
        queue.push({ col: c, row: r })
        coreCount++
      }
    }
  }

  const ring1: HexCellCoord[] = []
  const ring2: HexCellCoord[] = []
  const safeRimRings = Math.max(0, Math.round(rimRings))
  let head = 0

  while (head < queue.length) {
    const curr = queue[head++]
    const nextDist = distFromCore[curr.col][curr.row] + 1
    if (nextDist > safeRimRings) {
      continue
    }
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, maxRow)
    for (const n of neighbors) {
      if (distFromCore[n.col][n.row] !== -1) {
        continue
      }
      distFromCore[n.col][n.row] = nextDist
      state.showcaseRole[n.col][n.row] = 2
      if (nextDist === 1) {
        ring1.push(n)
      } else {
        ring2.push(n)
      }
      queue.push(n)
    }
  }

  return { coreCount, ring1, ring2 }
}

function repairShowcaseHole(state: HeroHexFieldState): void {
  const maxRow = state.solidBottomRow
  if (state.cols <= 0 || maxRow <= 0) {
    return
  }

  const visitedHole = createBooleanMatrix(state.cols, maxRow, false)
  const holeQueue: HexCellCoord[] = []

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      const role = state.showcaseRole[c][r]
      if (role === 1) {
        state.showcaseHidden[c][r] = true
        visitedHole[c][r] = true
        holeQueue.push({ col: c, row: r })
      } else if (role === 0) {
        state.showcaseHidden[c][r] = false
      }
    }
    for (let r = maxRow; r < state.totalRows; r++) {
      state.showcaseHidden[c][r] = false
    }
  }

  let holeHead = 0
  while (holeHead < holeQueue.length) {
    const curr = holeQueue[holeHead++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, maxRow)
    for (const n of neighbors) {
      if (state.showcaseRole[n.col][n.row] === 2 && state.showcaseHidden[n.col][n.row] && !visitedHole[n.col][n.row]) {
        visitedHole[n.col][n.row] = true
        holeQueue.push(n)
      }
    }
  }

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      if (state.showcaseRole[c][r] === 2 && state.showcaseHidden[c][r] && !visitedHole[c][r]) {
        state.showcaseHidden[c][r] = false
      }
    }
  }

  const visitedOutside = createBooleanMatrix(state.cols, maxRow, false)
  const outsideQueue: HexCellCoord[] = []

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      if (state.showcaseRole[c][r] === 0 && !state.showcaseHidden[c][r]) {
        visitedOutside[c][r] = true
        outsideQueue.push({ col: c, row: r })
      }
    }
  }

  if (outsideQueue.length === 0) {
    return
  }

  let extHead = 0
  while (extHead < outsideQueue.length) {
    const curr = outsideQueue[extHead++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, maxRow)
    for (const n of neighbors) {
      if (!state.showcaseHidden[n.col][n.row] && !visitedOutside[n.col][n.row]) {
        visitedOutside[n.col][n.row] = true
        outsideQueue.push(n)
      }
    }
  }

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      if (state.showcaseRole[c][r] === 2 && !state.showcaseHidden[c][r] && !visitedOutside[c][r]) {
        state.showcaseHidden[c][r] = true
      }
    }
  }
}

export function isShowcaseHoleValid(state: HeroHexFieldState): { connected: boolean; noStrandedIslands: boolean } {
  if (!state.showcaseOpen) {
    return { connected: true, noStrandedIslands: true }
  }

  const maxRow = state.solidBottomRow
  const visitedHole = createBooleanMatrix(state.cols, maxRow, false)
  const holeQueue: HexCellCoord[] = []
  let hiddenCount = 0

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      const role = state.showcaseRole[c][r]
      const hidden = state.showcaseHidden[c][r]
      if (role === 1) {
        if (!hidden) {
          return { connected: false, noStrandedIslands: false }
        }
        visitedHole[c][r] = true
        holeQueue.push({ col: c, row: r })
      } else if (role === 0 && hidden) {
        return { connected: false, noStrandedIslands: false }
      }
      if (hidden) {
        hiddenCount++
      }
    }
    for (let r = maxRow; r < state.totalRows; r++) {
      if (state.showcaseHidden[c][r]) {
        return { connected: false, noStrandedIslands: false }
      }
    }
  }

  let holeHead = 0
  while (holeHead < holeQueue.length) {
    const curr = holeQueue[holeHead++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, maxRow)
    for (const n of neighbors) {
      if (state.showcaseHidden[n.col][n.row] && !visitedHole[n.col][n.row]) {
        visitedHole[n.col][n.row] = true
        holeQueue.push(n)
      }
    }
  }

  const connected = holeQueue.length === hiddenCount

  const visitedOutside = createBooleanMatrix(state.cols, maxRow, false)
  const outsideQueue: HexCellCoord[] = []
  let hasOutsideSeed = false

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      if (state.showcaseRole[c][r] === 0 && !state.showcaseHidden[c][r]) {
        hasOutsideSeed = true
        visitedOutside[c][r] = true
        outsideQueue.push({ col: c, row: r })
      }
    }
  }

  if (!hasOutsideSeed) {
    return { connected, noStrandedIslands: true }
  }

  let extHead = 0
  while (extHead < outsideQueue.length) {
    const curr = outsideQueue[extHead++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, maxRow)
    for (const n of neighbors) {
      if (!state.showcaseHidden[n.col][n.row] && !visitedOutside[n.col][n.row]) {
        visitedOutside[n.col][n.row] = true
        outsideQueue.push(n)
      }
    }
  }

  let noStrandedIslands = true
  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      if (state.showcaseRole[c][r] === 2 && !state.showcaseHidden[c][r] && !visitedOutside[c][r]) {
        noStrandedIslands = false
        break
      }
    }
    if (!noStrandedIslands) {
      break
    }
  }

  return { connected, noStrandedIslands }
}

function canShowcaseRimReachCore(state: HeroHexFieldState, startCol: number, startRow: number): boolean {
  if (state.showcaseRole[startCol][startRow] === 1) {
    return state.showcaseHidden[startCol][startRow]
  }
  const maxRow = state.solidBottomRow
  const visited = new Set<number>()
  visited.add(startCol * maxRow + startRow)
  const queue: HexCellCoord[] = [{ col: startCol, row: startRow }]
  let head = 0

  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, maxRow)
    for (const n of neighbors) {
      if (!state.showcaseHidden[n.col][n.row]) {
        continue
      }
      if (state.showcaseRole[n.col][n.row] === 1) {
        return true
      }
      if (state.showcaseRole[n.col][n.row] === 2) {
        const key = n.col * maxRow + n.row
        if (!visited.has(key)) {
          visited.add(key)
          queue.push(n)
        }
      }
    }
  }

  return false
}

function canShowcaseSolidReachOutside(state: HeroHexFieldState, startCol: number, startRow: number): boolean {
  if (state.showcaseRole[startCol][startRow] === 0) {
    return !state.showcaseHidden[startCol][startRow]
  }
  const maxRow = state.solidBottomRow
  const visited = new Set<number>()
  visited.add(startCol * maxRow + startRow)
  const queue: HexCellCoord[] = [{ col: startCol, row: startRow }]
  let head = 0

  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, state.cols, maxRow)
    for (const n of neighbors) {
      if (state.showcaseHidden[n.col][n.row]) {
        continue
      }
      if (state.showcaseRole[n.col][n.row] === 0) {
        return true
      }
      const key = n.col * maxRow + n.row
      if (!visited.has(key)) {
        visited.add(key)
        queue.push(n)
      }
    }
  }

  return false
}

export function openHeroPhotoWindow(
  state: HeroHexFieldState,
  rect: HeroPhotoWindowRect,
  transitionDurationMs: number,
  now: number,
  rng: () => number = Math.random
): HeroShowcaseTransitionResult {
  const safeTotalMs = Number.isFinite(transitionDurationMs) ? Math.max(0, Math.round(transitionDurationMs)) : 0
  if (!isRectValid(rect) || state.cols <= 0 || state.solidBottomRow <= 0) {
    return { changed: false, totalDurationMs: 0 }
  }

  const oldSnapshot = createBooleanMatrix(state.cols, state.totalRows, false)
  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      oldSnapshot[c][r] = state.showcaseHidden[c][r]
    }
  }

  const { coreCount, ring1, ring2 } = computeShowcaseRoles(state, rect, 2)
  if (coreCount === 0) {
    return { changed: false, totalDurationMs: 0 }
  }

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      state.showcaseHidden[c][r] = r < state.solidBottomRow && state.showcaseRole[c][r] === 1
    }
  }

  for (const cell of ring1) {
    state.showcaseHidden[cell.col][cell.row] = rng() < 0.62
  }
  for (const cell of ring2) {
    state.showcaseHidden[cell.col][cell.row] = rng() < 0.26
  }

  repairShowcaseHole(state)

  const totalRimCells = ring1.length + ring2.length
  let hiddenRimCount = 0
  for (const cell of ring1) {
    if (state.showcaseHidden[cell.col][cell.row]) {
      hiddenRimCount++
    }
  }
  for (const cell of ring2) {
    if (state.showcaseHidden[cell.col][cell.row]) {
      hiddenRimCount++
    }
  }

  const perHexMs = safeTotalMs <= 0 ? 0 : Math.max(180, Math.round(safeTotalMs * 0.55))
  const waveSpanMs = safeTotalMs <= 0 ? 0 : Math.max(0, safeTotalMs - perHexMs)
  const restMs = Math.min(350, Math.round(perHexMs * 0.25))
  let changed = false

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      const didFlip = oldSnapshot[c][r] !== state.showcaseHidden[c][r]
      if (
        !didFlip &&
        state.toProgress[c][r] ===
          (state.baseActive[c][r] && !state.cursorHidden[c][r] && !state.showcaseHidden[c][r] ? 1 : 0)
      ) {
        continue
      }
      const { cx, cy } = getHeroCellCenter(c, r, state.profile)
      const normDist = computeShowcaseWaveRatio(cx, cy, rect)
      const wavePos = Math.max(0, Math.min(1, normDist + (rng() - 0.5) * 0.2))
      const delayMs = Math.round(wavePos * waveSpanMs)
      if (didFlip) {
        state.showcaseAnimationEndAt[c][r] = now + delayMs + perHexMs
        state.showcaseCooldownUntil[c][r] = now + delayMs + perHexMs + restMs
      }
      if (syncCellTransition(state, c, r, now, perHexMs, delayMs)) {
        changed = true
      }
    }
  }

  state.showcaseOpen = true
  state.showcaseRect = { ...rect }
  state.showcaseTargetRimCount = Math.max(hiddenRimCount, Math.round(totalRimCells * 0.44))

  return { changed, totalDurationMs: safeTotalMs }
}

export function repositionOpenShowcaseWindow(
  state: HeroHexFieldState,
  rect: HeroPhotoWindowRect,
  now: number,
  rng: () => number = Math.random
): boolean {
  if (!state.showcaseOpen) {
    return false
  }
  const result = openHeroPhotoWindow(state, rect, 260, now, rng)
  return result.changed
}

export function closeHeroPhotoWindow(
  state: HeroHexFieldState,
  transitionDurationMs: number,
  now: number,
  rng: () => number = Math.random
): HeroShowcaseTransitionResult {
  const safeTotalMs = Number.isFinite(transitionDurationMs) ? Math.max(0, Math.round(transitionDurationMs)) : 0
  const rect = state.showcaseRect
  const perHexMs = safeTotalMs <= 0 ? 0 : Math.max(180, Math.round(safeTotalMs * 0.55))
  const waveSpanMs = safeTotalMs <= 0 ? 0 : Math.max(0, safeTotalMs - perHexMs)
  const restMs = Math.min(350, Math.round(perHexMs * 0.25))
  let changed = false

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < state.totalRows; r++) {
      const wasHidden = state.showcaseHidden[c][r]
      state.showcaseHidden[c][r] = false
      state.showcaseRole[c][r] = 0
      if (!wasHidden) {
        continue
      }
      let delayMs = 0
      if (rect && waveSpanMs > 0) {
        const { cx, cy } = getHeroCellCenter(c, r, state.profile)
        const invDist = Math.max(0, 1 - computeShowcaseWaveRatio(cx, cy, rect))
        const wavePos = Math.max(0, Math.min(1, invDist + (rng() - 0.5) * 0.2))
        delayMs = Math.round(wavePos * waveSpanMs)
      }
      state.showcaseAnimationEndAt[c][r] = now + delayMs + perHexMs
      state.showcaseCooldownUntil[c][r] = now + delayMs + perHexMs + restMs
      if (syncCellTransition(state, c, r, now, perHexMs, delayMs)) {
        changed = true
      }
    }
  }

  state.showcaseOpen = false
  state.showcaseRect = null
  state.showcaseTargetRimCount = 0

  return { changed, totalDurationMs: safeTotalMs }
}

export function tickShowcaseEdge(
  state: HeroHexFieldState,
  now: number,
  rng: () => number = Math.random,
  animationDurationMs: number = HERO_FRINGE_ANIMATION_DURATION_MS
): HeroShowcaseEdgeResult | null {
  if (!state.showcaseOpen || !state.showcaseRect || state.cols <= 0 || state.solidBottomRow <= 0) {
    return null
  }

  const maxRow = state.solidBottomRow
  const erodeCandidates: Array<HexCellCoord & { weight: number }> = []
  const regrowCandidates: Array<HexCellCoord & { weight: number }> = []
  let hasOutsideSeed = false
  let hiddenRimCount = 0

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      if (state.showcaseRole[c][r] === 0 && !state.showcaseHidden[c][r]) {
        hasOutsideSeed = true
      } else if (state.showcaseRole[c][r] === 2 && state.showcaseHidden[c][r]) {
        hiddenRimCount++
      }
    }
  }

  for (let c = 0; c < state.cols; c++) {
    for (let r = 0; r < maxRow; r++) {
      if (state.showcaseRole[c][r] !== 2) {
        continue
      }
      if (now < state.showcaseCooldownUntil[c][r]) {
        continue
      }
      const neighbors = getHexNeighbors(c, r, state.cols, maxRow)
      if (!state.showcaseHidden[c][r]) {
        const bordersHole = neighbors.some((n) => state.showcaseHidden[n.col][n.row])
        if (!bordersHole) {
          continue
        }
        let keepsOutsideReach = true
        if (hasOutsideSeed) {
          state.showcaseHidden[c][r] = true
          for (const n of neighbors) {
            if (
              state.showcaseRole[n.col][n.row] === 2 &&
              !state.showcaseHidden[n.col][n.row] &&
              !canShowcaseSolidReachOutside(state, n.col, n.row)
            ) {
              keepsOutsideReach = false
              break
            }
          }
          state.showcaseHidden[c][r] = false
        }
        if (keepsOutsideReach) {
          const bordersCore = neighbors.some((n) => state.showcaseRole[n.col][n.row] === 1)
          erodeCandidates.push({
            col: c,
            row: r,
            weight: bordersCore ? 3 : 1
          })
        }
      } else {
        const bordersSolid = neighbors.some((n) => !state.showcaseHidden[n.col][n.row])
        if (!bordersSolid) {
          continue
        }
        state.showcaseHidden[c][r] = false
        let keepsCoreConnectivity = true
        for (const n of neighbors) {
          if (
            state.showcaseRole[n.col][n.row] === 2 &&
            state.showcaseHidden[n.col][n.row] &&
            !canShowcaseRimReachCore(state, n.col, n.row)
          ) {
            keepsCoreConnectivity = false
            break
          }
        }
        state.showcaseHidden[c][r] = true
        if (keepsCoreConnectivity) {
          const bordersOutside = neighbors.some((n) => state.showcaseRole[n.col][n.row] === 0)
          regrowCandidates.push({
            col: c,
            row: r,
            weight: bordersOutside ? 3 : 1
          })
        }
      }
    }
  }

  if (erodeCandidates.length === 0 && regrowCandidates.length === 0) {
    return null
  }

  let shouldErode = false
  if (erodeCandidates.length > 0 && regrowCandidates.length > 0) {
    let erodeProb = 0.5
    if (hiddenRimCount < state.showcaseTargetRimCount) {
      erodeProb = 0.62
    } else if (hiddenRimCount > state.showcaseTargetRimCount) {
      erodeProb = 0.38
    }
    shouldErode = rng() < erodeProb
  } else {
    shouldErode = erodeCandidates.length > 0
  }

  const chosen = shouldErode
    ? pickWeightedCandidate(erodeCandidates, rng)
    : pickWeightedCandidate(regrowCandidates, rng)

  const safeDurationMs = Number.isFinite(animationDurationMs)
    ? Math.max(0, Math.round(animationDurationMs))
    : HERO_FRINGE_ANIMATION_DURATION_MS
  const restMs = Math.min(400, Math.round(safeDurationMs * 0.25))

  state.showcaseHidden[chosen.col][chosen.row] = shouldErode
  state.showcaseAnimationEndAt[chosen.col][chosen.row] = now + safeDurationMs
  state.showcaseCooldownUntil[chosen.col][chosen.row] = now + safeDurationMs + restMs
  syncCellTransition(state, chosen.col, chosen.row, now, safeDurationMs)

  return {
    col: chosen.col,
    row: chosen.row,
    showcaseHidden: shouldErode
  }
}
