import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function EidCube() {
  const mountRef = useRef(null)
  const stateRef = useRef({})

  useEffect(() => {
    const mount = mountRef.current
    const W = mount.clientWidth
    const H = mount.clientHeight

    // ── RENDERER ──────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    mount.appendChild(renderer.domElement)

    // ── SCENE ─────────────────────────────────────────────────────
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x020818)
    scene.fog = new THREE.FogExp2(0x020818, 0.018)

    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 200)
    camera.position.set(0, 1.5, 7)
    camera.lookAt(0, 0, 0)

    // ── LIGHTING ──────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x1a1040, 1.5))
    const keyLight = new THREE.DirectionalLight(0xfff5cc, 2.5)
    keyLight.position.set(5, 8, 6)
    keyLight.castShadow = true
    scene.add(keyLight)
    const fillLight = new THREE.PointLight(0x4040ff, 1.2, 30)
    fillLight.position.set(-4, 2, 4)
    scene.add(fillLight)
    const rimLight = new THREE.PointLight(0xc9a227, 2.0, 20)
    rimLight.position.set(0, -3, -5)
    scene.add(rimLight)

    // ── STARS ─────────────────────────────────────────────────────
    function makeStars(count, spread, size, color) {
      const geo = new THREE.BufferGeometry()
      const pos = []
      for (let i = 0; i < count; i++) {
        pos.push(
          (Math.random() - 0.5) * spread,
          (Math.random() - 0.5) * spread * 0.6,
          (Math.random() - 0.5) * spread - 5
        )
      }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      return new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.85 }))
    }
    scene.add(makeStars(2000, 120, 0.08, 0xffffff))
    scene.add(makeStars(600, 80, 0.14, 0xffe8a0))
    scene.add(makeStars(200, 60, 0.06, 0xaac8ff))

    // ── CRESCENT MOONS ────────────────────────────────────────────
    const moons = []
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group()
      g.add(new THREE.Mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshBasicMaterial({ color: 0xf0c840, side: THREE.DoubleSide })))
      const inner = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshBasicMaterial({ color: 0x020818, side: THREE.DoubleSide }))
      inner.position.set(0.07, 0.04, 0.001)
      g.add(inner)
      g.position.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8 - 2)
      g.rotation.z = Math.random() * Math.PI
      g.scale.setScalar(0.5 + Math.random() * 1.2)
      scene.add(g)
      moons.push({ mesh: g, speed: 0.001 + Math.random() * 0.002, phase: Math.random() * Math.PI * 2 })
    }

    // ── CUBE FACES ────────────────────────────────────────────────
    const HALF = 1.2
    const cubeGroup = new THREE.Group()
    scene.add(cubeGroup)

    function makeDecalTexture(symbol) {
      const size = 256
      const c = document.createElement('canvas')
      c.width = c.height = size
      const ctx = c.getContext('2d')
      ctx.clearRect(0, 0, size, size)
      ctx.strokeStyle = 'rgba(240,200,80,0.55)'
      ctx.lineWidth = 1.5
      if (symbol === 'star') {
        ctx.beginPath()
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI / 4) - Math.PI / 2
          const r = i % 2 === 0 ? 90 : 38
          i === 0 ? ctx.moveTo(size / 2 + Math.cos(a) * r, size / 2 + Math.sin(a) * r)
                  : ctx.lineTo(size / 2 + Math.cos(a) * r, size / 2 + Math.sin(a) * r)
        }
        ctx.closePath(); ctx.stroke()
        ctx.beginPath(); ctx.arc(size / 2, size / 2, 22, 0, Math.PI * 2); ctx.stroke()
      } else if (symbol === 'crescent') {
        ctx.beginPath(); ctx.arc(size / 2, size / 2, 75, 0, Math.PI * 2); ctx.stroke()
        ctx.strokeStyle = 'rgba(240,200,80,0.35)'
        ctx.beginPath(); ctx.arc(size / 2 + 28, size / 2 - 18, 60, 0, Math.PI * 2); ctx.stroke()
      } else if (symbol === 'geo') {
        for (let r = 20; r < 110; r += 22) { ctx.beginPath(); ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2); ctx.strokeStyle = `rgba(240,200,80,${0.15 + r / 400})`; ctx.stroke() }
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(size / 2, size / 2); ctx.lineTo(size / 2 + Math.cos(a) * 100, size / 2 + Math.sin(a) * 100); ctx.strokeStyle = 'rgba(240,200,80,0.25)'; ctx.stroke() }
      } else if (symbol === 'diamond') {
        for (let s = 20; s < 110; s += 22) { ctx.beginPath(); ctx.moveTo(size / 2, size / 2 - s); ctx.lineTo(size / 2 + s, size / 2); ctx.lineTo(size / 2, size / 2 + s); ctx.lineTo(size / 2 - s, size / 2); ctx.closePath(); ctx.strokeStyle = `rgba(240,200,80,${0.12 + s / 500})`; ctx.stroke() }
      } else if (symbol === 'eid') {
        ctx.font = 'bold 42px serif'; ctx.fillStyle = 'rgba(240,200,80,0.7)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        ctx.fillText('عيد', size / 2, size / 2 - 22); ctx.fillText('مبارك', size / 2, size / 2 + 28)
      } else {
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.arc(size / 2 + Math.cos(a) * 55, size / 2 + Math.sin(a) * 55, 18, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(240,200,80,0.3)'; ctx.stroke() }
        ctx.beginPath(); ctx.arc(size / 2, size / 2, 30, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(240,200,80,0.5)'; ctx.stroke()
      }
      return new THREE.CanvasTexture(c)
    }

    const faceDefs = [
      { axis: 'z', dir:  1, hue: 0.62, light: 0.12, sym: 'star' },
      { axis: 'z', dir: -1, hue: 0.58, light: 0.10, sym: 'crescent' },
      { axis: 'x', dir:  1, hue: 0.65, light: 0.11, sym: 'geo' },
      { axis: 'x', dir: -1, hue: 0.60, light: 0.11, sym: 'diamond' },
      { axis: 'y', dir:  1, hue: 0.55, light: 0.14, sym: 'eid' },
      { axis: 'y', dir: -1, hue: 0.68, light: 0.09, sym: 'swirl' },
    ]

    const edgeMat = new THREE.LineBasicMaterial({ color: 0xc9a227 })
    const facePanels = []

    faceDefs.forEach((def) => {
      const pivot = new THREE.Group()
      const panel = new THREE.Group()

      const geo = new THREE.PlaneGeometry(HALF * 2, HALF * 2)
      const mat = new THREE.MeshPhongMaterial({
        color: new THREE.Color().setHSL(def.hue, 0.55, def.light),
        emissive: new THREE.Color().setHSL(def.hue, 0.3, 0.04),
        shininess: 60, side: THREE.DoubleSide, transparent: true, opacity: 0.92,
        map: makeDecalTexture(def.sym),
      })
      panel.add(new THREE.Mesh(geo, mat))
      panel.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(HALF * 2, HALF * 2, 0.01)), edgeMat.clone()))

      pivot.add(panel)
      cubeGroup.add(pivot)

      if (def.axis === 'z') {
        pivot.position.set(0, 0, def.dir * HALF)
        if (def.dir === -1) panel.rotation.y = Math.PI
      } else if (def.axis === 'x') {
        pivot.position.set(def.dir * HALF, 0, 0)
        panel.rotation.y = def.dir * Math.PI / 2
      } else {
        pivot.position.set(0, def.dir * HALF, 0)
        panel.rotation.x = -def.dir * Math.PI / 2
      }

      let hingeAxis, openAngle
      if (def.axis === 'z')      { hingeAxis = 'x'; openAngle = def.dir * Math.PI / 2 }
      else if (def.axis === 'x') { hingeAxis = 'z'; openAngle = -def.dir * Math.PI / 2 }
      else                       { hingeAxis = 'x'; openAngle = def.dir * Math.PI / 2 }

      facePanels.push({ pivot, hingeAxis, openAngle, closedAngle: 0 })
    })

    // Gold wireframe
    const wireBox = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(HALF * 2, HALF * 2, HALF * 2)),
      new THREE.LineBasicMaterial({ color: 0xd4a830, transparent: true, opacity: 0.9 })
    )
    cubeGroup.add(wireBox)

    // ── ANIMATION STATE ───────────────────────────────────────────
    let isOpen = false, animating = false, animT = 0
    const ANIM_DUR = 1800
    let startAngles = [], targetAngles = []
    let rotX = -0.25, rotY = 0.5, autoSpin = true
    let isDragging = false, lastX = 0, lastY = 0

    function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
    function lerp(a, b, t) { return a + (b - a) * t }

    // Store toggleCube in ref so the button can call it
    stateRef.current.toggleCube = function () {
      if (animating) return
      isOpen = !isOpen
      animating = true
      animT = 0
      startAngles = facePanels.map(fp => fp.pivot.rotation[fp.hingeAxis])
      targetAngles = facePanels.map(fp => isOpen ? fp.openAngle : fp.closedAngle)
      autoSpin = false

      const overlay = document.getElementById('eid-overlay')
      const btn = document.getElementById('eid-btn')
      const hint = document.getElementById('eid-hint')
      if (btn) btn.textContent = isOpen ? '✦ Close the Cube ✦' : '✦ Open the Cube ✦'
      if (hint) hint.style.opacity = isOpen ? '0' : '1'
      if (isOpen) {
        setTimeout(() => { if (overlay) overlay.style.opacity = '1' }, 1000)
      } else {
        if (overlay) overlay.style.opacity = '0'
      }
    }

    // ── MOUSE / TOUCH ORBIT ───────────────────────────────────────
    const canvas = renderer.domElement
    canvas.addEventListener('mousedown', e => { isDragging = true; lastX = e.clientX; lastY = e.clientY; autoSpin = false })
    canvas.addEventListener('mousemove', e => {
      if (!isDragging) return
      rotY += (e.clientX - lastX) * 0.008
      rotX += (e.clientY - lastY) * 0.008
      rotX = Math.max(-1.2, Math.min(1.2, rotX))
      lastX = e.clientX; lastY = e.clientY
    })
    canvas.addEventListener('mouseup', () => { isDragging = false })
    canvas.addEventListener('touchstart', e => { isDragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; autoSpin = false })
    canvas.addEventListener('touchmove', e => {
      if (!isDragging) return
      rotY += (e.touches[0].clientX - lastX) * 0.008
      rotX += (e.touches[0].clientY - lastY) * 0.008
      lastX = e.touches[0].clientX; lastY = e.touches[0].clientY
    })
    canvas.addEventListener('touchend', () => { isDragging = false })
    canvas.addEventListener('wheel', e => { camera.position.z = Math.max(3, Math.min(12, camera.position.z + e.deltaY * 0.01)) })

    // ── RENDER LOOP ───────────────────────────────────────────────
    let lastTime = performance.now()
    let rafId
    function animate(now) {
      rafId = requestAnimationFrame(animate)
      const dt = now - lastTime; lastTime = now

      if (autoSpin && !isOpen) rotY += 0.004
      cubeGroup.rotation.x = rotX
      cubeGroup.rotation.y = rotY

      if (animating) {
        animT = Math.min(animT + dt / ANIM_DUR, 1)
        const t = easeInOut(animT)
        facePanels.forEach((fp, i) => { fp.pivot.rotation[fp.hingeAxis] = lerp(startAngles[i], targetAngles[i], t) })
        wireBox.material.opacity = lerp(0.9, 0.15, t)
        if (animT >= 1) animating = false
      }

      moons.forEach(({ mesh, speed, phase }) => {
        mesh.position.y += Math.sin(now * speed + phase) * 0.0006
        mesh.rotation.z += speed * 0.15
      })

      renderer.render(scene, camera)
    }
    animate(performance.now())

    // ── RESIZE ────────────────────────────────────────────────────
    function onResize() {
      const w = mount.clientWidth, h = mount.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    // ── CLEANUP ───────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#020818', fontFamily: 'Georgia, serif' }}>

      {/* Three.js canvas mount point */}
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Eid text overlay */}
      <div
        id="eid-overlay"
        style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none', opacity: 0,
          transition: 'opacity 1.2s ease',
        }}
      >
        <div style={{ fontSize: 'clamp(42px,7vw,90px)', color: '#f5d76e', fontStyle: 'italic', letterSpacing: '0.06em', textAlign: 'center', lineHeight: 1.1, textShadow: '0 0 60px rgba(245,215,110,0.5)' }}>
          Eid Mubarak
        </div>
        <div style={{ fontSize: 'clamp(22px,3.5vw,46px)', color: 'rgba(240,200,90,0.85)', marginTop: 10, direction: 'rtl', letterSpacing: '0.08em' }}>
          عيد مبارك
        </div>
        <div style={{ marginTop: 18, fontSize: 'clamp(12px,1.5vw,15px)', color: 'rgba(200,160,50,0.55)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
          ✦ &nbsp; May peace &amp; blessings be upon you &nbsp; ✦
        </div>
      </div>

      {/* Button UI */}
      <div style={{ position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <button
          id="eid-btn"
          onClick={() => stateRef.current.toggleCube?.()}
          style={{
            padding: '12px 40px', border: '1.5px solid #c9a227',
            background: 'rgba(10,8,25,0.7)', color: '#f0d070',
            fontSize: 15, letterSpacing: '0.15em', cursor: 'pointer',
            borderRadius: 2, fontFamily: 'Georgia, serif', textTransform: 'uppercase',
          }}
        >
          ✦ Open the Cube ✦
        </button>
        <span id="eid-hint" style={{ color: 'rgba(200,160,50,0.45)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', transition: 'opacity 0.3s' }}>
          Drag to orbit &nbsp;·&nbsp; Scroll to zoom
        </span>
      </div>
    </div>
  )
}
