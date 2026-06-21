import type { Point2D, TurbineSpec } from './types'

export interface WakeOptions {
  wakeDecayCoefficient: number
}

export const DEFAULT_WAKE_OPTIONS: WakeOptions = {
  wakeDecayCoefficient: 0.05
}

export function getWakeRadius(
  spec: TurbineSpec,
  distanceDownwind: number,
  options: WakeOptions = DEFAULT_WAKE_OPTIONS
): number {
  const rotorRadius = spec.rotorDiameter / 2
  return rotorRadius + options.wakeDecayCoefficient * Math.max(0, distanceDownwind)
}

export function getAxialInductionFactor(thrustCoefficient: number): number {
  const Ct = Math.max(0, Math.min(1, thrustCoefficient))
  return (1 - Math.sqrt(1 - Ct)) / 2
}

export function getCenterlineSpeedDeficit(
  spec: TurbineSpec,
  distanceDownwind: number,
  options: WakeOptions = DEFAULT_WAKE_OPTIONS
): number {
  if (distanceDownwind <= 0) return 0
  const a = getAxialInductionFactor(spec.thrustCoefficient)
  const rotorRadius = spec.rotorDiameter / 2
  const denominator = 1 + (options.wakeDecayCoefficient * distanceDownwind) / rotorRadius
  return (2 * a) / (denominator * denominator)
}

export function getSpeedDeficitAtPoint(
  sourcePos: Point2D,
  sourceSpec: TurbineSpec,
  targetPos: Point2D,
  windDirection: number,
  options: WakeOptions = DEFAULT_WAKE_OPTIONS
): number {
  const dirRad = (windDirection * Math.PI) / 180
  const downwindX = Math.sin(dirRad)
  const downwindY = Math.cos(dirRad)

  const dx = targetPos.x - sourcePos.x
  const dy = targetPos.y - sourcePos.y

  const distanceDownwind = dx * downwindX + dy * downwindY
  if (distanceDownwind <= 0) return 0

  const crosswindDist = Math.abs(dx * -downwindY + dy * downwindX)
  const wakeRadius = getWakeRadius(sourceSpec, distanceDownwind, options)
  const targetRadius = sourceSpec.rotorDiameter / 2

  if (crosswindDist >= wakeRadius + targetRadius) return 0

  const overlapRatio = Math.max(
    0,
    Math.min(1, (wakeRadius + targetRadius - crosswindDist) / (2 * targetRadius))
  )

  const centerDeficit = getCenterlineSpeedDeficit(sourceSpec, distanceDownwind, options)
  return centerDeficit * overlapRatio
}

export function combineWakeDeficits(deficits: number[]): number {
  if (deficits.length === 0) return 0
  let sumSq = 0
  for (const d of deficits) {
    sumSq += d * d
  }
  return Math.sqrt(sumSq)
}
