import * as THREE from 'three'
import type { TurbineSpec } from '../core/types'
import { getWakeRadius, DEFAULT_WAKE_OPTIONS, type WakeOptions } from '../core/wake'

export function createWakeCone(
  spec: TurbineSpec,
  windDirection: number,
  length: number = 4000,
  wakeOptions: WakeOptions = DEFAULT_WAKE_OPTIONS
): THREE.Group {
  const group = new THREE.Group()
  group.userData.type = 'wake'

  const startRadius = spec.rotorDiameter / 2
  const endRadius = getWakeRadius(spec, length, wakeOptions)

  const coneGeo = new THREE.CylinderGeometry(endRadius, startRadius, length, 24, 1, true)
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xff8800,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide
  })
  const cone = new THREE.Mesh(coneGeo, coneMat)
  cone.position.y = spec.hubHeight
  cone.position.z = length / 2
  cone.rotation.x = Math.PI / 2
  group.add(cone)

  const endGeo = new THREE.RingGeometry(endRadius * 0.95, endRadius, 32)
  const endMat = new THREE.MeshBasicMaterial({
    color: 0xff6600,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide
  })
  const endRing = new THREE.Mesh(endGeo, endMat)
  endRing.position.y = spec.hubHeight
  endRing.position.z = length
  endRing.rotation.x = -Math.PI / 2
  group.add(endRing)

  const dirRad = (windDirection * Math.PI) / 180
  group.rotation.y = -dirRad

  return group
}

export function updateWakeCone(
  group: THREE.Group,
  spec: TurbineSpec,
  windDirection: number,
  length: number = 4000,
  wakeOptions: WakeOptions = DEFAULT_WAKE_OPTIONS
) {
  const startRadius = spec.rotorDiameter / 2
  const endRadius = getWakeRadius(spec, length, wakeOptions)
  const dirRad = (windDirection * Math.PI) / 180

  group.traverse((child: THREE.Object3D) => {
    if (child instanceof THREE.Mesh) {
      if (child.geometry instanceof THREE.CylinderGeometry) {
        child.geometry.dispose()
        child.geometry = new THREE.CylinderGeometry(endRadius, startRadius, length, 24, 1, true)
        child.position.z = length / 2
      } else if (child.geometry instanceof THREE.RingGeometry) {
        child.geometry.dispose()
        child.geometry = new THREE.RingGeometry(endRadius * 0.95, endRadius, 32)
        child.position.z = length
      }
    }
  })

  group.rotation.y = -dirRad
}
