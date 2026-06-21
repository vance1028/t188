import type {
  Turbine,
  WindCondition,
  FarmResult,
  TurbineResult
} from './types'
import { calculatePower } from './turbine'
import {
  getSpeedDeficitAtPoint,
  combineWakeDeficits,
  DEFAULT_WAKE_OPTIONS,
  type WakeOptions
} from './wake'

export function calculateFarm(
  turbines: Turbine[],
  windCondition: WindCondition,
  wakeOptions: WakeOptions = DEFAULT_WAKE_OPTIONS
): FarmResult {
  const results: TurbineResult[] = []
  let totalPower = 0
  let idealTotalPower = 0

  for (let i = 0; i < turbines.length; i++) {
    const target = turbines[i]
    const deficits: Array<{ sourceId: string; speedDeficit: number }> = []

    for (let j = 0; j < turbines.length; j++) {
      if (i === j) continue
      const source = turbines[j]
      const deficit = getSpeedDeficitAtPoint(
        source.position,
        source.spec,
        target.position,
        windCondition.windDirection,
        wakeOptions
      )
      if (deficit > 0) {
        deficits.push({ sourceId: source.id, speedDeficit: deficit })
      }
    }

    const totalDeficit = combineWakeDeficits(deficits.map(d => d.speedDeficit))
    const effectiveSpeed = windCondition.windSpeed * (1 - totalDeficit)
    const power = calculatePower(target.spec, effectiveSpeed)
    const idealPower = calculatePower(target.spec, windCondition.windSpeed)
    const wakeLoss = idealPower > 0 ? 1 - power / idealPower : 0

    results.push({
      turbineId: target.id,
      inflowSpeed: windCondition.windSpeed,
      effectiveSpeed,
      power,
      wakeLoss,
      wakeSources: deficits
    })

    totalPower += power
    idealTotalPower += idealPower
  }

  const wakeLossPercent = idealTotalPower > 0
    ? (idealTotalPower - totalPower) / idealTotalPower * 100
    : 0

  return {
    turbines: results,
    totalPower,
    idealTotalPower,
    wakeLossPercent,
    windCondition
  }
}
