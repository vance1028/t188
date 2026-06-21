import type { Turbine, WindRoseSector, AnnualResult } from './types'
import { calculateFarm } from './farm'
import { DEFAULT_WAKE_OPTIONS, type WakeOptions } from './wake'

export function validateWindRose(sectors: WindRoseSector[]): boolean {
  if (sectors.length === 0) return false
  const sum = sectors.reduce((s, sec) => s + sec.frequency, 0)
  return Math.abs(sum - 1) < 0.01
}

export function normalizeWindRose(sectors: WindRoseSector[]): WindRoseSector[] {
  const sum = sectors.reduce((s, sec) => s + sec.frequency, 0)
  if (sum === 0) return sectors
  return sectors.map(s => ({ ...s, frequency: s.frequency / sum }))
}

export function calculateAnnualEnergy(
  turbines: Turbine[],
  windRose: WindRoseSector[],
  wakeOptions: WakeOptions = DEFAULT_WAKE_OPTIONS
): AnnualResult {
  const normalized = normalizeWindRose(windRose)
  const HOURS_PER_YEAR = 8760

  let totalEnergy = 0
  let idealTotalEnergy = 0
  const sectorResults: AnnualResult['sectorResults'] = []
  const turbineAnnualEnergy: Record<string, number> = {}

  for (const sector of normalized) {
    const result = calculateFarm(
      turbines,
      { windSpeed: sector.windSpeed, windDirection: sector.direction },
      wakeOptions
    )

    const hours = sector.frequency * HOURS_PER_YEAR
    const sectorEnergy = result.totalPower * hours
    const sectorIdealEnergy = result.idealTotalPower * hours

    totalEnergy += sectorEnergy
    idealTotalEnergy += sectorIdealEnergy

    for (const tr of result.turbines) {
      turbineAnnualEnergy[tr.turbineId] = (turbineAnnualEnergy[tr.turbineId] || 0) + tr.power * hours
    }

    sectorResults.push({
      direction: sector.direction,
      frequency: sector.frequency,
      totalPower: result.totalPower,
      idealTotalPower: result.idealTotalPower,
      wakeLossPercent: result.wakeLossPercent
    })
  }

  const wakeLossPercent = idealTotalEnergy > 0
    ? (idealTotalEnergy - totalEnergy) / idealTotalEnergy * 100
    : 0

  return {
    totalEnergy,
    idealTotalEnergy,
    wakeLossPercent,
    sectorResults,
    turbineAnnualEnergy
  }
}

export function createDefaultWindRose(): WindRoseSector[] {
  return [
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
}
