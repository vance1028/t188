import * as THREE from 'three'
import type { TurbineSpec } from '../core/types'

export function createTurbineMesh(spec: TurbineSpec): THREE.Group {
  const group = new THREE.Group()
  group.userData.type = 'turbine'

  const towerHeight = spec.hubHeight
  const towerRadius = spec.rotorDiameter * 0.04
  const towerGeo = new THREE.CylinderGeometry(towerRadius * 0.7, towerRadius, towerHeight, 16)
  const towerMat = new THREE.MeshStandardMaterial({
    color: 0xcccccc,
    metalness: 0.6,
    roughness: 0.4
  })
  const tower = new THREE.Mesh(towerGeo, towerMat)
  tower.position.y = towerHeight / 2
  tower.castShadow = true
  group.add(tower)

  const nacelleGeo = new THREE.BoxGeometry(spec.rotorDiameter * 0.08, spec.rotorDiameter * 0.05, spec.rotorDiameter * 0.12)
  const nacelleMat = new THREE.MeshStandardMaterial({
    color: 0xdddddd,
    metalness: 0.5,
    roughness: 0.5
  })
  const nacelle = new THREE.Mesh(nacelleGeo, nacelleMat)
  nacelle.position.y = towerHeight
  nacelle.position.z = spec.rotorDiameter * 0.02
  nacelle.castShadow = true
  group.add(nacelle)

  const rotor = new THREE.Group()
  rotor.position.y = towerHeight
  rotor.name = 'rotor'

  const bladeLength = spec.rotorDiameter / 2
  const bladeGeo = new THREE.BoxGeometry(spec.rotorDiameter * 0.015, bladeLength, spec.rotorDiameter * 0.02)
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.3,
    roughness: 0.6
  })

  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(bladeGeo, bladeMat)
    blade.position.y = bladeLength / 2
    blade.castShadow = true
    const bladeHolder = new THREE.Group()
    bladeHolder.rotation.z = (i * 2 * Math.PI) / 3
    bladeHolder.add(blade)
    rotor.add(bladeHolder)
  }

  group.add(rotor)
  group.userData.rotor = rotor

  return group
}

export function setTurbinePowerColor(mesh: THREE.Group, powerRatio: number) {
  const hue = (1 - powerRatio) * 0.66
  const color = new THREE.Color().setHSL(hue, 1, 0.5)
  mesh.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
      if (child.parent?.parent?.name !== 'rotor' && child.geometry instanceof THREE.CylinderGeometry) {
        child.material.color.copy(color)
      }
    }
  })
  const rotor = mesh.userData.rotor
  if (rotor) {
    rotor.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.color.copy(color)
      }
    })
  }
}

export function rotateRotor(mesh: THREE.Group, angle: number) {
  const rotor = mesh.userData.rotor
  if (rotor) {
    rotor.rotation.y = angle
  }
}
