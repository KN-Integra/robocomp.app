export const HEX_ANIMATION_DURATION_MS = 1800

export interface HexGridConfig {
  minDepth: number
  maxDepth: number
  maxCols: number
  rows: number
}

export interface HexCellCoord {
  col: number
  row: number
}

export interface HexStripState {
  maxCols: number
  rows: number
  minDepth: number
  maxDepth: number
  baseDepth: number[]
  active: boolean[][]
  cooldownUntil: number[][]
  animationEndAt: number[][]
  targetActiveCount: number
  phase1: number
  phase2: number
}

export interface HexToggleResult {
  col: number
  row: number
  nextActive: boolean
}

export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 1831565813) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function getHexNeighbors(col: number, row: number, maxCols: number, rows: number): HexCellCoord[] {
  const isOddCol = col % 2 === 1
  const deltas: [number, number][] = isOddCol
    ? [
        [0, -1],
        [0, 1],
        [-1, 0],
        [-1, 1],
        [1, 0],
        [1, 1]
      ]
    : [
        [0, -1],
        [0, 1],
        [-1, -1],
        [-1, 0],
        [1, -1],
        [1, 0]
      ]

  const neighbors: HexCellCoord[] = []
  for (const [dc, dr] of deltas) {
    const nc = col + dc
    const nr = row + dr
    if (nc >= 0 && nc < maxCols && nr >= 0 && nr < rows) {
      neighbors.push({ col: nc, row: nr })
    }
  }
  return neighbors
}

export function computeHexPolygonPoints(cx: number, cy: number, radius: number): string {
  const points: string[] = []
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3
    const px = (cx + radius * Math.cos(angle)).toFixed(2)
    const py = (cy + radius * Math.sin(angle)).toFixed(2)
    points.push(`${px},${py}`)
  }
  return points.join(' ')
}

export function isStripFullyConnected(active: boolean[][], maxCols: number, rows: number): boolean {
  if (rows <= 0 || maxCols <= 0) {
    return true
  }

  const visited = Array.from({ length: maxCols }, () => new Array<boolean>(rows).fill(false))
  const queue: HexCellCoord[] = []
  let totalActive = 0

  for (let c = 0; c < maxCols; c++) {
    for (let r = 0; r < rows; r++) {
      if (active[c][r]) {
        totalActive++
        if (c === 0) {
          visited[c][r] = true
          queue.push({ col: c, row: r })
        }
      }
    }
  }

  let head = 0
  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, maxCols, rows)
    for (const n of neighbors) {
      if (active[n.col][n.row] && !visited[n.col][n.row]) {
        visited[n.col][n.row] = true
        queue.push(n)
      }
    }
  }

  return queue.length === totalActive
}

export function bordersEmptySpace(state: HexStripState, col: number, row: number, now: number): boolean {
  if (!state.active[col][row]) {
    return false
  }
  if (col === state.maxCols - 1) {
    return true
  }
  const neighbors = getHexNeighbors(col, row, state.maxCols, state.rows)
  return neighbors.some((n) => !state.active[n.col][n.row] && now >= state.animationEndAt[n.col][n.row])
}

function canNeighborReachAnchor(
  active: boolean[][],
  startCol: number,
  startRow: number,
  maxCols: number,
  rows: number
): boolean {
  if (startCol === 0) {
    return active[0][startRow]
  }

  const visited = new Set<number>()
  visited.add(startCol * rows + startRow)
  const queue: HexCellCoord[] = [{ col: startCol, row: startRow }]
  let head = 0

  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, maxCols, rows)
    for (const n of neighbors) {
      if (!active[n.col][n.row]) {
        continue
      }
      if (n.col === 0) {
        return true
      }
      const key = n.col * rows + n.row
      if (!visited.has(key)) {
        visited.add(key)
        queue.push(n)
      }
    }
  }

  return false
}

export function canRemoveHex(state: HexStripState, col: number, row: number, now = Number.POSITIVE_INFINITY): boolean {
  if (col <= 0 || col >= state.maxCols || row < 0 || row >= state.rows) {
    return false
  }
  if (!state.active[col][row]) {
    return false
  }

  const minAllowedCol = Math.max(1, state.baseDepth[row] - 2)
  if (col < minAllowedCol) {
    return false
  }

  if (!bordersEmptySpace(state, col, row, now)) {
    return false
  }

  const neighbors = getHexNeighbors(col, row, state.maxCols, state.rows)
  state.active[col][row] = false
  let staysConnected = true

  for (const n of neighbors) {
    if (state.active[n.col][n.row] && !canNeighborReachAnchor(state.active, n.col, n.row, state.maxCols, state.rows)) {
      staysConnected = false
      break
    }
  }

  state.active[col][row] = true
  return staysConnected
}

export function canAddHex(state: HexStripState, col: number, row: number, now = Number.POSITIVE_INFINITY): boolean {
  if (col < 1 || col >= state.maxCols || row < 0 || row >= state.rows) {
    return false
  }
  if (state.active[col][row]) {
    return false
  }

  const maxAllowedCol = Math.min(state.maxCols - 1, state.baseDepth[row])
  if (col > maxAllowedCol) {
    return false
  }

  const neighbors = getHexNeighbors(col, row, state.maxCols, state.rows)
  return neighbors.some((n) => state.active[n.col][n.row] && now >= state.animationEndAt[n.col][n.row])
}

function computeRowBaseDepth(
  row: number,
  minDepth: number,
  maxDepth: number,
  phase1: number,
  phase2: number,
  rng: () => number
): number {
  const wave = 0.5 + 0.26 * Math.sin(row * 0.27 + phase1) + 0.16 * Math.cos(row * 0.63 + phase2) + (rng() - 0.5) * 0.24
  const clamped = Math.max(0, Math.min(1, wave))
  return Math.round(minDepth + clamped * (maxDepth - minDepth))
}

function repairStripConnectivity(active: boolean[][], maxCols: number, rows: number): void {
  if (rows <= 0 || maxCols <= 0) {
    return
  }

  const visited = Array.from({ length: maxCols }, () => new Array<boolean>(rows).fill(false))
  const queue: HexCellCoord[] = []

  for (let r = 0; r < rows; r++) {
    if (active[0][r]) {
      visited[0][r] = true
      queue.push({ col: 0, row: r })
    }
  }

  let head = 0
  while (head < queue.length) {
    const curr = queue[head++]
    const neighbors = getHexNeighbors(curr.col, curr.row, maxCols, rows)
    for (const n of neighbors) {
      if (active[n.col][n.row] && !visited[n.col][n.row]) {
        visited[n.col][n.row] = true
        queue.push(n)
      }
    }
  }

  for (let c = 1; c < maxCols; c++) {
    for (let r = 0; r < rows; r++) {
      if (active[c][r] && !visited[c][r]) {
        active[c][r] = false
      }
    }
  }
}

function countActiveCells(active: boolean[][], maxCols: number, rows: number): number {
  let count = 0
  for (let c = 0; c < maxCols; c++) {
    for (let r = 0; r < rows; r++) {
      if (active[c][r]) {
        count++
      }
    }
  }
  return count
}

export function createHexStripState(config: HexGridConfig, rng: () => number = Math.random): HexStripState {
  const rows = Math.max(0, config.rows)
  const phase1 = rng() * Math.PI * 2
  const phase2 = rng() * Math.PI * 2
  const baseDepth = new Array<number>(rows)
  const active = Array.from({ length: config.maxCols }, () => new Array<boolean>(rows).fill(false))
  const cooldownUntil = Array.from({ length: config.maxCols }, () => new Array<number>(rows).fill(0))
  const animationEndAt = Array.from({ length: config.maxCols }, () => new Array<number>(rows).fill(0))

  for (let r = 0; r < rows; r++) {
    baseDepth[r] = computeRowBaseDepth(r, config.minDepth, config.maxDepth, phase1, phase2, rng)
    active[0][r] = true
    const depth = Math.min(config.maxCols, baseDepth[r])
    for (let c = 1; c < depth; c++) {
      active[c][r] = true
    }
  }

  const state: HexStripState = {
    maxCols: config.maxCols,
    rows,
    minDepth: config.minDepth,
    maxDepth: config.maxDepth,
    baseDepth,
    active,
    cooldownUntil,
    animationEndAt,
    targetActiveCount: 0,
    phase1,
    phase2
  }

  for (let r = 0; r < rows; r++) {
    const frontierCol = Math.min(config.maxCols, baseDepth[r]) - 1
    if (frontierCol >= 1 && rng() < 0.15 && canRemoveHex(state, frontierCol, r)) {
      state.active[frontierCol][r] = false
    }
  }

  repairStripConnectivity(state.active, state.maxCols, state.rows)
  state.targetActiveCount = countActiveCells(state.active, state.maxCols, state.rows)
  return state
}

export function extendHexStripState(
  state: HexStripState,
  newRows: number,
  rng: () => number = Math.random
): HexStripState {
  const targetRows = Math.max(0, newRows)
  if (targetRows === state.rows) {
    return state
  }

  if (targetRows < state.rows) {
    const trimmedActive = state.active.map((colArr) => colArr.slice(0, targetRows))
    repairStripConnectivity(trimmedActive, state.maxCols, targetRows)
    return {
      ...state,
      rows: targetRows,
      baseDepth: state.baseDepth.slice(0, targetRows),
      active: trimmedActive,
      cooldownUntil: state.cooldownUntil.map((colArr) => colArr.slice(0, targetRows)),
      animationEndAt: state.animationEndAt.map((colArr) => colArr.slice(0, targetRows)),
      targetActiveCount: countActiveCells(trimmedActive, state.maxCols, targetRows)
    }
  }

  const baseDepth = [...state.baseDepth]
  const active = state.active.map((colArr) => [...colArr])
  const cooldownUntil = state.cooldownUntil.map((colArr) => [...colArr])
  const animationEndAt = state.animationEndAt.map((colArr) => [...colArr])

  for (let r = state.rows; r < targetRows; r++) {
    const rowDepth = computeRowBaseDepth(r, state.minDepth, state.maxDepth, state.phase1, state.phase2, rng)
    baseDepth.push(rowDepth)
    active[0].push(true)
    cooldownUntil[0].push(0)
    animationEndAt[0].push(0)
    const depth = Math.min(state.maxCols, rowDepth)
    for (let c = 1; c < state.maxCols; c++) {
      active[c].push(c < depth)
      cooldownUntil[c].push(0)
      animationEndAt[c].push(0)
    }
  }

  const nextState: HexStripState = {
    ...state,
    rows: targetRows,
    baseDepth,
    active,
    cooldownUntil,
    animationEndAt
  }

  for (let r = state.rows; r < targetRows; r++) {
    const frontierCol = Math.min(state.maxCols, baseDepth[r]) - 1
    if (frontierCol >= 1 && rng() < 0.15 && canRemoveHex(nextState, frontierCol, r)) {
      nextState.active[frontierCol][r] = false
    }
  }

  repairStripConnectivity(nextState.active, nextState.maxCols, nextState.rows)
  nextState.targetActiveCount = countActiveCells(nextState.active, nextState.maxCols, nextState.rows)
  return nextState
}

function collectToggleCandidates(
  state: HexStripState,
  now: number,
  startRow: number,
  endRow: number
): {
  removeCandidates: HexCellCoord[]
  addCandidates: Array<HexCellCoord & { weight: number }>
} {
  const removeCandidates: HexCellCoord[] = []
  const addCandidates: Array<HexCellCoord & { weight: number }> = []

  for (let r = startRow; r <= endRow; r++) {
    for (let c = 1; c < state.maxCols; c++) {
      if (now < state.cooldownUntil[c][r]) {
        continue
      }
      if (state.active[c][r]) {
        if (canRemoveHex(state, c, r, now)) {
          removeCandidates.push({ col: c, row: r })
        }
      } else if (canAddHex(state, c, r, now)) {
        const activeNeighborCount = getHexNeighbors(c, r, state.maxCols, state.rows).filter(
          (n) => state.active[n.col][n.row]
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

export function pickNextHexToggle(
  state: HexStripState,
  now: number,
  visibleRowRange: [number, number],
  rng: () => number = Math.random,
  animationDurationMs: number = HEX_ANIMATION_DURATION_MS
): HexToggleResult | null {
  if (state.rows <= 0 || state.maxCols <= 1) {
    return null
  }

  const startRow = Math.max(0, Math.min(state.rows - 1, visibleRowRange[0]))
  const endRow = Math.max(startRow, Math.min(state.rows - 1, visibleRowRange[1]))

  let { removeCandidates, addCandidates } = collectToggleCandidates(state, now, startRow, endRow)

  if (removeCandidates.length === 0 && addCandidates.length === 0) {
    ;({ removeCandidates, addCandidates } = collectToggleCandidates(state, now, 0, state.rows - 1))
  }

  if (removeCandidates.length === 0 && addCandidates.length === 0) {
    return null
  }

  let shouldRemove = false
  if (removeCandidates.length > 0 && addCandidates.length > 0) {
    const activeCount = countActiveCells(state.active, state.maxCols, state.rows)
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
    ? Math.max(0, animationDurationMs)
    : HEX_ANIMATION_DURATION_MS
  const restMs = Math.min(400, Math.round(safeDurationMs * 0.25))
  const nextActive = !shouldRemove
  state.active[chosen.col][chosen.row] = nextActive
  state.animationEndAt[chosen.col][chosen.row] = now + safeDurationMs
  state.cooldownUntil[chosen.col][chosen.row] = now + safeDurationMs + restMs

  return {
    col: chosen.col,
    row: chosen.row,
    nextActive
  }
}
