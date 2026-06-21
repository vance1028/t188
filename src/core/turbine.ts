import type { TurbineSpec } from './types'

export const DEFAULT_TURBINE: TurbineSpec = {
  name: 'SEW-6.0MW-164',
  rotorDiameter: 164,
  hubHeight: 100,
  ratedPower: 6_000_000,
  cutInSpeed: 3,
  ratedSpeed: 13,
  cutOutSpeed: 25,
  thrustCoefficient: 0.8
}

export function calculatePower(spec: TurbineSpec, windSpeed: number): number {
  if (windSpeed < spec.cutInSpeed || windSpeed >= spec.cutOutSpeed) {
    return 0
  }
  if (windSpeed >= spec.ratedSpeed) {
    return spec.ratedPower
  }
  const v = windSpeed
  const vC = spec.cutInSpeed
  const vR = spec.ratedSpeed
  const Pr = spec.ratedPower
  const ratio = (v - vC) / (vR - vC)
  return Pr * ratio * ratio * ratio
}

export function createTurbineSpec(overrides: Partial<TurbineSpec> = {}): TurbineSpec {
  return { ...DEFAULT_TURBINE, ...overrides }
}
