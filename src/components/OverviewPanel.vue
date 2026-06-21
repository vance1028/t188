<script setup lang="ts">
import type { FarmResult, AnnualResult } from '../core/types'

defineProps<{
  farmResult: FarmResult
  annualResult: AnnualResult
  viewMode: 'single' | 'rose'
  turbineCount: number
}>()

function formatPower(watts: number): string {
  if (watts >= 1e9) return (watts / 1e9).toFixed(2) + ' GW'
  if (watts >= 1e6) return (watts / 1e6).toFixed(2) + ' MW'
  if (watts >= 1e3) return (watts / 1e3).toFixed(2) + ' kW'
  return watts.toFixed(1) + ' W'
}

function formatEnergy(joules: number): string {
  const wattHours = joules / 1000 / 1000
  if (wattHours >= 1e9) return (wattHours / 1e9).toFixed(2) + ' GWh'
  if (wattHours >= 1e6) return (wattHours / 1e6).toFixed(2) + ' MWh'
  if (wattHours >= 1e3) return (wattHours / 1e3).toFixed(2) + ' kWh'
  return wattHours.toFixed(1) + ' Wh'
}
</script>

<template>
  <div class="overview-panel">
    <h3>全场总览</h3>
    <div class="metric-row">
      <div class="metric">
        <div class="metric-label">风机数量</div>
        <div class="metric-value">{{ turbineCount }}</div>
      </div>
    </div>

    <div v-if="viewMode === 'single'" class="metric-row">
      <div class="metric">
        <div class="metric-label">实际总功率</div>
        <div class="metric-value power">{{ formatPower(farmResult.totalPower) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">理想总功率</div>
        <div class="metric-value ideal">{{ formatPower(farmResult.idealTotalPower) }}</div>
      </div>
    </div>

    <div v-if="viewMode === 'rose'" class="metric-row">
      <div class="metric">
        <div class="metric-label">年发电量</div>
        <div class="metric-value power">{{ formatEnergy(annualResult.totalEnergy) }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">理想年发电量</div>
        <div class="metric-value ideal">{{ formatEnergy(annualResult.idealTotalEnergy) }}</div>
      </div>
    </div>

    <div class="metric-row">
      <div class="metric loss">
        <div class="metric-label">尾流损失</div>
        <div class="metric-value">
          {{ (viewMode === 'single' ? farmResult.wakeLossPercent : annualResult.wakeLossPercent).toFixed(2) }}%
        </div>
      </div>
    </div>

    <div class="loss-bar">
      <div
        class="loss-fill"
        :style="{
          width: (viewMode === 'single' ? farmResult.wakeLossPercent : annualResult.wakeLossPercent) + '%'
        }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.overview-panel {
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

.metric-row {
  display: flex;
  gap: 12px;
  margin-bottom: 10px;
}

.metric {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  padding: 10px 12px;
  border-radius: 6px;
}

.metric-label {
  font-size: 12px;
  color: #8aa7c8;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 18px;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, monospace;
}

.metric-value.power {
  color: #5cd6a3;
}

.metric-value.ideal {
  color: #8aa7c8;
}

.metric.loss .metric-value {
  color: #ff8a65;
}

.loss-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
  margin-top: 4px;
}

.loss-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff6b6b, #ff8a65);
  transition: width 0.3s ease;
}
</style>
