import { describe, it, expect } from 'vitest'
import {
  DEFAULT_TURBINE,
  calculatePower,
  getWakeRadius,
  getAxialInductionFactor,
  getCenterlineSpeedDeficit,
  getSpeedDeficitAtPoint,
  combineWakeDeficits,
  calculateFarm,
  createDefaultWindRose,
  calculateAnnualEnergy,
  validateWindRose,
  type Turbine
} from '../src/core'

describe('功率曲线', () => {
  const spec = DEFAULT_TURBINE

  it('低于切入风速功率为0', () => {
    expect(calculatePower(spec, 2)).toBe(0)
    expect(calculatePower(spec, 0)).toBe(0)
  })

  it('高于切出风速功率为0', () => {
    expect(calculatePower(spec, 30)).toBe(0)
  })

  it('额定风速及以上输出额定功率', () => {
    expect(calculatePower(spec, 13)).toBe(spec.ratedPower)
    expect(calculatePower(spec, 20)).toBe(spec.ratedPower)
  })

  it('切入和额定之间功率随风速三次方增长', () => {
    const p1 = calculatePower(spec, 5)
    const p2 = calculatePower(spec, 8)
    const p3 = calculatePower(spec, 12)
    expect(p1).toBeGreaterThan(0)
    expect(p2).toBeGreaterThan(p1)
    expect(p3).toBeGreaterThan(p2)
    expect(p3).toBeLessThanOrEqual(spec.ratedPower)
  })
})

describe('Jensen 尾流模型', () => {
  const spec = DEFAULT_TURBINE

  it('轴向诱导因子在合理范围', () => {
    const a = getAxialInductionFactor(spec.thrustCoefficient)
    expect(a).toBeGreaterThan(0)
    expect(a).toBeLessThan(0.5)
  })

  it('尾流半径随距离增大', () => {
    const r0 = getWakeRadius(spec, 0)
    const r1 = getWakeRadius(spec, 500)
    const r2 = getWakeRadius(spec, 1000)
    expect(r0).toBeCloseTo(spec.rotorDiameter / 2)
    expect(r1).toBeGreaterThan(r0)
    expect(r2).toBeGreaterThan(r1)
  })

  it('负距离尾流半径等于转子半径', () => {
    const r = getWakeRadius(spec, -100)
    expect(r).toBeCloseTo(spec.rotorDiameter / 2)
  })

  it('中心线上风速亏损随距离减小', () => {
    const d1 = getCenterlineSpeedDeficit(spec, 200)
    const d2 = getCenterlineSpeedDeficit(spec, 500)
    const d3 = getCenterlineSpeedDeficit(spec, 1000)
    expect(d1).toBeGreaterThan(0)
    expect(d2).toBeLessThan(d1)
    expect(d3).toBeLessThan(d2)
  })

  it('上游点无尾流影响', () => {
    const source = { x: 0, y: 0 }
    const target = { x: 0, y: -500 }
    const deficit = getSpeedDeficitAtPoint(source, spec, target, 0)
    expect(deficit).toBe(0)
  })

  it('侧向远离点无尾流影响', () => {
    const source = { x: 0, y: 0 }
    const target = { x: 2000, y: 500 }
    const deficit = getSpeedDeficitAtPoint(source, spec, target, 0)
    expect(deficit).toBe(0)
  })

  it('中心线上点最大亏损', () => {
    const source = { x: 0, y: 0 }
    const targetCenter = { x: 0, y: 500 }
    const targetOff = { x: 50, y: 500 }
    const dCenter = getSpeedDeficitAtPoint(source, spec, targetCenter, 0)
    const dOff = getSpeedDeficitAtPoint(source, spec, targetOff, 0)
    expect(dCenter).toBeGreaterThan(0)
    expect(dOff).toBeLessThanOrEqual(dCenter)
  })
})

describe('多尾流叠加', () => {
  it('空数组返回0', () => {
    expect(combineWakeDeficits([])).toBe(0)
  })

  it('单个亏损返回原值', () => {
    expect(combineWakeDeficits([0.3])).toBeCloseTo(0.3)
  })

  it('多个亏损按平方根和叠加', () => {
    const d = combineWakeDeficits([0.3, 0.4])
    expect(d).toBeCloseTo(0.5)
    expect(d).toBeGreaterThan(0.4)
    expect(d).toBeLessThan(0.7)
  })
})

describe('风电场计算', () => {
  const spec = DEFAULT_TURBINE

  it('空风机列表返回零功率', () => {
    const result = calculateFarm([], { windSpeed: 10, windDirection: 0 })
    expect(result.totalPower).toBe(0)
    expect(result.idealTotalPower).toBe(0)
    expect(result.wakeLossPercent).toBe(0)
    expect(result.turbines).toHaveLength(0)
  })

  it('单台风机无尾流损失', () => {
    const turbine: Turbine = {
      id: 'T1',
      position: { x: 0, y: 0 },
      spec
    }
    const result = calculateFarm([turbine], { windSpeed: 10, windDirection: 0 })
    expect(result.turbines).toHaveLength(1)
    expect(result.turbines[0].effectiveSpeed).toBeCloseTo(10)
    expect(result.turbines[0].wakeLoss).toBeCloseTo(0)
    expect(result.totalPower).toBe(result.idealTotalPower)
    expect(result.wakeLossPercent).toBeCloseTo(0)
  })

  it('两台风机下游被尾流影响', () => {
    const t1: Turbine = { id: 'T1', position: { x: 0, y: 0 }, spec }
    const t2: Turbine = { id: 'T2', position: { x: 0, y: 800 }, spec }
    const result = calculateFarm([t1, t2], { windSpeed: 10, windDirection: 0 })
    expect(result.turbines[0].wakeLoss).toBeCloseTo(0)
    expect(result.turbines[1].wakeLoss).toBeGreaterThan(0)
    expect(result.turbines[1].effectiveSpeed).toBeLessThan(10)
    expect(result.totalPower).toBeLessThan(result.idealTotalPower)
    expect(result.wakeLossPercent).toBeGreaterThan(0)
  })

  it('侧风向上游风机不影响下游', () => {
    const t1: Turbine = { id: 'T1', position: { x: 0, y: 0 }, spec }
    const t2: Turbine = { id: 'T2', position: { x: 2000, y: 500 }, spec }
    const result = calculateFarm([t1, t2], { windSpeed: 10, windDirection: 0 })
    expect(result.turbines[1].wakeLoss).toBeCloseTo(0)
    expect(result.wakeLossPercent).toBeCloseTo(0)
  })

  it('结果一致性：同样输入多次计算结果相同', () => {
    const turbines: Turbine[] = [
      { id: 'T1', position: { x: 0, y: 0 }, spec },
      { id: 'T2', position: { x: 0, y: 800 }, spec },
      { id: 'T3', position: { x: 600, y: 400 }, spec }
    ]
    const r1 = calculateFarm(turbines, { windSpeed: 10, windDirection: 30 })
    const r2 = calculateFarm(turbines, { windSpeed: 10, windDirection: 30 })
    expect(r1.totalPower).toBe(r2.totalPower)
    expect(r1.wakeLossPercent).toBe(r2.wakeLossPercent)
    expect(r1.turbines[1].effectiveSpeed).toBe(r2.turbines[1].effectiveSpeed)
  })
})

describe('风玫瑰与年发电量', () => {
  const spec = DEFAULT_TURBINE
  const turbines: Turbine[] = [
    { id: 'T1', position: { x: 0, y: 0 }, spec },
    { id: 'T2', position: { x: 0, y: 1000 }, spec }
  ]

  it('默认风玫瑰有效', () => {
    const rose = createDefaultWindRose()
    expect(validateWindRose(rose)).toBe(true)
    expect(rose.length).toBeGreaterThan(0)
  })

  it('年能量结果合理', () => {
    const rose = createDefaultWindRose()
    const result = calculateAnnualEnergy(turbines, rose)
    expect(result.totalEnergy).toBeGreaterThan(0)
    expect(result.idealTotalEnergy).toBeGreaterThan(result.totalEnergy)
    expect(result.wakeLossPercent).toBeGreaterThan(0)
    expect(result.sectorResults.length).toBe(rose.length)
    expect(Object.keys(result.turbineAnnualEnergy).length).toBe(turbines.length)
  })

  it('单主导风向下游风机年能量更低', () => {
    const singleDirectionRose = [
      { direction: 0, frequency: 1.0, windSpeed: 10 }
    ]
    const result = calculateAnnualEnergy(turbines, singleDirectionRose)
    const e1 = result.turbineAnnualEnergy['T1']
    const e2 = result.turbineAnnualEnergy['T2']
    expect(e1).toBeGreaterThan(e2)
    expect(e2).toBeGreaterThan(0)
  })
})
