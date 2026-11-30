import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { importModel, type ImportedModel } from '../lib/model'
import './model-explorer.css'

export interface ModelExplorerHandle {
  reset: () => void
  setAzimuth: (degrees: number) => void
  setAutoRotate: (on: boolean) => void
  zoomBy: (factor: number) => void
}
export interface ModelExplorerProps { image: string; version: string; modelUrl?: string; color?: string; colorName?: string; apiRef?: { current: ModelExplorerHandle | null }; onAzimuth?: (degrees: number) => void }
export default function ModelExplorer({ image, version, modelUrl, color = '#E8E5DF', colorName = '石灰白', apiRef, onAzimuth }: ModelExplorerProps) {
  const host = useRef<HTMLDivElement>(null)
  const [model, setModel] = useState<ImportedModel | null>(null)
  const [status, setStatus] = useState('正在准备模型')
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const materials = useRef<THREE.MeshStandardMaterial[]>([])
  const invalidateRef = useRef<(() => void) | null>(null)
  const onAzimuthRef = useRef(onAzimuth)
  onAzimuthRef.current = onAzimuth
  const colorRef = useRef(color)
  colorRef.current = color
  useEffect(() => {
    if (!modelUrl) return
    const controller = new AbortController()
    let disposed = false, loaded: ImportedModel | null = null
    setModel(null); setFailed(false); setStatus('正在加载模型')
    // A stalled edge or a blocked CDN must never leave the section spinning forever.
    const watchdog = window.setTimeout(() => {
      if (disposed || loaded) return
      controller.abort()
      setFailed(true)
      setStatus('模型加载超时，已显示产品图片。')
    }, 15000)
    void (async () => {
      try {
        const response = await fetch(modelUrl, { signal: controller.signal })
        if (!response.ok) throw new Error('模型加载失败')
        const bytes = await response.arrayBuffer()
        if (disposed) return
        loaded = await importModel([new File([bytes], 'product.glb')])
        if (disposed) { loaded.dispose(); return }
        // A matte print finish; the colour follows the palette selection live.
        const created: THREE.MeshStandardMaterial[] = []
        loaded.root.traverse(object => {
          if (!(object instanceof THREE.Mesh)) return
          const previous = Array.isArray(object.material) ? object.material : [object.material]
          previous.forEach(material => material.dispose())
          const material = new THREE.MeshStandardMaterial({ color: colorRef.current, roughness: 0.8, metalness: 0.08, side: THREE.DoubleSide })
          object.material = material
          object.castShadow = true
          object.receiveShadow = true
          created.push(material)
        })
        materials.current = created
        window.clearTimeout(watchdog)
        setModel(loaded); setStatus('拖动旋转 · 滚轮缩放 · 右键平移')
      } catch {
        if (!disposed) { setFailed(true); setStatus('三维视图暂不可用，已显示产品图片。') }
      }
    })()
    return () => { disposed = true; window.clearTimeout(watchdog); controller.abort(); loaded?.dispose() }
  }, [modelUrl, attempt])
  useEffect(() => {
    if (!model || !host.current) return
    const container = host.current
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' }) }
    catch { setFailed(true); setStatus('此设备暂不支持三维视图，已显示产品图片。'); return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.setClearColor('#ffffff', 1)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.95
    // Same light rig as the marketing renders, so the live model matches the stills.
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    const canvas = renderer.domElement
    canvas.className = 'mx-canvas'; canvas.tabIndex = 0
    canvas.setAttribute('aria-label', `${version}真实三维模型，拖动旋转，滚轮缩放，右键平移；方向键旋转，Home 复位`)
    container.appendChild(canvas)
    const scene = new THREE.Scene(); scene.add(model.root)
    const size = model.bounds.getSize(new THREE.Vector3()).length()
    const groundY = model.bounds.min.y
    // A soft contact shadow anchors the stone to the stage instead of letting it float.
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(size * 8, size * 8),
      new THREE.ShadowMaterial({ color: '#2a2b28', opacity: 0.16 })
    )
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = groundY - size * 0.0008
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)
    scene.add(new THREE.HemisphereLight('#ffffff', '#8f9298', 0.85))
    const key = new THREE.DirectionalLight('#ffffff', 2.9)
    key.position.set(-3, 5, 6); key.castShadow = true
    key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.bias = -0.0001; key.shadow.normalBias = 0.0015
    const shadowSpan = size * 1.4
    key.shadow.camera.left = -shadowSpan; key.shadow.camera.right = shadowSpan
    key.shadow.camera.top = shadowSpan; key.shadow.camera.bottom = -shadowSpan
    key.shadow.camera.near = 0.1; key.shadow.camera.far = 30
    scene.add(key)
    const fill = new THREE.DirectionalLight('#f7f9ff', 0.45); fill.position.set(4, 2, 3); scene.add(fill)
    const rim = new THREE.DirectionalLight('#ffffff', 0.55); rim.position.set(2, 4, -4); scene.add(rim)
    const camera = new THREE.PerspectiveCamera(32, 1, 0.00001, 100)
    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = false
    // The stage is narrower than the shell, so the page keeps its own scroll gutters
    // on both sides; the wheel over the model still zooms it.
    canvas.style.touchAction = 'pan-y'
    // Fit the bounding sphere to the vertical field of view, then keep a small margin so
    // the silhouette never touches the canvas edge on tall screens or narrow stages.
    const distance = size / 2 / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.86
    let frame = 0, stopped = false, spinFrame = 0, autoRotate = false
    const invalidate = () => {
      if (frame || stopped || document.hidden) return
      frame = requestAnimationFrame(() => { frame = 0; if (!stopped) renderer.render(scene, camera) })
    }
    invalidateRef.current = invalidate
    const azimuth = () => {
      const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      return (THREE.MathUtils.radToDeg(spherical.theta) + 360) % 360
    }
    const setAzimuth = (degrees: number) => {
      const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      spherical.theta = THREE.MathUtils.degToRad(degrees)
      spherical.makeSafe()
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical))
      controls.update(); invalidate()
    }
    const zoomBy = (factor: number) => {
      camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target)
      controls.update(); invalidate()
    }
    // A slow turntable: the dock can start and stop it without rebuilding the scene.
    const spin = () => {
      if (!autoRotate || stopped) { spinFrame = 0; return }
      setAzimuth(azimuth() - 0.4)
      renderer.render(scene, camera)
      spinFrame = requestAnimationFrame(spin)
    }
    const setAutoRotate = (on: boolean) => {
      autoRotate = on
      if (on && !spinFrame && !stopped) spinFrame = requestAnimationFrame(spin)
      if (!on && spinFrame) { cancelAnimationFrame(spinFrame); spinFrame = 0 }
    }
    const reset = () => {
      camera.position.set(distance * 0.34, distance * 0.18, distance * 0.96)
      camera.near = size / 1000; camera.far = size * 1000
      controls.target.set(0, 0, 0); controls.minDistance = size * 0.2; controls.maxDistance = size * 12
      camera.updateProjectionMatrix(); controls.update(); invalidate()
    }
    if (apiRef) apiRef.current = { reset, setAzimuth, setAutoRotate, zoomBy }
    const resize = () => {
      const { width, height } = container.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false); camera.aspect = width / height
      camera.updateProjectionMatrix(); invalidate()
    }
    const observer = new ResizeObserver(resize); observer.observe(container)
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Home') { event.preventDefault(); reset() }
      if (['+', '=', '-'].includes(event.key)) {
        event.preventDefault(); camera.position.sub(controls.target).multiplyScalar(event.key === '-' ? 1.15 : 0.87).add(controls.target); controls.update()
      }
      if (event.key.startsWith('Arrow')) {
        event.preventDefault()
        const polar = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
        polar.theta += event.key === 'ArrowLeft' ? -0.12 : event.key === 'ArrowRight' ? 0.12 : 0
        polar.phi += event.key === 'ArrowUp' ? -0.12 : event.key === 'ArrowDown' ? 0.12 : 0
        polar.makeSafe(); camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(polar)); controls.update()
      }
      invalidate()
    }
    const lost = (event: Event) => { event.preventDefault(); setFailed(true); setStatus('三维视图已中断，已显示产品图片。') }
    canvas.addEventListener('keydown', keyboard); canvas.addEventListener('webglcontextlost', lost)
    document.addEventListener('visibilitychange', invalidate)
    let announced = -1
    const onViewChange = () => {
      invalidate()
      if (!onAzimuthRef.current) return
      const next = Math.round(azimuth())
      if (next !== announced) { announced = next; onAzimuthRef.current(next) }
    }
    controls.addEventListener('change', onViewChange)
    resize(); reset()
    return () => {
      stopped = true; autoRotate = false
      cancelAnimationFrame(frame); cancelAnimationFrame(spinFrame)
      if (apiRef?.current) apiRef.current = null
      observer.disconnect(); controls.dispose()
      canvas.removeEventListener('keydown', keyboard); canvas.removeEventListener('webglcontextlost', lost)
      controls.removeEventListener('change', onViewChange)
      document.removeEventListener('visibilitychange', invalidate)
      scene.remove(model.root); scene.remove(shadowPlane); shadowPlane.geometry.dispose(); (shadowPlane.material as THREE.Material).dispose()
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove()
      if (invalidateRef.current === invalidate) invalidateRef.current = null
    }
  }, [model, version])
  // Palette changes repaint the existing materials instead of rebuilding the scene.
  useEffect(() => {
    materials.current.forEach(material => material.color.set(color))
    host.current?.querySelector('canvas')?.setAttribute('aria-label', `${version}真实三维模型，${colorName}配色，拖动旋转，滚轮缩放，右键平移；方向键旋转，Home 复位`)
    invalidateRef.current?.()
  }, [color, colorName, model, version])
  return <section className="mx-explorer" aria-label={`${version}三维交互`}>
    <div className="mx-stage" ref={host} aria-busy={!model && !failed}>
      {failed && <>
        <img className="mx-reference" src={image} alt={`${version}产品展示`} />
        <button className="mx-retry" type="button" onClick={() => setAttempt(value => value + 1)}>重试三维视图</button>
      </>}
    </div>
    <p className="mx-caption" role="status">{status}</p>
  </section>
}
