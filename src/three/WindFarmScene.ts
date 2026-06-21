import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Turbine, TurbineSpec, FarmResult } from '../core/types'
import { createTurbineMesh, setTurbinePowerColor } from './turbineMesh'
import { createWakeCone, updateWakeCone } from './wakeMesh'
import { createOcean, createGrid } from './ocean'

export interface SceneOptions {
  container: HTMLElement
  onTurbineClick?: (turbineId: string | null) => void
  onTurbineMove?: (turbineId: string, x: number, y: number) => void
  onAddTurbine?: (x: number, y: number) => void
}

export class WindFarmScene {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: OrbitControls
  private container: HTMLElement

  private turbineMeshes: Map<string, { group: THREE.Group; spec: TurbineSpec }> = new Map()
  private wakeMeshes: Map<string, THREE.Group> = new Map()
  private ocean: THREE.Mesh
  private grid: THREE.GridHelper

  private raycaster = new THREE.Raycaster()
  private mouse = new THREE.Vector2()
  private selectedTurbineId: string | null = null
  private draggingTurbineId: string | null = null
  private isDragging = false
  private dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

  private onTurbineClick?: (turbineId: string | null) => void
  private onTurbineMove?: (turbineId: string, x: number, y: number) => void
  private onAddTurbine?: (x: number, y: number) => void

  private windDirection = 180
  private animationId: number = 0
  private rotorAngle = 0

  constructor(options: SceneOptions) {
    this.container = options.container
    this.onTurbineClick = options.onTurbineClick
    this.onTurbineMove = options.onTurbineMove
    this.onAddTurbine = options.onAddTurbine

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x87ceeb)
    this.scene.fog = new THREE.Fog(0x87ceeb, 5000, 15000)

    this.camera = new THREE.PerspectiveCamera(
      55,
      this.container.clientWidth / this.container.clientHeight,
      1,
      50000
    )
    this.camera.position.set(1500, 1200, 2000)

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.container.appendChild(this.renderer.domElement)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.maxPolarAngle = Math.PI / 2.1
    this.controls.minDistance = 100
    this.controls.maxDistance = 10000

    const ambient = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(ambient)

    const sun = new THREE.DirectionalLight(0xffffff, 0.8)
    sun.position.set(3000, 5000, 2000)
    sun.castShadow = true
    sun.shadow.mapSize.width = 2048
    sun.shadow.mapSize.height = 2048
    sun.shadow.camera.near = 500
    sun.shadow.camera.far = 15000
    sun.shadow.camera.left = -5000
    sun.shadow.camera.right = 5000
    sun.shadow.camera.top = 5000
    sun.shadow.camera.bottom = -5000
    this.scene.add(sun)

    this.ocean = createOcean(20000)
    this.scene.add(this.ocean)

    this.grid = createGrid(10000, 50)
    this.scene.add(this.grid)

    this.setupEvents()
    this.animate()
  }

  private setupEvents() {
    const canvas = this.renderer.domElement
    canvas.addEventListener('mousemove', this.onMouseMove)
    canvas.addEventListener('mousedown', this.onMouseDown)
    canvas.addEventListener('mouseup', this.onMouseUp)
    canvas.addEventListener('dblclick', this.onDoubleClick)
    window.addEventListener('resize', this.onResize)
  }

  private onResize = () => {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  private onMouseMove = (e: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

    if (this.draggingTurbineId) {
      this.raycaster.setFromCamera(this.mouse, this.camera)
      const point = new THREE.Vector3()
      this.raycaster.ray.intersectPlane(this.dragPlane, point)
      if (point) {
        const entry = this.turbineMeshes.get(this.draggingTurbineId)
        if (entry) {
          if (!this.isDragging) {
            const dx = Math.abs(point.x - entry.group.position.x)
            const dz = Math.abs(point.z - entry.group.position.z)
            if (dx + dz > 20) {
              this.isDragging = true
            }
          }
          if (this.isDragging) {
            entry.group.position.x = point.x
            entry.group.position.z = point.z
            const wake = this.wakeMeshes.get(this.draggingTurbineId)
            if (wake) {
              wake.position.x = point.x
              wake.position.z = point.z
            }
          }
        }
      }
    }
  }

  private onMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return
    const hit = this.hitTestTurbine()
    if (hit) {
      this.draggingTurbineId = hit
      this.isDragging = false
      this.controls.enabled = false
    }
  }

  private onMouseUp = (e: MouseEvent) => {
    if (this.draggingTurbineId) {
      if (this.isDragging && this.onTurbineMove) {
        const entry = this.turbineMeshes.get(this.draggingTurbineId)
        if (entry) {
          this.onTurbineMove(this.draggingTurbineId, entry.group.position.x, entry.group.position.z)
        }
      } else if (!this.isDragging) {
        this.selectedTurbineId = this.draggingTurbineId
        this.onTurbineClick?.(this.draggingTurbineId)
      }
      this.draggingTurbineId = null
      this.isDragging = false
      this.controls.enabled = true
    }
  }

  private onDoubleClick = (e: MouseEvent) => {
    this.raycaster.setFromCamera(this.mouse, this.camera)
    const point = new THREE.Vector3()
    this.raycaster.ray.intersectPlane(this.dragPlane, point)
    if (point && this.onAddTurbine) {
      this.onAddTurbine(point.x, point.z)
    }
  }

  private hitTestTurbine(): string | null {
    this.raycaster.setFromCamera(this.mouse, this.camera)
    const meshes: THREE.Object3D[] = []
    this.turbineMeshes.forEach((entry) => meshes.push(entry.group))
    const hits = this.raycaster.intersectObjects(meshes, true)
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object
      while (obj && !obj.userData.type) {
        obj = obj.parent
      }
      if (obj?.userData.type === 'turbine') {
        const id = obj.userData.turbineId
        return id || null
      }
    }
    return null
  }

  private animate = () => {
    this.animationId = requestAnimationFrame(this.animate)
    this.controls.update()
    this.rotorAngle += 0.02
    this.turbineMeshes.forEach((entry) => {
      const rotor = entry.group.userData.rotor
      if (rotor) {
        rotor.rotation.z = this.rotorAngle
      }
    })
    this.renderer.render(this.scene, this.camera)
  }

  addTurbine(turbine: Turbine) {
    if (this.turbineMeshes.has(turbine.id)) return

    const group = createTurbineMesh(turbine.spec)
    group.userData.turbineId = turbine.id
    group.position.set(turbine.position.x, 0, turbine.position.y)
    this.scene.add(group)
    this.turbineMeshes.set(turbine.id, { group, spec: turbine.spec })

    const wake = createWakeCone(turbine.spec, this.windDirection)
    wake.userData.turbineId = turbine.id
    wake.position.set(turbine.position.x, 0, turbine.position.y)
    this.scene.add(wake)
    this.wakeMeshes.set(turbine.id, wake)
  }

  removeTurbine(turbineId: string) {
    const entry = this.turbineMeshes.get(turbineId)
    if (entry) {
      this.scene.remove(entry.group)
      entry.group.traverse((c) => {
        if (c instanceof THREE.Mesh) {
          c.geometry.dispose()
          if (c.material instanceof THREE.Material) c.material.dispose()
        }
      })
      this.turbineMeshes.delete(turbineId)
    }
    const wake = this.wakeMeshes.get(turbineId)
    if (wake) {
      this.scene.remove(wake)
      wake.traverse((c) => {
        if (c instanceof THREE.Mesh) {
          c.geometry.dispose()
          if (c.material instanceof THREE.Material) c.material.dispose()
        }
      })
      this.wakeMeshes.delete(turbineId)
    }
  }

  updateTurbinePosition(turbineId: string, x: number, y: number) {
    const entry = this.turbineMeshes.get(turbineId)
    if (entry) {
      entry.group.position.x = x
      entry.group.position.z = y
    }
    const wake = this.wakeMeshes.get(turbineId)
    if (wake) {
      wake.position.x = x
      wake.position.z = y
    }
  }

  setWindDirection(direction: number) {
    this.windDirection = direction
    this.wakeMeshes.forEach((wake, id) => {
      const entry = this.turbineMeshes.get(id)
      if (entry) {
        updateWakeCone(wake, entry.spec, direction)
      }
    })
  }

  updateFarmResult(result: FarmResult) {
    result.turbines.forEach((tr) => {
      const entry = this.turbineMeshes.get(tr.turbineId)
      if (entry) {
        const ratio = Math.min(1, tr.power / entry.spec.ratedPower)
        setTurbinePowerColor(entry.group, ratio)
      }
    })
  }

  clearTurbines() {
    const ids = Array.from(this.turbineMeshes.keys())
    ids.forEach((id) => this.removeTurbine(id))
  }

  focusCamera() {
    const positions: THREE.Vector3[] = []
    this.turbineMeshes.forEach((entry) => {
      positions.push(entry.group.position.clone())
    })
    if (positions.length === 0) {
      this.camera.position.set(1500, 1200, 2000)
      this.controls.target.set(0, 0, 0)
      return
    }
    const center = new THREE.Vector3()
    positions.forEach((p) => center.add(p))
    center.divideScalar(positions.length)
    let maxDist = 1000
    positions.forEach((p) => {
      const d = p.distanceTo(center)
      if (d > maxDist) maxDist = d
    })
    const distance = maxDist * 2.5
    this.camera.position.set(
      center.x + distance * 0.7,
      distance * 0.6,
      center.z + distance * 0.7
    )
    this.controls.target.copy(center)
  }

  dispose() {
    cancelAnimationFrame(this.animationId)
    this.renderer.dispose()
    this.controls.dispose()
    const canvas = this.renderer.domElement
    canvas.removeEventListener('mousemove', this.onMouseMove)
    canvas.removeEventListener('mousedown', this.onMouseDown)
    canvas.removeEventListener('mouseup', this.onMouseUp)
    canvas.removeEventListener('dblclick', this.onDoubleClick)
    window.removeEventListener('resize', this.onResize)
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas)
    }
  }
}
