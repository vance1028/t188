<script setup lang="ts">
import type { WindCondition } from '../core/types'

const props = defineProps<{
  windCondition: WindCondition
  viewMode: 'single' | 'rose'
}>()

const emit = defineEmits<{
  (e: 'update:windSpeed', value: number): void
  (e: 'update:windDirection', value: number): void
  (e: 'update:viewMode', value: 'single' | 'rose'): void
}>()

const directions = [
  { label: 'N', value: 0 },
  { label: 'NE', value: 45 },
  { label: 'E', value: 90 },
  { label: 'SE', value: 135 },
  { label: 'S', value: 180 },
  { label: 'SW', value: 225 },
  { label: 'W', value: 270 },
  { label: 'NW', value: 315 }
]

function onSpeedInput(e: Event) {
  const val = parseFloat((e.target as HTMLInputElement).value)
  if (!isNaN(val)) emit('update:windSpeed', val)
}

function onDirInput(e: Event) {
  const val = parseFloat((e.target as HTMLInputElement).value)
  if (!isNaN(val)) emit('update:windDirection', val)
}
</script>

<template>
  <div class="wind-control">
    <h3>风况设置</h3>

    <div class="mode-tabs">
      <button
        class="tab"
        :class="{ active: viewMode === 'single' }"
        @click="emit('update:viewMode', 'single')"
      >
        单风向
      </button>
      <button
        class="tab"
        :class="{ active: viewMode === 'rose' }"
        @click="emit('update:viewMode', 'rose')"
      >
        风玫瑰
      </button>
    </div>

    <div v-if="viewMode === 'single'" class="controls">
      <div class="control-item">
        <label>风速 (m/s)</label>
        <input
          type="range"
          min="1"
          max="25"
          step="0.5"
          :value="windCondition.windSpeed"
          @input="onSpeedInput"
        />
        <span class="value">{{ windCondition.windSpeed.toFixed(1) }} m/s</span>
      </div>

      <div class="control-item">
        <label>风向 (°)</label>
        <input
          type="range"
          min="0"
          max="359"
          step="1"
          :value="windCondition.windDirection"
          @input="onDirInput"
        />
        <span class="value">{{ windCondition.windDirection.toFixed(0) }}°</span>
      </div>

      <div class="compass">
        <button
          v-for="d in directions"
          :key="d.value"
          class="dir-btn"
          :class="{ active: Math.abs(windCondition.windDirection - d.value) < 22.5 }"
          @click="emit('update:windDirection', d.value)"
        >
          {{ d.label }}
        </button>
      </div>
    </div>

    <div v-else class="rose-hint">
      <p>使用风玫瑰中的各风向频率加权计算年发电量。</p>
      <p>可在下方风玫瑰面板中调整各扇区。</p>
    </div>
  </div>
</template>

<style scoped>
.wind-control {
  background: rgba(15, 30, 50, 0.9);
  color: #fff;
  padding: 16px;
  border-radius: 8px;
  backdrop-filter: blur(8px);
}

h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #7ec8ff;
}

.mode-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
  background: rgba(255, 255, 255, 0.05);
  padding: 3px;
  border-radius: 6px;
}

.tab {
  flex: 1;
  padding: 8px 12px;
  border: none;
  background: transparent;
  color: #8aa7c8;
  cursor: pointer;
  border-radius: 4px;
  font-size: 13px;
  transition: all 0.2s;
}

.tab.active {
  background: #3a8ec0;
  color: #fff;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.control-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.control-item label {
  font-size: 12px;
  color: #8aa7c8;
}

.control-item input[type='range'] {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  outline: none;
}

.control-item input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  background: #5cd6a3;
  border-radius: 50%;
  cursor: pointer;
}

.value {
  font-size: 13px;
  font-family: 'SF Mono', Monaco, monospace;
  color: #5cd6a3;
  align-self: flex-end;
}

.compass {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
  margin-top: 4px;
}

.dir-btn {
  padding: 6px 0;
  border: none;
  background: rgba(255, 255, 255, 0.05);
  color: #8aa7c8;
  cursor: pointer;
  border-radius: 4px;
  font-size: 12px;
  transition: all 0.2s;
}

.dir-btn.active {
  background: #3a8ec0;
  color: #fff;
}

.rose-hint p {
  font-size: 13px;
  color: #8aa7c8;
  margin: 4px 0;
  line-height: 1.5;
}
</style>
