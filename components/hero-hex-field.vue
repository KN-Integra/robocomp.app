<template>
  <div
    ref="containerRef"
    class="hero-hex-field pointer-events-none absolute top-0 left-0 right-0 z-10"
    :style="{ height: `${canvasCssHeight}px` }"
    aria-hidden="true"
  >
    <canvas ref="canvasRef" class="hero-hex-canvas block w-full"></canvas>
  </div>
</template>

<script setup lang="ts">
import { DEFAULT_DISPLAY_PREFERENCES } from '@/helpers/displayPreferences'
import { DEFAULT_PALETTE } from '@/helpers/palette'
import {
  HERO_CURSOR_ANIMATION_DURATION_MS,
  HERO_FRINGE_ANIMATION_DURATION_MS,
  HERO_UNIT_HEX_VERTICES,
  clearHeroCursor,
  closeHeroPhotoWindow,
  computeHeroGridDimensions,
  createHeroHexFieldState,
  getCellVisualState,
  getHeroCellCenter,
  getHeroHexProfile,
  hasActiveAnimations,
  openHeroPhotoWindow,
  pickNextFringeToggle,
  repositionOpenShowcaseWindow,
  resizeHeroHexFieldState,
  tickCursorEdge,
  tickShowcaseEdge,
  updateHeroCursor
} from '~/helpers/heroHexGrid'

import type { DisplayPreferences, HeroCursorHexPreferences } from '@/helpers/displayPreferences'
import type { SitePalette } from '@/helpers/palette'
import type { HeroCursorConfig, HeroHexFieldState, HeroPhotoWindowRect } from '~/helpers/heroHexGrid'

const HERO_GRID_SEED = 614657

const FALLBACK_HERO_CURSOR: HeroCursorHexPreferences = {
  minRadius: 2,
  maxRadius: 4,
  animationDurationSeconds: 0.8
}

const props = withDefaults(
  defineProps<{
    heroHeight: number
    cursorX: number | null
    cursorY: number | null
    cursorActive: boolean
    photoRect?: HeroPhotoWindowRect | null
    photoWindowOpen?: boolean
    photoTransitionMs?: number
  }>(),
  {
    photoRect: null,
    photoWindowOpen: false,
    photoTransitionMs: 1200
  }
)

const displayPreferences = useState<DisplayPreferences>('robocomp-display', () => DEFAULT_DISPLAY_PREFERENCES)
const palette = useState<SitePalette>('robocomp-palette', () => DEFAULT_PALETTE)

const containerRef = ref<HTMLDivElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const initialDims = computeHeroGridDimensions(1440, props.heroHeight || 900, getHeroHexProfile(1440))
const canvasCssHeight = ref<number>(initialDims.canvasHeight)

let fieldState: HeroHexFieldState | null = null
let currentWidth = 1440
let currentDpr = 1
let fillRgb = '18, 19, 21'

let fringeTimerId: ReturnType<typeof setTimeout> | null = null
let cursorTimerId: ReturnType<typeof setTimeout> | null = null
let showcaseTimerId: ReturnType<typeof setTimeout> | null = null
let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null
let mutationObserver: MutationObserver | null = null
let reducedMotionQuery: MediaQueryList | null = null

function isReducedMotion(): boolean {
  return Boolean(reducedMotionQuery?.matches)
}

function isPaused(): boolean {
  if (typeof document === 'undefined') {
    return true
  }
  return isReducedMotion() || document.visibilityState === 'hidden'
}

function getHexPrefs(): {
  cursorPrefs: HeroCursorConfig
  fringeDurationMs: number
  togglesPerSecond: number
} {
  const hexagons = displayPreferences.value?.hexagons
  const rawCursor = hexagons?.heroCursor
  const reduced = isReducedMotion()

  const cursorPrefs: HeroCursorConfig = {
    minRadius: rawCursor?.minRadius ?? FALLBACK_HERO_CURSOR.minRadius,
    maxRadius: rawCursor?.maxRadius ?? FALLBACK_HERO_CURSOR.maxRadius,
    animationDurationSeconds: reduced
      ? 0
      : (rawCursor?.animationDurationSeconds ?? FALLBACK_HERO_CURSOR.animationDurationSeconds)
  }

  const fringeSeconds = hexagons?.animationDurationSeconds
  const fringeDurationMs = reduced
    ? 0
    : typeof fringeSeconds === 'number' && Number.isFinite(fringeSeconds)
      ? Math.max(0, Math.round(fringeSeconds * 1000))
      : HERO_FRINGE_ANIMATION_DURATION_MS

  const togglesPerSecond = hexagons?.togglesPerSecond ?? 5

  return {
    cursorPrefs,
    fringeDurationMs,
    togglesPerSecond
  }
}

function parseCssRgbColor(rawValue: string): string {
  const trimmed = rawValue.trim()
  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1)
    if (/^[0-9a-fA-F]{3}$/.test(hex)) {
      const r = Number.parseInt(hex[0] + hex[0], 16)
      const g = Number.parseInt(hex[1] + hex[1], 16)
      const b = Number.parseInt(hex[2] + hex[2], 16)
      return `${r}, ${g}, ${b}`
    }
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      const r = Number.parseInt(hex.slice(0, 2), 16)
      const g = Number.parseInt(hex.slice(2, 4), 16)
      const b = Number.parseInt(hex.slice(4, 6), 16)
      return `${r}, ${g}, ${b}`
    }
  }
  const matches = trimmed.match(/\d+/g)
  if (matches && matches.length >= 3) {
    return `${matches[0]}, ${matches[1]}, ${matches[2]}`
  }
  return '18, 19, 21'
}

function refreshPaletteColor(): void {
  if (typeof document === 'undefined') {
    return
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--robocomp-dark-1')
  const nextRgb = parseCssRgbColor(raw)
  if (nextRgb !== fillRgb) {
    fillRgb = nextRgb
    if (fieldState) {
      renderFrame(performance.now())
    }
  }
}

function renderFrame(now: number): void {
  const canvas = canvasRef.value
  if (!canvas || !fieldState) {
    return
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }

  const cssWidth = currentWidth
  const cssHeight = fieldState.canvasHeight
  const dpr = currentDpr

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, cssWidth, cssHeight)

  const { cols, totalRows, profile } = fieldState
  const radius = profile.radius

  ctx.fillStyle = `rgb(${fillRgb})`
  ctx.globalAlpha = 1
  ctx.beginPath()

  const partialCells: Array<{ cx: number; cy: number; r: number; opacity: number }> = []

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < totalRows; r++) {
      const visual = getCellVisualState(fieldState, c, r, now)
      if (visual.opacity <= 0.001) {
        continue
      }
      const { cx, cy } = getHeroCellCenter(c, r, profile)
      if (visual.progress >= 0.999) {
        ctx.moveTo(cx + radius * HERO_UNIT_HEX_VERTICES[0][0], cy + radius * HERO_UNIT_HEX_VERTICES[0][1])
        for (let i = 1; i < 6; i++) {
          ctx.lineTo(cx + radius * HERO_UNIT_HEX_VERTICES[i][0], cy + radius * HERO_UNIT_HEX_VERTICES[i][1])
        }
        ctx.closePath()
      } else {
        partialCells.push({
          cx,
          cy,
          r: radius * visual.scale,
          opacity: visual.opacity
        })
      }
    }
  }

  ctx.fill()

  for (const cell of partialCells) {
    ctx.globalAlpha = cell.opacity
    ctx.beginPath()
    ctx.moveTo(cell.cx + cell.r * HERO_UNIT_HEX_VERTICES[0][0], cell.cy + cell.r * HERO_UNIT_HEX_VERTICES[0][1])
    for (let i = 1; i < 6; i++) {
      ctx.lineTo(cell.cx + cell.r * HERO_UNIT_HEX_VERTICES[i][0], cell.cy + cell.r * HERO_UNIT_HEX_VERTICES[i][1])
    }
    ctx.closePath()
    ctx.fill()
  }

  ctx.globalAlpha = 1
}

function stopRaf(): void {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function tickFrame(): void {
  rafId = null
  if (!fieldState || document.visibilityState === 'hidden') {
    return
  }
  const now = performance.now()
  renderFrame(now)
  if (hasActiveAnimations(fieldState, now)) {
    rafId = requestAnimationFrame(tickFrame)
  }
}

function ensureAnimating(): void {
  if (!fieldState) {
    return
  }
  const now = performance.now()
  if (isReducedMotion() || !hasActiveAnimations(fieldState, now)) {
    stopRaf()
    renderFrame(now)
    return
  }
  if (rafId === null && document.visibilityState !== 'hidden') {
    rafId = requestAnimationFrame(tickFrame)
  }
}

function stopFringeTimer(): void {
  if (fringeTimerId !== null) {
    clearTimeout(fringeTimerId)
    fringeTimerId = null
  }
}

function scheduleNextFringeTick(): void {
  stopFringeTimer()

  const { togglesPerSecond } = getHexPrefs()
  if (!fieldState || isPaused() || togglesPerSecond <= 0) {
    return
  }

  const delay = Math.max(16, (1000 / togglesPerSecond) * (0.85 + Math.random() * 0.3))
  fringeTimerId = setTimeout(() => {
    fringeTimerId = null
    if (!fieldState || isPaused()) {
      return
    }
    const now = performance.now()
    const { fringeDurationMs } = getHexPrefs()
    if (pickNextFringeToggle(fieldState, now, Math.random, fringeDurationMs)) {
      ensureAnimating()
    }
    scheduleNextFringeTick()
  }, delay)
}

function stopCursorTimer(): void {
  if (cursorTimerId !== null) {
    clearTimeout(cursorTimerId)
    cursorTimerId = null
  }
}

function scheduleNextCursorTick(): void {
  stopCursorTimer()

  if (!fieldState || !props.cursorActive || isPaused()) {
    return
  }

  const { cursorPrefs } = getHexPrefs()
  if (cursorPrefs.maxRadius <= cursorPrefs.minRadius || cursorPrefs.maxRadius <= 0) {
    return
  }

  const delay = Math.max(90, 180 + Math.random() * 140)
  cursorTimerId = setTimeout(() => {
    cursorTimerId = null
    if (!fieldState || !props.cursorActive || isPaused()) {
      return
    }
    const now = performance.now()
    const { cursorPrefs: livePrefs } = getHexPrefs()
    const durationMs =
      typeof livePrefs.animationDurationSeconds === 'number' && Number.isFinite(livePrefs.animationDurationSeconds)
        ? Math.max(0, Math.round(livePrefs.animationDurationSeconds * 1000))
        : HERO_CURSOR_ANIMATION_DURATION_MS
    if (tickCursorEdge(fieldState, now, Math.random, durationMs)) {
      ensureAnimating()
    }
    scheduleNextCursorTick()
  }, delay)
}

function stopShowcaseTimer(): void {
  if (showcaseTimerId !== null) {
    clearTimeout(showcaseTimerId)
    showcaseTimerId = null
  }
}

function scheduleNextShowcaseTick(): void {
  stopShowcaseTimer()

  if (!fieldState || !props.photoWindowOpen || !props.photoRect || isPaused()) {
    return
  }

  const { togglesPerSecond } = getHexPrefs()
  const baseCadenceMs = togglesPerSecond > 0 ? Math.max(140, Math.min(420, Math.round(1400 / togglesPerSecond))) : 280
  const delay = Math.round(baseCadenceMs * (0.85 + Math.random() * 0.3))

  showcaseTimerId = setTimeout(() => {
    showcaseTimerId = null
    if (!fieldState || !props.photoWindowOpen || !props.photoRect || isPaused()) {
      return
    }
    const now = performance.now()
    const { fringeDurationMs } = getHexPrefs()
    if (tickShowcaseEdge(fieldState, now, Math.random, fringeDurationMs)) {
      ensureAnimating()
    }
    scheduleNextShowcaseTick()
  }, delay)
}

function isSamePhotoRect(a: HeroPhotoWindowRect | null, b: HeroPhotoWindowRect | null): boolean {
  if (a === b) {
    return true
  }
  if (!a || !b) {
    return false
  }
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
}

function syncShowcaseFromProps(prevOpen: boolean, prevRect: HeroPhotoWindowRect | null, immediate = false): void {
  if (!fieldState) {
    return
  }
  const now = performance.now()
  const nextOpen = Boolean(props.photoWindowOpen && props.photoRect)
  const durationMs = immediate || isReducedMotion() ? 0 : Math.max(0, Math.round(props.photoTransitionMs))

  if (nextOpen && props.photoRect) {
    if (!prevOpen || !fieldState.showcaseOpen) {
      openHeroPhotoWindow(fieldState, props.photoRect, durationMs, now, Math.random)
      ensureAnimating()
    } else if (!isSamePhotoRect(prevRect, props.photoRect)) {
      repositionOpenShowcaseWindow(fieldState, props.photoRect, now, Math.random)
      ensureAnimating()
    }
    scheduleNextShowcaseTick()
    return
  }

  stopShowcaseTimer()
  if (prevOpen || fieldState.showcaseOpen) {
    closeHeroPhotoWindow(fieldState, durationMs, now, Math.random)
    ensureAnimating()
  }
}

function syncCursorFromProps(): void {
  if (!fieldState) {
    return
  }
  const now = performance.now()
  const { cursorPrefs } = getHexPrefs()

  if (props.cursorActive && props.cursorX !== null && props.cursorY !== null) {
    const changed = updateHeroCursor(fieldState, props.cursorX, props.cursorY, cursorPrefs, now, Math.random)
    if (changed) {
      ensureAnimating()
    }
    if (cursorTimerId === null) {
      scheduleNextCursorTick()
    }
  } else {
    stopCursorTimer()
    const changed = clearHeroCursor(fieldState, cursorPrefs, now)
    if (changed) {
      ensureAnimating()
    }
  }
}

function syncGridSize(): void {
  const container = containerRef.value
  const canvas = canvasRef.value
  if (!container || !canvas || typeof window === 'undefined') {
    return
  }

  const measuredWidth = container.clientWidth || window.innerWidth
  const measuredHeight = Math.max(1, props.heroHeight || window.innerHeight || 900)
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 3))
  const now = performance.now()

  const prevState = fieldState
  if (!fieldState) {
    fieldState = createHeroHexFieldState({
      width: measuredWidth,
      heroHeight: measuredHeight,
      seed: HERO_GRID_SEED
    })
  } else {
    fieldState = resizeHeroHexFieldState(
      fieldState,
      {
        width: measuredWidth,
        heroHeight: measuredHeight,
        seed: HERO_GRID_SEED
      },
      now
    )
  }

  const didRecreateAfterInit = prevState !== null && prevState !== fieldState
  currentWidth = measuredWidth
  currentDpr = dpr
  canvasCssHeight.value = fieldState.canvasHeight

  const targetBackingWidth = Math.max(1, Math.round(measuredWidth * dpr))
  const targetBackingHeight = Math.max(1, Math.round(fieldState.canvasHeight * dpr))
  if (canvas.width !== targetBackingWidth) {
    canvas.width = targetBackingWidth
  }
  if (canvas.height !== targetBackingHeight) {
    canvas.height = targetBackingHeight
  }
  canvas.style.width = `${measuredWidth}px`
  canvas.style.height = `${fieldState.canvasHeight}px`

  if (props.cursorActive && props.cursorX !== null && props.cursorY !== null) {
    const { cursorPrefs } = getHexPrefs()
    const resizeCursorPrefs = didRecreateAfterInit ? { ...cursorPrefs, animationDurationSeconds: 0 } : cursorPrefs
    updateHeroCursor(fieldState, props.cursorX, props.cursorY, resizeCursorPrefs, now, Math.random)
  }

  if (didRecreateAfterInit && props.photoWindowOpen && props.photoRect) {
    openHeroPhotoWindow(fieldState, props.photoRect, 0, now, Math.random)
  }

  renderFrame(now)
  ensureAnimating()
}

function handleResize(): void {
  refreshPaletteColor()
  syncGridSize()
  if (!isPaused()) {
    if (fringeTimerId === null) {
      scheduleNextFringeTick()
    }
    if (props.cursorActive && cursorTimerId === null) {
      scheduleNextCursorTick()
    }
    if (props.photoWindowOpen && props.photoRect && showcaseTimerId === null) {
      scheduleNextShowcaseTick()
    }
  }
}

function handleVisibilityChange(): void {
  if (document.visibilityState === 'hidden') {
    stopFringeTimer()
    stopCursorTimer()
    stopShowcaseTimer()
    stopRaf()
  } else {
    refreshPaletteColor()
    scheduleNextFringeTick()
    if (props.cursorActive) {
      scheduleNextCursorTick()
    }
    if (props.photoWindowOpen && props.photoRect) {
      scheduleNextShowcaseTick()
    }
    ensureAnimating()
  }
}

function handleReducedMotionChange(): void {
  if (isReducedMotion()) {
    stopFringeTimer()
    stopCursorTimer()
    stopShowcaseTimer()
    stopRaf()
    if (fieldState) {
      const now = performance.now()
      const { cursorPrefs } = getHexPrefs()
      if (props.cursorActive && props.cursorX !== null && props.cursorY !== null) {
        updateHeroCursor(fieldState, props.cursorX, props.cursorY, cursorPrefs, now, Math.random)
      }
      if (props.photoWindowOpen && props.photoRect) {
        openHeroPhotoWindow(fieldState, props.photoRect, 0, now, Math.random)
      }
      renderFrame(now)
    }
  } else {
    scheduleNextFringeTick()
    if (props.cursorActive) {
      scheduleNextCursorTick()
    }
    if (props.photoWindowOpen && props.photoRect) {
      scheduleNextShowcaseTick()
    }
    ensureAnimating()
  }
}

watch(
  [() => props.cursorX, () => props.cursorY, () => props.cursorActive],
  () => {
    syncCursorFromProps()
  },
  { flush: 'post' }
)

watch(
  [() => props.photoWindowOpen, () => props.photoRect],
  ([_nextOpen, _nextRect], [prevOpen, prevRect]) => {
    syncShowcaseFromProps(Boolean(prevOpen), prevRect ?? null)
  },
  { flush: 'post' }
)

watch(
  () => props.heroHeight,
  () => {
    syncGridSize()
  },
  { flush: 'post' }
)

watch(
  displayPreferences,
  () => {
    scheduleNextFringeTick()
    if (fieldState && props.cursorActive && props.cursorX !== null && props.cursorY !== null) {
      const now = performance.now()
      const { cursorPrefs } = getHexPrefs()
      updateHeroCursor(fieldState, props.cursorX, props.cursorY, cursorPrefs, now, Math.random)
      ensureAnimating()
      scheduleNextCursorTick()
    }
  },
  { deep: true }
)

watch(
  palette,
  () => {
    nextTick(() => {
      refreshPaletteColor()
    })
  },
  { deep: true }
)

onMounted(() => {
  reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  refreshPaletteColor()
  syncGridSize()
  syncCursorFromProps()
  syncShowcaseFromProps(false, null, isReducedMotion())
  scheduleNextFringeTick()

  const container = containerRef.value
  if (container && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      handleResize()
    })
    resizeObserver.observe(container)
  }

  if (typeof MutationObserver !== 'undefined') {
    mutationObserver = new MutationObserver(() => {
      refreshPaletteColor()
    })
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class']
    })
    if (document.head) {
      mutationObserver.observe(document.head, {
        childList: true,
        characterData: true,
        subtree: true
      })
    }
  }

  window.addEventListener('resize', handleResize)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionQuery.addEventListener('change', handleReducedMotionChange)
})

onBeforeUnmount(() => {
  stopFringeTimer()
  stopCursorTimer()
  stopShowcaseTimer()
  stopRaf()
  resizeObserver?.disconnect()
  resizeObserver = null
  mutationObserver?.disconnect()
  mutationObserver = null
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionQuery?.removeEventListener('change', handleReducedMotionChange)
})
</script>

<style>
.hero-hex-field,
.hero-hex-field *,
.hero-hex-canvas {
  transition: none !important;
}
</style>
