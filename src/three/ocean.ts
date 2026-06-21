import * as THREE from 'three'

export function createOcean(size: number = 10000): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(size, size, 80, 80)
  const mat = new THREE.MeshStandardMaterial({
    color: 0x1a6eb0,
    transparent: true,
    opacity: 0.85,
    roughness: 0.3,
    metalness: 0.1
  })
  const ocean = new THREE.Mesh(geo, mat)
  ocean.rotation.x = -Math.PI / 2
  ocean.receiveShadow = true
  ocean.userData.type = 'ocean'
  return ocean
}

export function createGrid(size: number = 10000, divisions: number = 50): THREE.GridHelper {
  const grid = new THREE.GridHelper(size, divisions, 0x3a8ec0, 0x2a7eb0)
  grid.position.y = 0.01
  grid.material.transparent = true
  grid.material.opacity = 0.3
  return grid
}
