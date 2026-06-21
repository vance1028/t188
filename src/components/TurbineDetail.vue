<script setup lang="ts">
import type { TurbineResult, Turbine } from '../core/types'

defineProps<{
  turbine: Turbine | null
  result: TurbineResult | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'delete'): void
}>()

function formatPower(watts: number): string {
  if (watts >= 1e6) return (watts / 1e6).toFixed(2) + ' MW'
  if (watts >= 1e3) return (watts / 1e3).toFixed(1) + ' kW'
  return watts.toFixed(1) + ' W'
}
</script>

<template>
  <div v-if="turbine" class="detail-panel">
    <div class="header">
      <h3>{{ turbine.id }} 详情</h3>
      <button class="close-btn" @click="emit('close')">×</button>
    </div>

    <div v-if="result" class="detail-content">
      <div class="detail-row">
        <span class="label">来流风速</span>
        <span class="value">{{ result.inflowSpeed.toFixed(2) }} m/s</span>
      </div>
      <div class="detail-row highlight">
        <span class="label">实际有效风速</span>
        <span class="value">{{ result.effectiveSpeed.toFixed(2) }} m/s</span>
      </div>
      <div class="detail-row">
        <span class="label">出力</span>
        <span class="value power">{{ formatPower(result.power) }}</span>
      </div>
      <div class="detail-row loss">
        <span class="label">尾流损失</span>
        <span class="value">{{ (result.wakeLoss * 100).toFixed(2) }}%</span>
      </div>

      <div v-if="result.wakeSources.length > 0" class="wake-sources">
        <div class="sources-title">受影响来源</div>
        <div class="source-list">
          <div
            v-for="s in result.wakeSources"
            :key="s.sourceId"
            class="source-item"
          >
            <span class="source-id">{{ s.sourceId }}</span>
            <span class="source-deficit">-{{ (s.speedDeficit * 100).toFixed(1) }}%</span>
          </div>
        </div>
      </div>
      <div v-else class="no-wake">
        未受尾流影响
      </div>

      <div class="position-info">
        <div>位置: ({{ turbine.position.x.toFixed(0) }}, {{ turbine.position.y.toFixed(0) }})</div>
      </div>
    </div>

    <button class="delete-btn" @click="emit('delete')">
      删除风机
    </button>
  </div>
</template>

<style scoped>
.detail-panel {
  background: rgba(15, 30, 50, 0.9);
  color: #fff;
  padding: 16px;
  border-radius: 8px;
  backdrop-filter: blur(8px);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #7ec8ff;
}

.close-btn {
  width: 26px;
  height: 26px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #8aa7c8;
  border-radius: 4px;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}

.close-btn:hover {
  background: rgba(255, 100, 100, 0.3);
  color: #fff;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 4px;
}

.detail-row.highlight {
  background: rgba(90, 200, 255, 0.1);
}

.detail-row.loss .value {
  color: #ff8a65;
}

.label {
  font-size: 13px;
  color: #8aa7c8;
}

.value {
  font-size: 13px;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, monospace;
}

.value.power {
  color: #5cd6a3;
}

.wake-sources {
  margin-top: 4px;
}

.sources-title {
  font-size: 12px;
  color: #8aa7c8;
  margin-bottom: 6px;
}

.source-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.source-item {
  display: flex;
  justify-content: space-between;
  padding: 6px 10px;
  background: rgba(255, 138, 101, 0.1);
  border-radius: 4px;
  font-size: 12px;
}

.source-id {
  color: #ffb090;
}

.source-deficit {
  color: #ff8a65;
  font-family: 'SF Mono', Monaco, monospace;
}

.no-wake {
  font-size: 12px;
  color: #5cd6a3;
  padding: 8px;
  text-align: center;
  background: rgba(92, 214, 163, 0.1);
  border-radius: 4px;
}

.position-info {
  font-size: 12px;
  color: #8aa7c8;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 4px;
  margin-top: 4px;
}

.delete-btn {
  width: 100%;
  padding: 10px;
  border: none;
  background: rgba(255, 100, 100, 0.2);
  color: #ff8a8a;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.2s;
}

.delete-btn:hover {
  background: rgba(255, 100, 100, 0.35);
}
</style>
