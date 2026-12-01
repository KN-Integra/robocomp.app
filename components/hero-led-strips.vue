<template>
  <div
    class="hero-led-strips pointer-events-none hidden md:block absolute inset-x-0 top-20 -bottom-20 z-[15] overflow-hidden"
    aria-hidden="true"
  >
    <div v-for="track in tracks" :key="track.id" class="hero-led-track" :style="getTrackStyle(track)">
      <div
        v-for="beam in track.beams"
        :key="beam.id"
        class="hero-led-runner"
        :class="track.direction === 'down' ? 'hero-led-runner-down' : 'hero-led-runner-up'"
        :style="getRunnerStyle(track, beam)"
      >
        <div class="hero-led-beam" :class="`hero-led-beam-${beam.color}`"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type LedColor = 'blue' | 'red' | 'white'
type LedDirection = 'down' | 'up'
type LedSide = 'left' | 'right'

interface LedBeam {
  id: string
  color: LedColor
  heightPx: number
  delaySeconds: number
  staticPercent: number
}

interface LedTrack {
  id: string
  side: LedSide
  offsetPx: number
  widthPx: number
  durationSeconds: number
  direction: LedDirection
  beams: LedBeam[]
}

const tracks: LedTrack[] = [
  {
    id: 'left-1',
    side: 'left',
    offsetPx: 10,
    widthPx: 2,
    durationSeconds: 9.6,
    direction: 'down',
    beams: [
      { id: 'left-1-a', color: 'red', heightPx: 195, delaySeconds: -1.4, staticPercent: 22 },
      { id: 'left-1-b', color: 'blue', heightPx: 150, delaySeconds: -6.2, staticPercent: 62 }
    ]
  },
  {
    id: 'left-2',
    side: 'left',
    offsetPx: 19,
    widthPx: 2.5,
    durationSeconds: 8.2,
    direction: 'up',
    beams: [
      { id: 'left-2-a', color: 'blue', heightPx: 220, delaySeconds: -2.8, staticPercent: 36 },
      { id: 'left-2-b', color: 'white', heightPx: 135, delaySeconds: -6.9, staticPercent: 68 }
    ]
  },
  {
    id: 'left-3',
    side: 'left',
    offsetPx: 28,
    widthPx: 1.5,
    durationSeconds: 11.8,
    direction: 'down',
    beams: [
      { id: 'left-3-a', color: 'white', heightPx: 170, delaySeconds: -4.1, staticPercent: 48 },
      { id: 'left-3-b', color: 'red', heightPx: 140, delaySeconds: -10, staticPercent: 18 }
    ]
  },
  {
    id: 'left-4',
    side: 'left',
    offsetPx: 36,
    widthPx: 2,
    durationSeconds: 7.2,
    direction: 'up',
    beams: [
      { id: 'left-4-a', color: 'red', heightPx: 165, delaySeconds: -0.9, staticPercent: 56 },
      { id: 'left-4-b', color: 'blue', heightPx: 125, delaySeconds: -4.5, staticPercent: 28 }
    ]
  },
  {
    id: 'right-1',
    side: 'right',
    offsetPx: 10,
    widthPx: 2,
    durationSeconds: 8.8,
    direction: 'up',
    beams: [
      { id: 'right-1-a', color: 'blue', heightPx: 210, delaySeconds: -1.9, staticPercent: 30 },
      { id: 'right-1-b', color: 'white', heightPx: 145, delaySeconds: -6.3, staticPercent: 66 }
    ]
  },
  {
    id: 'right-2',
    side: 'right',
    offsetPx: 19,
    widthPx: 2.5,
    durationSeconds: 10.4,
    direction: 'down',
    beams: [
      { id: 'right-2-a', color: 'red', heightPx: 185, delaySeconds: -3.2, staticPercent: 44 },
      { id: 'right-2-b', color: 'blue', heightPx: 160, delaySeconds: -8.4, staticPercent: 18 }
    ]
  },
  {
    id: 'right-3',
    side: 'right',
    offsetPx: 28,
    widthPx: 1.5,
    durationSeconds: 7,
    direction: 'up',
    beams: [
      { id: 'right-3-a', color: 'white', heightPx: 150, delaySeconds: -2.2, staticPercent: 54 },
      { id: 'right-3-b', color: 'red', heightPx: 130, delaySeconds: -5.7, staticPercent: 24 }
    ]
  },
  {
    id: 'right-4',
    side: 'right',
    offsetPx: 36,
    widthPx: 2,
    durationSeconds: 12.6,
    direction: 'down',
    beams: [
      { id: 'right-4-a', color: 'blue', heightPx: 230, delaySeconds: -5.1, staticPercent: 60 },
      { id: 'right-4-b', color: 'red', heightPx: 145, delaySeconds: -11.4, staticPercent: 34 }
    ]
  }
]

function getTrackStyle(track: LedTrack): Record<string, string> {
  return {
    [track.side]: `${track.offsetPx}px`,
    width: `${track.widthPx}px`
  }
}

function getRunnerStyle(track: LedTrack, beam: LedBeam): Record<string, string> {
  return {
    '--beam-height': `${beam.heightPx}px`,
    '--static-y': `${beam.staticPercent}%`,
    'animationDuration': `${track.durationSeconds}s`,
    'animationDelay': `${beam.delaySeconds}s`
  }
}
</script>

<style>
.hero-led-strips {
  /* stylelint-disable-next-line property-no-vendor-prefix */
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 7%, black 70%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 7%, black 70%, transparent 100%);
  transition: none !important;
}

.hero-led-strips * {
  transition: none !important;
}

.hero-led-track {
  position: absolute;
  top: 0;
  bottom: 0;
}

.hero-led-runner {
  position: absolute;
  top: calc(-1 * var(--beam-height));
  left: 0;
  width: 100%;
  height: calc(100% + var(--beam-height));
  will-change: transform;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.hero-led-runner-down {
  animation-name: hero-led-move-down;
}

.hero-led-runner-up {
  animation-name: hero-led-move-up;
}

.hero-led-beam {
  position: relative;
  width: 100%;
  height: var(--beam-height);
  border-radius: 9999px;
}

.hero-led-beam::after {
  content: '';
  position: absolute;
  inset: 15% 0;
  border-radius: 9999px;
}

.hero-led-beam-blue {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgb(var(--robocomp-blue) / 45%) 18%,
    rgb(var(--robocomp-blue)) 36%,
    rgb(var(--robocomp-white)) 50%,
    rgb(var(--robocomp-blue)) 64%,
    rgb(var(--robocomp-blue) / 45%) 82%,
    transparent 100%
  );
}

.hero-led-beam-blue::after {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgb(var(--robocomp-blue) / 90%) 25%,
    rgb(var(--robocomp-white)) 50%,
    rgb(var(--robocomp-blue) / 90%) 75%,
    transparent 100%
  );
  box-shadow:
    0 0 6px rgb(var(--robocomp-blue) / 95%),
    0 0 14px rgb(var(--robocomp-blue) / 70%),
    0 0 28px rgb(var(--robocomp-blue) / 40%);
}

.hero-led-beam-red {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgb(var(--robocomp-red) / 45%) 18%,
    rgb(var(--robocomp-red)) 36%,
    rgb(var(--robocomp-white) / 95%) 50%,
    rgb(var(--robocomp-red)) 64%,
    rgb(var(--robocomp-red) / 45%) 82%,
    transparent 100%
  );
}

.hero-led-beam-red::after {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgb(var(--robocomp-red) / 90%) 25%,
    rgb(var(--robocomp-white) / 95%) 50%,
    rgb(var(--robocomp-red) / 90%) 75%,
    transparent 100%
  );
  box-shadow:
    0 0 6px rgb(var(--robocomp-red) / 95%),
    0 0 14px rgb(var(--robocomp-red) / 70%),
    0 0 28px rgb(var(--robocomp-red) / 40%);
}

.hero-led-beam-white {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgb(var(--robocomp-white) / 35%) 18%,
    rgb(var(--robocomp-white) / 88%) 38%,
    rgb(var(--robocomp-white)) 50%,
    rgb(var(--robocomp-white) / 88%) 62%,
    rgb(var(--robocomp-white) / 35%) 82%,
    transparent 100%
  );
}

.hero-led-beam-white::after {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgb(var(--robocomp-white) / 85%) 25%,
    rgb(var(--robocomp-white)) 50%,
    rgb(var(--robocomp-white) / 85%) 75%,
    transparent 100%
  );
  box-shadow:
    0 0 6px rgb(var(--robocomp-white) / 90%),
    0 0 14px rgb(var(--robocomp-white) / 55%),
    0 0 24px rgb(var(--robocomp-blue) / 30%);
}

@keyframes hero-led-move-down {
  from {
    transform: translateY(0%);
  }

  to {
    transform: translateY(100%);
  }
}

@keyframes hero-led-move-up {
  from {
    transform: translateY(100%);
  }

  to {
    transform: translateY(0%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-led-runner {
    animation: none !important;
    transform: translateY(var(--static-y, 35%)) !important;
  }
}
</style>
