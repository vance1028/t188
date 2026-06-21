<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { WindFarmScene } from '../three/WindFarmScene'
import type { Turbine, WindCondition, FarmResult } from '../core/types'

const props = defineProps<{
  turbines: Turbine[]
  windCondition: WindCondition
  farmResult: FarmResult
  selectedTurbineId: string | null
}>()

const emit = defineEmits<{
  (e: 'turbine-click', id: string | null): void
  (e: 'turbine-move', id: string, x: number, y: number): void
  (e: 'add-turbine', x: number, y: number): void
}>()

const containerRef = ref<HTMLDivElement | null>(null)
let scene: WindFarmScene | null = null

onMounted(() => {
  if (!containerRef.value) return
  scene = new WindFarmScene({
    container: containerRef.value,
    onTurbineClick: (id) => emit('turbine-click', id),
    onTurbineMove: (id, x, y) => emit('turbine-move', id, x, y),
    onAddTurbine: (x, y) => emit('add-turbine', x, y)
  })
  props.turbines.forEach((t) => scene!.addTurbine(t))
  scene.setWindDirection(props.windCondition.windDirection)
  scene.updateFarmResult(props.farmResult)
  scene.focusCamera()
})

onUnmounted(() => {
  scene?.dispose()
  scene = null
})

const prevIds = new Set<string>()

watch(
  () => props.turbines,
  (newTurbines) => {
    if (!scene) return
    const newIds = new Set(newTurbines.map((t) => t.id))
    prevIds.forEach((id) => {
      if (!newIds.has(id)) {
        scene!.removeTurbine(id)
      }
    })
    newTurbines.forEach((t) => {
      if (!prevIds.has(t.id)) {
        scene!.addTurbine(t)
      }
    })
    prevIds.clear()
    newIds.forEach((id) => prevIds.add(id))
  },
  { deep: true }
)

watch(
  () => props.windCondition.windDirection,
  (dir) => {
    scene?.setWindDirection(dir)
  }
)

watch(
  () => props.farmResult,
  (result) => {
    scene?.updateFarmResult(result)
  },
  { deep: true }
)

defineExpose({
  focusCamera: () => scene?.focusCamera()
})
</script>

<template>
  <div ref="containerRef" class="scene-container"></div>
</template>

<style scoped>
.scene-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>
