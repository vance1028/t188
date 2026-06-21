<script setup lang="ts">
import type { TurbineResult } from '../core/types'

defineProps<{
  turbines: TurbineResult[]
  selectedId: string | null
  sortBy: 'power' | 'wakeLoss'
}>()

const emit = defineEmits<{
  (e: 'select', id: string): void
}>()

function formatPower(watts: number): string {
  if (watts >= 1e6) return (watts / 1e6).toFixed(2) + ' MW'
  if (watts >= 1e3) return (watts / 1e3).toFixed(1) + ' kW'
  return watts.toFixed(1) + ' W'
}
</script>

<template>
  <div class="ranking-panel">
    <h3>风机出力排行</h3>

    <div class="ranking-list">
      <div
        v-for="(t, idx) in turbines"
        :key="t.turbineId"
        class="ranking-item"
        :class="{ selected: t.turbineId === selectedId }"
        @click="emit('select', t.turbineId)"
      >
        <div class="rank">{{ idx + 1 }}</div>
        <div class="info">
          <div class="name">{{ t.turbineId }}</div>
          <div class="bar-row">
            <div
              class="bar"
              :style="{
                width: (t.power / (turbines[0]?.power || 1)) * 100 + '%',
                background: sortBy === 'wakeLoss'
                  ? `hsl(${120 - t.wakeLoss * 120}, 70%, 55%)`
                  : '#5cd6a3'
              }"
            ></div>
          </div>
        </div>
        <div class="values">
          <div class="power">{{ formatPower(t.power) }}</div>
          <div class="loss" v-if="t.wakeLoss > 0">
            -{{ (t.wakeLoss * 100).toFixed(1) }}%
          </div>
        </div>
      </div>

      <div v-if="turbines.length === 0" class="empty">
        暂无风机，双击海面添加
      </div>
    </div>
  </div>
</template>

<style scoped>
.ranking-panel {
  background: rgba(15, 30, 50, 0.9);
  color: #fff;
  padding: 16px;
  border-radius: 8px;
  backdrop-filter: blur(8px);
  max-height: 380px;
  display: flex;
  flex-direction: column;
}

h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #7ec8ff;
  flex-shrink: 0;
}

.ranking-list {
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.ranking-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.ranking-item.selected {
  background: rgba(90, 200, 255, 0.15);
  outline: 1px solid #5ac8ff;
}

.rank {
  width: 20px;
  font-size: 13px;
  font-weight: 600;
  color: #8aa7c8;
  flex-shrink: 0;
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 4px;
}

.bar-row {
  height: 4px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 2px;
  overflow: hidden;
}

.bar {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s ease, background 0.3s ease;
}

.values {
  text-align: right;
  flex-shrink: 0;
}

.power {
  font-size: 13px;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, monospace;
  color: #5cd6a3;
}

.loss {
  font-size: 11px;
  color: #ff8a65;
}

.empty {
  text-align: center;
  color: #8aa7c8;
  font-size: 13px;
  padding: 20px 0;
}
</style>
