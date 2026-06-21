import { ref, computed, reactive } from 'vue'
import type { Turbine, WindCondition, FarmResult, WindRoseSector, AnnualResult } from '../core/types'
import { DEFAULT_TURBINE, calculateFarm, calculateAnnualEnergy, createDefaultWindRose } from '../core'

let turbineIdCounter = 0

export function useWindFarm() {
  const turbines = ref<Turbine[]>([])
  const windCondition = reactive<WindCondition>({
    windSpeed: 10,
    windDirection: 180
  })
  const windRose = ref<WindRoseSector[]>(createDefaultWindRose())
  const selectedTurbineId = ref<string | null>(null)
  const viewMode = ref<'single' | 'rose'>('single')

  const farmResult = computed<FarmResult>(() => {
    return calculateFarm(turbines.value, windCondition)
  })

  const annualResult = computed<AnnualResult>(() => {
    return calculateAnnualEnergy(turbines.value, windRose.value)
  })

  const selectedTurbine = computed(() => {
    return turbines.value.find((t) => t.id === selectedTurbineId.value) || null
  })

  const selectedTurbineResult = computed(() => {
    if (!selectedTurbineId.value) return null
    return farmResult.value.turbines.find((t) => t.turbineId === selectedTurbineId.value) || null
  })

  const sortedTurbinesByPower = computed(() => {
    return [...farmResult.value.turbines].sort((a, b) => b.power - a.power)
  })

  const sortedTurbinesByWakeLoss = computed(() => {
    return [...farmResult.value.turbines].sort((a, b) => b.wakeLoss - a.wakeLoss)
  })

  function addTurbine(x: number, y: number) {
    const id = `T${++turbineIdCounter}`
    turbines.value.push({
      id,
      position: { x, y },
      spec: { ...DEFAULT_TURBINE }
    })
    return id
  }

  function removeTurbine(id: string) {
    const idx = turbines.value.findIndex((t) => t.id === id)
    if (idx >= 0) {
      turbines.value.splice(idx, 1)
      if (selectedTurbineId.value === id) {
        selectedTurbineId.value = null
      }
    }
  }

  function updateTurbinePosition(id: string, x: number, y: number) {
    const t = turbines.value.find((t) => t.id === id)
    if (t) {
      t.position.x = x
      t.position.y = y
    }
  }

  function setWindSpeed(speed: number) {
    windCondition.windSpeed = speed
  }

  function setWindDirection(dir: number) {
    windCondition.windDirection = dir
  }

  function selectTurbine(id: string | null) {
    selectedTurbineId.value = id
  }

  function loadDefaultLayout() {
    turbines.value = []
    turbineIdCounter = 0
    const positions = [
      [-1500, -1000], [-500, -1000], [500, -1000], [1500, -1000],
      [-1500, 0], [-500, 0], [500, 0], [1500, 0],
      [-1500, 1000], [-500, 1000], [500, 1000], [1500, 1000]
    ]
    positions.forEach(([x, y]) => addTurbine(x, y))
  }

  function clearAll() {
    turbines.value = []
    selectedTurbineId.value = null
    turbineIdCounter = 0
  }

  return {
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
    sortedTurbinesByWakeLoss,
    addTurbine,
    removeTurbine,
    updateTurbinePosition,
    setWindSpeed,
    setWindDirection,
    selectTurbine,
    loadDefaultLayout,
    clearAll
  }
}

export type WindFarmState = ReturnType<typeof useWindFarm>
