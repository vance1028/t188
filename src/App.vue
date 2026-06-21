<script setup lang="ts">
import { ref } from 'vue'
import WindFarmViewer from './components/WindFarmViewer.vue'
import OverviewPanel from './components/OverviewPanel.vue'
import WindControl from './components/WindControl.vue'
import TurbineRanking from './components/TurbineRanking.vue'
import TurbineDetail from './components/TurbineDetail.vue'
import WindRosePanel from './components/WindRosePanel.vue'
import { useWindFarm } from './composables/useWindFarm'

const {
  turbines,
  windCondition,
  windRose,
  selectedTurbineId,
  viewMode,
  farmResult,
  annualResult,
  selectedTurbine,
  selectedTurbineResult,
  sortedTurbinesByPower,
  addTurbine,
  removeTurbine,
  updateTurbinePosition,
  setWindSpeed,
  setWindDirection,
  selectTurbine,
  loadDefaultLayout,
  clearAll
} = useWindFarm()

const viewerRef = ref<InstanceType<typeof WindFarmViewer> | null>(null)
const sortBy = ref<'power' | 'wakeLoss'>('power')

loadDefaultLayout()

function handleTurbineMove(id: string, x: number, y: number) {
  updateTurbinePosition(id, x, y)
}

function handleAddTurbine(x: number, y: number) {
  addTurbine(x, y)
}

function handleDeleteTurbine() {
  if (selectedTurbineId.value) {
    removeTurbine(selectedTurbineId.value)
  }
}

function focusCamera() {
  viewerRef.value?.focusCamera()
}
</script>

<template>
  <div class="app">
    <div class="viewer">
      <WindFarmViewer
        ref="viewerRef"
        :turbines="turbines"
        :wind-condition="windCondition"
        :farm-result="farmResult"
        :selected-turbine-id="selectedTurbineId"
        @turbine-click="selectTurbine"
        @turbine-move="handleTurbineMove"
        @add-turbine="handleAddTurbine"
      />
    </div>

    <div class="left-panel">
      <OverviewPanel
        :farm-result="farmResult"
        :annual-result="annualResult"
        :view-mode="viewMode"
        :turbine-count="turbines.length"
      />

      <WindControl
        :wind-condition="windCondition"
        :view-mode="viewMode"
        @update:wind-speed="setWindSpeed"
        @update:wind-direction="setWindDirection"
        @update:view-mode="viewMode = $event"
      />

      <div class="action-bar">
        <button class="action-btn" @click="focusCamera">
          聚焦视角
        </button>
        <button class="action-btn danger" @click="clearAll">
          清空全部
        </button>
      </div>

      <div class="hint">
        <p>💡 提示：</p>
        <ul>
          <li>双击海面添加风机</li>
          <li>拖动风机调整位置</li>
          <li>点击风机查看详情</li>
          <li>鼠标左键旋转视角</li>
          <li>右键平移视角</li>
          <li>滚轮缩放</li>
        </ul>
      </div>
    </div>

    <div class="right-panel">
      <div class="sort-tabs">
        <button
          :class="{ active: sortBy === 'power' }"
          @click="sortBy = 'power'"
        >
          按出力
        </button>
        <button
          :class="{ active: sortBy === 'wakeLoss' }"
          @click="sortBy = 'wakeLoss'"
        >
          按损失
        </button>
      </div>

      <TurbineRanking
        :turbines="sortBy === 'power' ? sortedTurbinesByPower : sortedTurbinesByPower.slice().sort((a, b) => b.wakeLoss - a.wakeLoss)"
        :selected-id="selectedTurbineId"
        :sort-by="sortBy"
        @select="selectTurbine"
      />

      <TurbineDetail
        v-if="selectedTurbineId"
        :turbine="selectedTurbine"
        :result="selectedTurbineResult"
        @close="selectTurbine(null)"
        @delete="handleDeleteTurbine"
      />

      <WindRosePanel
        v-if="viewMode === 'rose'"
        :sectors="windRose"
        @update:sectors="windRose = $event"
      />
    </div>
  </div>
</template>

<style>
html, body, #app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>

<style scoped>
.app {
  width: 100vw;
  height: 100vh;
  position: relative;
  display: flex;
}

.viewer {
  flex: 1;
  position: relative;
}

.left-panel {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 280px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 10;
}

.right-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 10;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.sort-tabs {
  display: flex;
  gap: 4px;
  background: rgba(15, 30, 50, 0.9);
  padding: 4px;
  border-radius: 6px;
}

.sort-tabs button {
  flex: 1;
  padding: 8px;
  border: none;
  background: transparent;
  color: #8aa7c8;
  cursor: pointer;
  border-radius: 4px;
  font-size: 13px;
  transition: all 0.2s;
}

.sort-tabs button.active {
  background: #3a8ec0;
  color: #fff;
}

.action-bar {
  display: flex;
  gap: 8px;
}

.action-btn {
  flex: 1;
  padding: 10px;
  border: none;
  background: rgba(58, 142, 192, 0.8);
  color: #fff;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.2s;
  backdrop-filter: blur(8px);
}

.action-btn:hover {
  background: rgba(90, 170, 220, 0.9);
}

.action-btn.danger {
  background: rgba(200, 80, 80, 0.7);
}

.action-btn.danger:hover {
  background: rgba(230, 100, 100, 0.8);
}

.hint {
  background: rgba(15, 30, 50, 0.7);
  color: #8aa7c8;
  padding: 12px 14px;
  border-radius: 8px;
  font-size: 12px;
  backdrop-filter: blur(8px);
}

.hint p {
  margin: 0 0 6px 0;
  color: #7ec8ff;
  font-size: 12px;
}

.hint ul {
  margin: 0;
  padding-left: 18px;
  line-height: 1.8;
}
</style>
