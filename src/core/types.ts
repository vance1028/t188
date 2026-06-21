export interface Point2D {
  x: number
  y: number
}

export interface TurbineSpec {
  name: string
  rotorDiameter: number
  hubHeight: number
  ratedPower: number
  cutInSpeed: number
  ratedSpeed: number
  cutOutSpeed: number
  thrustCoefficient: number
}

export interface Turbine {
  id: string
  position: Point2D
  spec: TurbineSpec
}

export interface WindCondition {
  windSpeed: number
  windDirection: number
}

export interface TurbineResult {
  turbineId: string
  inflowSpeed: number
  effectiveSpeed: number
  power: number
  wakeLoss: number
  wakeSources: Array<{
    sourceId: string
    speedDeficit: number
  }>
}

export interface FarmResult {
  turbines: TurbineResult[]
  totalPower: number
  idealTotalPower: number
  wakeLossPercent: number
  windCondition: WindCondition
}

export interface WindRoseSector {
  direction: number
  frequency: number
  windSpeed: number
}

export interface AnnualResult {
  totalEnergy: number
  idealTotalEnergy: number
  wakeLossPercent: number
  sectorResults: Array<{
    direction: number
    frequency: number
    totalPower: number
    idealTotalPower: number
    wakeLossPercent: number
  }>
  turbineAnnualEnergy: Record<string, number>
}
