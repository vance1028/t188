<script setup lang="ts">
import type { WindRoseSector } from '../core/types'

const props = defineProps<{
  sectors: WindRoseSector[]
}>()

const emit = defineEmits<{
  (e: 'update:sectors', value: WindRoseSector[]): void
}>()

function updateSector(index: number, field: 'frequency' | 'windSpeed', value: number) {
  const newSectors = [...props.sectors]
  newSectors[index] = { ...newSectors[index], [field]: value }
  emit('update:sectors', newSectors)
}

function getDirectionLabel(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const idx = Math.round(deg / 45) % 8
  return dirs[idx]
}

function resetDefault() {
  const defaultRose = [
    { direction: 0,   frequency: 0.08, windSpeed: 8 },
    { direction: 30,  frequency: 0.07, windSpeed: 8.5 },
    { direction: 60,  frequency: 0.06, windSpeed: 7.5 },
    { direction: 90,  frequency: 0.08, windSpeed: 9 },
    { direction: 120, frequency: 0.10, windSpeed: 9.5 },
    { direction: 150, frequency: 0.12, windSpeed: 10 },
    { direction: 180, frequency: 0.11, windSpeed: 10.5 },
    { direction: 210, frequency: 0.10, windSpeed: 9.5 },
    { direction: 240, frequency: 0.09, windSpeed: 9 },
    { direction: 270, frequency: 0.08, windSpeed: 8.5 },
    { direction: 300, frequency: 0.06, windSpeed: 7.5 },
    { direction: 330, frequency: 0.05, windSpeed: 7 }
  ]
  emit('update:sectors', defaultRose)
}
</script>

<template>
  <div class="rose-panel">
    <div class="header">
      <h3>风玫瑰</h3>
      <button class="reset-btn" @click="resetDefault">重置</button>
    </div>

    <div class="rose-visual">
      <svg viewBox="-50 -50 100 100" class="rose-svg">
        <circle cx="0" cy="0" r="40" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5" />
        <circle cx="0" cy="0" r="26" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5" />
        <circle cx="0" cy="0" r="13" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5" />
        <g v-for="(s, i) in sectors" :key="i">
          <path
            :d="`M0,0 L${Math.sin(s.direction * Math.PI / 180) * s.frequency * 160},${-Math.cos(s.direction * Math.PI / 180) * s.frequency * 160}`"
            stroke="#5ac8ff"
            stroke-width="3"
            stroke-linecap="round"
          />
        </g>
        <text x="0" y="-44" text-anchor="middle" fill="#8aa7c8" font-size="6">N</text>
        <text x="44" y="2" text-anchor="middle" fill="#8aa7c8" font-size="6">E</text>
        <text x="0" y="48" text-anchor="middle" fill="#8aa7c8" font-size="6">S</text>
        <text x="-44" y="2" text-anchor="middle" fill="#8aa7c8" font-size="6">W</text>
      </svg>
    </div>

    <div class="sector-list">
      <div
        v-for="(sector, idx) in sectors"
        :key="idx"
        class="sector-item"
      >
        <div class="sector-dir">{{ getDirectionLabel(sector.direction) }}</div>
        <div class="sector-controls">
          <div class="ctrl">
          <label>频率</label>
          <input
            type="range"
            min="0"
            max="0.3"
            step="0.01"
            :value="sector.frequency"
            @input="updateSector(idx, 'frequency', parseFloat(($event.target as HTMLInputElement).value))"
          />
          <span>{{ (sector.frequency * 100).toFixed(0) }}%</span>
        </div>
        <div class="ctrl">
          <label>风速</label>
          <input
            type="range"
            min="1"
            max="20"
            step="0.5"
            :value="sector.windSpeed"
            @input="updateSector(idx, 'windSpeed', parseFloat(($event.target as HTMLInputElement).value))"
          />
          <span>{{ sector.windSpeed.toFixed(1) }} m/s</span>
        </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rose-panel {
  background: rgba(15, 30, 50, 0.9);
  color: #fff;
  padding: 16px;
  border-radius: 8px;
  backdrop-filter: blur(8px);
  max-height: 480px;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #7ec8ff;
}

.reset-btn {
  padding: 4px 10px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #8aa7c8;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.reset-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.rose-visual {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
}

.rose-svg {
  width: 120px;
  height: 120px;
}

.sector-list {
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sector-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 6px;
}

.sector-dir {
  width: 28px;
  font-size: 13px;
  font-weight: 600;
  color: #7ec8ff;
  flex-shrink: 0;
}

.sector-controls {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ctrl {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.ctrl label {
  color: #8aa7c8;
  width: 28px;
  flex-shrink: 0;
}

.ctrl input[type='range'] {
  flex: 1;
  height: 3px;
  -webkit-appearance: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.ctrl input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 10px;
  height: 10px;
  background: #5cd6a3;
  border-radius: 50%;
  cursor: pointer;
}

.ctrl span {
  width: 50px;
  text-align: right;
  font-family: 'SF Mono', Monaco, monospace;
  font-size: 11px;
  color: #5cd6a3;
  flex-shrink: 0;
}
</style>
