<template>
  <div
    ref="containerRef"
    class="hex-bg-root pointer-events-none absolute inset-0 z-0 overflow-hidden hidden md:block"
    aria-hidden="true"
  >
    <div class="hidden lg:block">
      <svg
        ref="desktopLeftSvgRef"
        class="hex-strip hex-strip-left"
        :width="desktopProfile.stripWidth"
        :height="desktopSvgHeight"
        :viewBox="`0 0 ${desktopProfile.stripWidth} ${desktopSvgHeight}`"
      >
        <polygon
          v-for="cell in desktopLeftInitial.cells"
          :key="`${cell.col}-${cell.row}`"
          :data-col="cell.col"
          :data-row="cell.row"
          :points="cell.points"
          shape-rendering="geometricPrecision"
          :class="cell.active ? 'hex-cell hex-cell-visible' : 'hex-cell hex-cell-hidden'"
        />
      </svg>

      <svg
        ref="desktopRightSvgRef"
        class="hex-strip hex-strip-right"
        :width="desktopProfile.stripWidth"
        :height="desktopSvgHeight"
        :viewBox="`0 0 ${desktopProfile.stripWidth} ${desktopSvgHeight}`"
      >
        <polygon
          v-for="cell in desktopRightInitial.cells"
          :key="`${cell.col}-${cell.row}`"
          :data-col="cell.col"
          :data-row="cell.row"
          :points="cell.points"
          shape-rendering="geometricPrecision"
          :class="cell.active ? 'hex-cell hex-cell-visible' : 'hex-cell hex-cell-hidden'"
        />
      </svg>
    </div>

    <div class="hidden md:block lg:hidden">
      <svg
        ref="tabletLeftSvgRef"
        class="hex-strip hex-strip-left"
        :width="tabletProfile.stripWidth"
        :height="tabletSvgHeight"
        :viewBox="`0 0 ${tabletProfile.stripWidth} ${tabletSvgHeight}`"
      >
        <polygon
          v-for="cell in tabletLeftInitial.cells"
          :key="`${cell.col}-${cell.row}`"
          :data-col="cell.col"
          :data-row="cell.row"
          :points="cell.points"
          shape-rendering="geometricPrecision"
          :class="cell.active ? 'hex-cell hex-cell-visible' : 'hex-cell hex-cell-hidden'"
        />
      </svg>

      <svg
        ref="tabletRightSvgRef"
        class="hex-strip hex-strip-right"
        :width="tabletProfile.stripWidth"
        :height="tabletSvgHeight"
        :viewBox="`0 0 ${tabletProfile.stripWidth} ${tabletSvgHeight}`"
      >
        <polygon
          v-for="cell in tabletRightInitial.cells"
          :key="`${cell.col}-${cell.row}`"
          :data-col="cell.col"
          :data-row="cell.row"
          :points="cell.points"
          shape-rendering="geometricPrecision"
          :class="cell.active ? 'hex-cell hex-cell-visible' : 'hex-cell hex-cell-hidden'"
        />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { DEFAULT_DISPLAY_PREFERENCES } from '@/helpers/displayPreferences'
import {
  computeHexPolygonPoints,
  createHexStripState,
  createSeededRng,
  extendHexStripState,
  pickNextHexToggle
} from '~/helpers/hexGrid'

import type { DisplayPreferences } from '@/helpers/displayPreferences'
import type { HexStripState } from '~/helpers/hexGrid'

type BreakpointMode = 'mobile' | 'tablet' | 'desktop'

interface HexProfile {
  mode: Exclude<BreakpointMode, 'mobile'>
  radius: number
  dx: number
  dy: number
  minDepth: number
  maxDepth: number
  maxCols: number
  edgeOffset: number
  stripWidth: number
}

interface InitialPolygonCell {
  col: number
  row: number
  points: string
  active: boolean
}

interface InitialStripData {
  state: HexStripState
  cells: InitialPolygonCell[]
}

interface StripInstance {
  side: 'left' | 'right'
  profile: HexProfile
  svg: SVGSVGElement
  state: HexStripState
  polygons: SVGPolygonElement[][]
}

const SVG_NS = 'http://www.w3.org/2000/svg'
const INITIAL_ROWS = 64

const displayPreferences = useState<DisplayPreferences>('robocomp-display', () => DEFAULT_DISPLAY_PREFERENCES)
const containerRef = ref<HTMLDivElement | null>(null)
const desktopLeftSvgRef = ref<SVGSVGElement | null>(null)
const desktopRightSvgRef = ref<SVGSVGElement | null>(null)
const tabletLeftSvgRef = ref<SVGSVGElement | null>(null)
const tabletRightSvgRef = ref<SVGSVGElement | null>(null)

function createProfile(mode: Exclude<BreakpointMode, 'mobile'>): HexProfile {
  if (mode === 'desktop') {
    const hexStep = 16.5
    const gap = 2.5
    return {
      mode,
      radius: hexStep - gap / Math.sqrt(3),
      dx: 1.5 * hexStep,
      dy: Math.sqrt(3) * hexStep,
      minDepth: 2,
      maxDepth: 5,
      maxCols: 5,
      edgeOffset: 8,
      stripWidth: 132
    }
  }

  const hexStep = 14
  const gap = 2.2
  return {
    mode,
    radius: hexStep - gap / Math.sqrt(3),
    dx: 1.5 * hexStep,
    dy: Math.sqrt(3) * hexStep,
    minDepth: 1,
    maxDepth: 3,
    maxCols: 3,
    edgeOffset: 6,
    stripWidth: 70
  }
}

function getCellCenter(
  side: 'left' | 'right',
  col: number,
  row: number,
  profile: HexProfile
): { cx: number; cy: number } {
  const xFromEdge = profile.edgeOffset + col * profile.dx
  const cx = side === 'left' ? xFromEdge : profile.stripWidth - xFromEdge
  const cy = row * profile.dy + (col % 2 === 1 ? profile.dy / 2 : 0)
  return { cx, cy }
}

function computeSvgHeight(rows: number, profile: HexProfile): number {
  return Math.max(1, Math.ceil(rows * profile.dy + profile.dy))
}

function createInitialStripData(side: 'left' | 'right', profile: HexProfile, seed: number): InitialStripData {
  const state = createHexStripState(
    {
      minDepth: profile.minDepth,
      maxDepth: profile.maxDepth,
      maxCols: profile.maxCols,
      rows: INITIAL_ROWS
    },
    createSeededRng(seed)
  )

  const cells: InitialPolygonCell[] = []
  for (let c = 0; c < profile.maxCols; c++) {
    for (let r = 0; r < INITIAL_ROWS; r++) {
      const { cx, cy } = getCellCenter(side, c, r, profile)
      cells.push({
        col: c,
        row: r,
        points: computeHexPolygonPoints(cx, cy, profile.radius),
        active: state.active[c][r]
      })
    }
  }

  return { state, cells }
}

const desktopProfile = createProfile('desktop')
const tabletProfile = createProfile('tablet')
const desktopSvgHeight = computeSvgHeight(INITIAL_ROWS, desktopProfile)
const tabletSvgHeight = computeSvgHeight(INITIAL_ROWS, tabletProfile)

const desktopLeftInitial = createInitialStripData('left', desktopProfile, 104729)
const desktopRightInitial = createInitialStripData('right', desktopProfile, 224737)
const tabletLeftInitial = createInitialStripData('left', tabletProfile, 350377)
const tabletRightInitial = createInitialStripData('right', tabletProfile, 479909)

let desktopLeftStrip: StripInstance | null = null
let desktopRightStrip: StripInstance | null = null
let tabletLeftStrip: StripInstance | null = null
let tabletRightStrip: StripInstance | null = null
let timerId: ReturnType<typeof setTimeout> | null = null
let resizeObserver: ResizeObserver | null = null
let reducedMotionQuery: MediaQueryList | null = null

function getBreakpointMode(width: number): BreakpointMode {
  if (width >= 1024) {
    return 'desktop'
  }
  if (width >= 768) {
    return 'tablet'
  }
  return 'mobile'
}

function bindExistingPolygons(svg: SVGSVGElement, maxCols: number, rows: number): SVGPolygonElement[][] {
  const polygons: SVGPolygonElement[][] = Array.from({ length: maxCols }, () => new Array<SVGPolygonElement>(rows))
  const nodes = svg.querySelectorAll('polygon')
  for (const node of nodes) {
    const col = Number(node.getAttribute('data-col'))
    const row = Number(node.getAttribute('data-row'))
    if (col >= 0 && col < maxCols && row >= 0 && row < rows) {
      polygons[col][row] = node
    }
  }
  return polygons
}

function createPolygonElement(
  side: 'left' | 'right',
  col: number,
  row: number,
  isActive: boolean,
  profile: HexProfile
): SVGPolygonElement {
  const polygon = document.createElementNS(SVG_NS, 'polygon')
  const { cx, cy } = getCellCenter(side, col, row, profile)
  polygon.setAttribute('data-col', String(col))
  polygon.setAttribute('data-row', String(row))
  polygon.setAttribute('points', computeHexPolygonPoints(cx, cy, profile.radius))
  polygon.setAttribute('shape-rendering', 'geometricPrecision')
  polygon.setAttribute('class', `hex-cell ${isActive ? 'hex-cell-visible' : 'hex-cell-hidden'}`)
  return polygon
}

function extendStripIfNeeded(strip: StripInstance, neededRows: number): void {
  const prevRows = strip.state.rows
  if (neededRows <= prevRows) {
    return
  }

  strip.state = extendHexStripState(strip.state, neededRows)
  const svgHeight = computeSvgHeight(neededRows, strip.profile)
  strip.svg.setAttribute('height', String(svgHeight))
  strip.svg.setAttribute('viewBox', `0 0 ${strip.profile.stripWidth} ${svgHeight}`)

  for (let c = 0; c < strip.profile.maxCols; c++) {
    for (let r = prevRows; r < neededRows; r++) {
      const polygon = createPolygonElement(strip.side, c, r, strip.state.active[c][r], strip.profile)
      strip.polygons[c].push(polygon)
      strip.svg.appendChild(polygon)
    }
  }
}

function computeRowCount(height: number, profile: HexProfile): number {
  return Math.max(INITIAL_ROWS, Math.ceil((height + profile.dy) / profile.dy) + 1)
}

function getActiveStrips(): [StripInstance, StripInstance] | null {
  const mode = getBreakpointMode(window.innerWidth)
  if (mode === 'desktop' && desktopLeftStrip && desktopRightStrip) {
    return [desktopLeftStrip, desktopRightStrip]
  }
  if (mode === 'tablet' && tabletLeftStrip && tabletRightStrip) {
    return [tabletLeftStrip, tabletRightStrip]
  }
  return null
}

function syncStripsHeight(): void {
  const container = containerRef.value
  const pair = getActiveStrips()
  if (!container || !pair) {
    return
  }
  const height = container.clientHeight || window.innerHeight
  const neededRows = computeRowCount(height, pair[0].profile)
  extendStripIfNeeded(pair[0], neededRows)
  extendStripIfNeeded(pair[1], neededRows)
}

function stopAnimation(): void {
  if (timerId !== null) {
    clearTimeout(timerId)
    timerId = null
  }
}

function applyToggleOnStrip(strip: StripInstance, now: number, visibleRowRange: [number, number]): boolean {
  const animationDurationMs = Math.round(displayPreferences.value.hexagons.animationDurationSeconds * 1000)
  const toggle = pickNextHexToggle(strip.state, now, visibleRowRange, Math.random, animationDurationMs)
  if (!toggle) {
    return false
  }
  const polygon = strip.polygons[toggle.col]?.[toggle.row]
  if (!polygon) {
    return false
  }
  if (!polygon.classList.contains('hex-cell-animating')) {
    polygon.classList.add('hex-cell-animating')
    polygon.getBoundingClientRect()
  }
  polygon.classList.toggle('hex-cell-visible', toggle.nextActive)
  polygon.classList.toggle('hex-cell-hidden', !toggle.nextActive)
  return true
}

function scheduleNextTick(): void {
  stopAnimation()

  const togglesPerSecond = displayPreferences.value.hexagons.togglesPerSecond
  if (reducedMotionQuery?.matches || document.visibilityState === 'hidden' || togglesPerSecond <= 0) {
    return
  }
  const pair = getActiveStrips()
  if (!pair) {
    return
  }

  const delay = Math.max(16, (1000 / togglesPerSecond) * (0.85 + Math.random() * 0.3))
  timerId = setTimeout(() => {
    const container = containerRef.value
    const activePair = getActiveStrips()
    if (!container || !activePair || document.visibilityState === 'hidden' || reducedMotionQuery?.matches) {
      return
    }

    const [leftStrip, rightStrip] = activePair
    const profile = leftStrip.profile
    const rect = container.getBoundingClientRect()
    const activeHeight = Math.min(rect.height, container.clientHeight)

    let visibleRowRange: [number, number]
    if (activeHeight <= 0 || rect.bottom <= 0 || rect.top >= window.innerHeight) {
      visibleRowRange = [0, Math.min(leftStrip.state.rows - 1, 24)]
    } else {
      const visibleTop = Math.max(0, -rect.top)
      const visibleBottom = Math.min(activeHeight, window.innerHeight - rect.top)
      const startRow = Math.max(0, Math.floor(visibleTop / profile.dy))
      const endRow = Math.min(leftStrip.state.rows - 1, Math.max(startRow, Math.floor(visibleBottom / profile.dy)))
      visibleRowRange = [startRow, endRow]
    }

    const now = Date.now()
    const pickLeftFirst = Math.random() < 0.5
    const primaryStrip = pickLeftFirst ? leftStrip : rightStrip
    const secondaryStrip = pickLeftFirst ? rightStrip : leftStrip

    if (!applyToggleOnStrip(primaryStrip, now, visibleRowRange)) {
      applyToggleOnStrip(secondaryStrip, now, visibleRowRange)
    }

    scheduleNextTick()
  }, delay)
}

function handleResize(): void {
  syncStripsHeight()
  if (getActiveStrips()) {
    if (timerId === null) {
      scheduleNextTick()
    }
  } else {
    stopAnimation()
  }
}

function handleVisibilityChange(): void {
  if (document.visibilityState === 'hidden') {
    stopAnimation()
  } else {
    scheduleNextTick()
  }
}

function handleReducedMotionChange(): void {
  if (reducedMotionQuery?.matches) {
    stopAnimation()
  } else {
    scheduleNextTick()
  }
}

onMounted(() => {
  if (desktopLeftSvgRef.value && desktopRightSvgRef.value) {
    desktopLeftStrip = {
      side: 'left',
      profile: desktopProfile,
      svg: desktopLeftSvgRef.value,
      state: desktopLeftInitial.state,
      polygons: bindExistingPolygons(desktopLeftSvgRef.value, desktopProfile.maxCols, INITIAL_ROWS)
    }
    desktopRightStrip = {
      side: 'right',
      profile: desktopProfile,
      svg: desktopRightSvgRef.value,
      state: desktopRightInitial.state,
      polygons: bindExistingPolygons(desktopRightSvgRef.value, desktopProfile.maxCols, INITIAL_ROWS)
    }
  }

  if (tabletLeftSvgRef.value && tabletRightSvgRef.value) {
    tabletLeftStrip = {
      side: 'left',
      profile: tabletProfile,
      svg: tabletLeftSvgRef.value,
      state: tabletLeftInitial.state,
      polygons: bindExistingPolygons(tabletLeftSvgRef.value, tabletProfile.maxCols, INITIAL_ROWS)
    }
    tabletRightStrip = {
      side: 'right',
      profile: tabletProfile,
      svg: tabletRightSvgRef.value,
      state: tabletRightInitial.state,
      polygons: bindExistingPolygons(tabletRightSvgRef.value, tabletProfile.maxCols, INITIAL_ROWS)
    }
  }

  reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  syncStripsHeight()
  scheduleNextTick()

  const container = containerRef.value
  if (container && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      syncStripsHeight()
    })
    resizeObserver.observe(container)
  }

  window.addEventListener('resize', handleResize)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionQuery.addEventListener('change', handleReducedMotionChange)
})

onBeforeUnmount(() => {
  stopAnimation()
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionQuery?.removeEventListener('change', handleReducedMotionChange)
})
</script>

<style>
.hex-bg-root,
.hex-bg-root *,
.hex-strip {
  transition: none !important;
}

.hex-strip {
  position: absolute;
  top: 0;
  display: block;
}

.hex-strip-left {
  left: 0;
}

.hex-strip-right {
  right: 0;
}

.hex-cell {
  fill: rgb(var(--robocomp-dark-1));
  transform-box: fill-box;
  transform-origin: center;
}

.hex-cell.hex-cell-animating {
  transition:
    opacity var(--robocomp-hex-duration, 1.8s) ease-in-out,
    transform var(--robocomp-hex-duration, 1.8s) ease-in-out !important;
}

.hex-cell-visible {
  opacity: 1;
  transform: scale(1);
}

.hex-cell-hidden {
  opacity: 0;
  transform: scale(0.72);
}

@media (prefers-reduced-motion: reduce) {
  .hex-cell.hex-cell-animating {
    transition: none !important;
  }
}
</style>
