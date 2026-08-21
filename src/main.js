import './style.css'
import * as THREE from 'three'

const app = document.querySelector('#app')
app.innerHTML = `
  <main class="game-shell">
    <canvas id="scene" aria-label="Sunset Run 3D game"></canvas>
    <div class="grain"></div>
    <header class="hud-top">
      <div class="brand"><span class="brand-mark">SR</span><div><strong>SUNSET RUN</strong><small>COASTAL TEST RANGE</small></div></div>
      <div class="session"><span class="live-dot"></span> TIME TRIAL <b id="timer">00:00.00</b></div>
    </header>
    <section class="mission-panel">
      <p class="eyebrow">TIME TRIAL // 01</p>
      <h1>Find your line.</h1>
      <p class="mission-copy">Thread the forest without touching<br>an obstacle. Chase your best run.</p>
      <div class="rule"></div>
      <div class="stat-row"><span>CHECKPOINT</span><strong id="checkpoint">0 / 0</strong></div>
      <div class="stat-row"><span>BEST RUN</span><strong id="best-score">0 M</strong></div>
      <div class="progress"><i id="progress"></i></div>
    </section>
    <div class="speed-readout"><span class="speed-label">VELOCITY</span><strong id="speed">000</strong><em>KM/H</em></div>
    <div class="crosshair"><i></i><i></i><i></i><i></i><b></b></div>
    <footer class="hud-bottom">
      <div class="control-hint"><span class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>TO STEER</span></div>
      <div class="control-hint"><span class="keys"><kbd>SHIFT</kbd></span><span>BOOST</span></div>
      <div class="altitude"><span>ALTITUDE</span><strong id="altitude">042</strong><i>M</i></div>
      <button id="sound" class="sound-button" type="button" aria-label="Toggle sound"><span></span><span></span><span></span><span></span></button>
    </footer>
    <div class="start-tip" id="start-tip">PRESS <kbd>W</kbd> TO BEGIN</div>
    <div class="win-screen" id="win-screen"><span class="eyebrow">FINISH LINE // COASTAL TEST RANGE</span><strong>YOU WIN!</strong><small id="final-time">TIME 00:00.00</small><button id="restart" type="button">RUN IT AGAIN</button></div>
    <div class="win-screen lose-screen" id="lose-screen"><span class="eyebrow">VEHICLE IMPACT // RUN ENDED</span><strong>YOU LOSE</strong><small>THE CAR HIT AN OBJECT</small><button id="restart-loss" type="button">TRY AGAIN</button></div>
    <div class="checkpoint-toast" id="checkpoint-toast"><span>CHECKPOINT</span><strong id="checkpoint-number">01</strong><small>BEST RUN IN PROGRESS</small></div>
  </main>`

const canvas = document.querySelector('#scene')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x78927b)
scene.fog = new THREE.Fog(0x78927b, 55, 210)
const camera = new THREE.PerspectiveCamera(67, innerWidth / innerHeight, 0.1, 300)
camera.position.set(0, 7, 13)
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1

scene.add(new THREE.HemisphereLight(0xaec9dc, 0x30403f, 2.1))
const sun = new THREE.DirectionalLight(0xffc28c, 4.5)
sun.position.set(-45, 58, 26)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.camera.left = -80
sun.shadow.camera.right = 80
sun.shadow.camera.top = 80
sun.shadow.camera.bottom = -80
scene.add(sun)

function makeSurfaceTexture(base, detail, line = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')
  context.fillStyle = base
  context.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 1400; i++) {
    context.fillStyle = detail
    context.globalAlpha = .12 + Math.random() * .3
    const size = line ? 1 + Math.random() * 3 : 1 + Math.random() * 5
    context.fillRect(Math.random() * 256, Math.random() * 256, size, size)
  }
  if (line) {
    context.globalAlpha = .16
    context.strokeStyle = '#f6d7a1'
    context.lineWidth = 2
    for (let y = -30; y < 300; y += 35) { context.beginPath(); context.moveTo(0, y); context.lineTo(256, y + 16); context.stroke() }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  return texture
}
const forestTexture = makeSurfaceTexture('#196e08', '#638c30')
forestTexture.repeat.set(18, 80)
const roadTexture = makeSurfaceTexture('#708d6c', '#9f9b6d', true)
roadTexture.repeat.set(4, 40)
const terrainMaterial = new THREE.MeshStandardMaterial({ color: 0x4a5b50, roughness: 0.93 })
const sandMaterial = new THREE.MeshStandardMaterial({ color: 0xa89a78, map: roadTexture, roughness: .92 })
const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x59605d, roughness: 0.98 })
const forestFloor = []
for (const z of [0, -800, -1600]) { const segment = new THREE.Mesh(new THREE.PlaneGeometry(1000, 800), new THREE.MeshStandardMaterial({ color: 0x3e713c, map: forestTexture, roughness: 1 })); segment.rotation.x = -Math.PI / 2; segment.position.set(0, -3.5, z); segment.receiveShadow = true; scene.add(segment); forestFloor.push(segment) }

function addIsland(x, z, scale, material = terrainMaterial) {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(9 * scale, 8 * scale, 7), material)
    mesh.position.set(x, 0.4 * scale - 3, z)
    mesh.rotation.y = Math.random() * 2
    mesh.castShadow = true
    mesh.receiveShadow = true
    scene.add(mesh)
}
addIsland(56, -155, 5.2)
addIsland(-72, -430, 6.4)
addIsland(86, -690, 7.2)
addIsland(-108, -920, 8.8, rockMaterial)

const roadSegments = []
for (const z of [0, -800, -1600]) { const segment = new THREE.Mesh(new THREE.PlaneGeometry(12, 800), sandMaterial); segment.rotation.x = -Math.PI / 2; segment.position.set(0, -2.85, z); segment.receiveShadow = true; scene.add(segment); roadSegments.push(segment) }
const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x46382c, roughness: 1 })
const crownMaterial = new THREE.MeshStandardMaterial({ color: 0x72b84b, emissive: 0x245018, emissiveIntensity: .16, roughness: .9, vertexColors: true })
const trunkInstances = new THREE.InstancedMesh(new THREE.CylinderGeometry(.14, .3, 4.5, 7), trunkMaterial, 1200)
const crownInstances = new THREE.InstancedMesh(new THREE.ConeGeometry(1.35, 3.1, 8), crownMaterial, 1200)
const leafInstances = new THREE.InstancedMesh(new THREE.SphereGeometry(.72, 7, 5), crownMaterial, 3600)
const treeDummy = new THREE.Object3D()
const foliageColors = [0x4f9639, 0x63aa42, 0x78bd4e, 0x91cf5b]
const treeRecords = []
for (let i = 0; i < 900; i++) {
  const z = 30 - Math.random() * 1600
    let x = (Math.random() - .1) * 200
    if (Math.abs(x) < 10) x = x < 0 ? -12 - Math.random() * 10 : 12 + Math.random() * 10
    const treeScale = 4 + Math.random() * 1.05
    treeDummy.position.set(x, -3.5 + 2.25 * treeScale, z)
    treeDummy.scale.setScalar(treeScale)
    treeDummy.rotation.y = Math.random() * Math.PI
    treeDummy.updateMatrix()
    trunkInstances.setMatrixAt(i, treeDummy.matrix)
    treeDummy.position.y = -3.5 + 4.15 * treeScale
    treeDummy.scale.set(treeScale * 1.3, treeScale * 1.55, treeScale * 1.3)
    treeDummy.updateMatrix()
    crownInstances.setMatrixAt(i, treeDummy.matrix)
    crownInstances.setColorAt(i, new THREE.Color(foliageColors[i % foliageColors.length]))
    for (let leaf = 0; leaf < 3; leaf++) {
      treeDummy.position.set(x + (leaf - 1) * .7 * treeScale, -3.5 + (4.1 + leaf * .65) * treeScale, z + (leaf === 1 ? .25 : -.15) * treeScale)
      treeDummy.scale.setScalar(treeScale * (.8 + leaf * .08))
      treeDummy.updateMatrix()
      leafInstances.setMatrixAt(i * 3 + leaf, treeDummy.matrix)
      leafInstances.setColorAt(i * 3 + leaf, new THREE.Color(foliageColors[(i + leaf) % foliageColors.length]))
    }
    treeRecords.push({ x, z, scale: treeScale, rotation: treeDummy.rotation.y })
}
  for (let i = 900; i < 1200; i++) {
    const z = 30 - Math.random() * 1600
    const x = -12 - Math.random() * 88
    const treeScale = 4 + Math.random() * 1.05
    treeDummy.position.set(x, -3.5 + 2.25 * treeScale, z)
    treeDummy.scale.setScalar(treeScale)
    treeDummy.rotation.y = Math.random() * Math.PI
    treeDummy.updateMatrix()
    trunkInstances.setMatrixAt(i, treeDummy.matrix)
    treeDummy.position.y = -3.5 + 4.15 * treeScale
    treeDummy.scale.set(treeScale * 1.3, treeScale * 1.55, treeScale * 1.3)
    treeDummy.updateMatrix()
    crownInstances.setMatrixAt(i, treeDummy.matrix)
    crownInstances.setColorAt(i, new THREE.Color(foliageColors[i % foliageColors.length]))
    treeRecords.push({ x, z, scale: treeScale, rotation: treeDummy.rotation.y })
    for (let leaf = 0; leaf < 3; leaf++) {
      treeDummy.position.set(x + (leaf - 1) * .7 * treeScale, -3.5 + (4.1 + leaf * .65) * treeScale, z + (leaf === 1 ? .25 : -.15) * treeScale)
      treeDummy.scale.setScalar(treeScale * (.8 + leaf * .08))
      treeDummy.updateMatrix()
      leafInstances.setMatrixAt(i * 3 + leaf, treeDummy.matrix)
      leafInstances.setColorAt(i * 3 + leaf, new THREE.Color(foliageColors[(i + leaf) % foliageColors.length]))
    }
  }
trunkInstances.instanceMatrix.needsUpdate = true
crownInstances.instanceMatrix.needsUpdate = true
leafInstances.instanceMatrix.needsUpdate = true
trunkInstances.castShadow = crownInstances.castShadow = leafInstances.castShadow = true
trunkInstances.receiveShadow = crownInstances.receiveShadow = leafInstances.receiveShadow = true
scene.add(trunkInstances, crownInstances, leafInstances)
function updateTreeInstance(index, record) {
  treeDummy.position.set(record.x, -3.5 + 2.25 * record.scale, record.z)
  treeDummy.scale.setScalar(record.scale)
  treeDummy.rotation.y = record.rotation
  treeDummy.updateMatrix()
  trunkInstances.setMatrixAt(index, treeDummy.matrix)
  treeDummy.position.y = -3.5 + 4.15 * record.scale
  treeDummy.scale.set(record.scale * 1.3, record.scale * 1.55, record.scale * 1.3)
  treeDummy.updateMatrix()
  crownInstances.setMatrixAt(index, treeDummy.matrix)
  for (let leaf = 0; leaf < 3; leaf++) {
    treeDummy.position.set(record.x + (leaf - 1) * .7 * record.scale, -3.5 + (4.1 + leaf * .65) * record.scale, record.z + (leaf === 1 ? .25 : -.15) * record.scale)
    treeDummy.scale.setScalar(record.scale * (.8 + leaf * .08))
    treeDummy.updateMatrix()
    leafInstances.setMatrixAt(index * 3 + leaf, treeDummy.matrix)
  }
}
const rocks = []
for (let i = 0; i < 360; i++) {
  const radius = 1 + Math.random() * 1.2
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), rockMaterial)
  const rockX = -120 + Math.random() * 110
  rock.position.set(rockX, -3.5 + radius * .78, 20 - Math.random() * 1600)
    rock.rotation.set(Math.random(), Math.random(), Math.random())
    rock.castShadow = true
    scene.add(rock)
    rocks.push({ mesh: rock, radius })
}
for (let i = 0; i < 360; i++) {
  const radius = 1 + Math.random() * 1.2
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), rockMaterial)
  const rockX = 10 + Math.random() * 50
  rock.position.set(rockX, -3.5 + radius * .78, 20 - Math.random() * 1600)
  rock.rotation.set(Math.random(), Math.random(), Math.random())
  rock.castShadow = true
  scene.add(rock)
  rocks.push({ mesh: rock, radius })
}

const craft = new THREE.Group()
const carPaint = new THREE.MeshStandardMaterial({ color: 0xe4a52e, roughness: .2, metalness: .72 })
const blackTrim = new THREE.MeshStandardMaterial({ color: 0x101719, roughness: .2, metalness: .75 })
const body = new THREE.Mesh(new THREE.BoxGeometry(1.92, .42, 3.9), carPaint); body.position.y = .2; body.castShadow = true; craft.add(body)
const nose = new THREE.Mesh(new THREE.BoxGeometry(1.72, .23, 1.35), carPaint); nose.position.set(0, .48, -1.35); nose.rotation.x = -.04; nose.castShadow = true; craft.add(nose)
const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.78, .2, .9), carPaint); rearDeck.position.set(0, .47, 1.28); rearDeck.castShadow = true; craft.add(rearDeck)
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, .55, 1.62), new THREE.MeshStandardMaterial({ color: 0x20383c, roughness: .1, metalness: .7, transparent: true, opacity: .94 })); cabin.position.set(0, .7, .22); cabin.rotation.x = -.08; cabin.castShadow = true; craft.add(cabin)
const roof = new THREE.Mesh(new THREE.BoxGeometry(1.18, .1, 1.38), blackTrim); roof.position.set(0, 1, .2); roof.rotation.x = -.08; craft.add(roof)
for (const x of [-1, 1]) { const intake = new THREE.Mesh(new THREE.BoxGeometry(.08, .22, 1.05), blackTrim); intake.position.set(x * .97, .25, .38); craft.add(intake) }
const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.55, .1, .28), blackTrim); spoiler.position.set(0, .78, 1.72); spoiler.rotation.x = -.08; craft.add(spoiler)
const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x101315, roughness: .7, metalness: .15 })
const rimMaterial = new THREE.MeshStandardMaterial({ color: 0xb6bdba, roughness: .2, metalness: .9 })
for (const x of [-1.02, 1.02]) for (const z of [-1.18, 1.18]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .25, 16), wheelMaterial); wheel.rotation.z = Math.PI / 2; wheel.position.set(x, -.04, z); wheel.castShadow = true; craft.add(wheel); const rim = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .26, 12), rimMaterial); rim.rotation.z = Math.PI / 2; rim.position.set(x, -.04, z); craft.add(rim) }
const headlight = new THREE.MeshStandardMaterial({ color: 0xfff4d0, emissive: 0xffbf5b, emissiveIntensity: 2.5 })
for (const x of [-.62, .62]) { const light = new THREE.Mesh(new THREE.BoxGeometry(.34, .1, .1), headlight); light.position.set(x, .5, -2.02); light.rotation.y = x * -.08; craft.add(light) }
const tailLight = new THREE.MeshStandardMaterial({ color: 0xff3d2c, emissive: 0xff1800, emissiveIntensity: 1.8 })
for (const x of [-.6, .6]) { const light = new THREE.Mesh(new THREE.BoxGeometry(.4, .1, .08), tailLight); light.position.set(x, .5, 1.98); craft.add(light) }
const glow = new THREE.PointLight(0xffa43e, 4, 9); glow.position.y = -.55; craft.add(glow)
craft.position.set(0, -2.42, 8)
scene.add(craft)

const obstacles = []
for (let i = 0; i < 96; i++) {
  const radius = 1 + Math.random() * 1.2
  const obstacle = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), rockMaterial)
  obstacle.position.set((Math.random() - .5) * 8.2, -3.5 + radius * .78, -35 - i * 20 - Math.random() * 14)
  obstacle.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
  obstacle.castShadow = true
  scene.add(obstacle)
  obstacles.push(obstacle)
}
const finish = new THREE.Group(); const finishMaterial = new THREE.MeshStandardMaterial({ color: 0xe96c4b, emissive: 0x61261b, emissiveIntensity: .5 })
for (const x of [-5.5, 5.5]) { const post = new THREE.Mesh(new THREE.BoxGeometry(.35, 6.5, .35), finishMaterial); post.position.set(x, .3, -1320); post.castShadow = true; finish.add(post) }
const banner = new THREE.Mesh(new THREE.BoxGeometry(11.3, 1.15, .25), finishMaterial); banner.position.set(0, 2.8, -1320); finish.add(banner); scene.add(finish)
const checkpointMaterial = new THREE.MeshStandardMaterial({ color: 0x68d6a0, emissive: 0x1a8f66, emissiveIntensity: 2.2, roughness: .25, metalness: .45 })
const checkpointGates = []
for (let i = 0; i < 5; i++) {
  const gate = new THREE.Group()
  for (const x of [-5.4, 5.4]) { const post = new THREE.Mesh(new THREE.BoxGeometry(.3, 5.2, .3), checkpointMaterial); post.position.set(x, -.05, 0); post.castShadow = true; gate.add(post) }
  const arch = new THREE.Mesh(new THREE.BoxGeometry(10.8, .3, .3), checkpointMaterial); arch.position.y = 2.5; arch.castShadow = true; gate.add(arch)
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(.34, 12, 8), checkpointMaterial); beacon.position.y = 2.95; gate.add(beacon)
  gate.position.set(0, -2.42, -140 - i * 360); scene.add(gate); checkpointGates.push({ mesh: gate, passed: false })
}

const keys = {}
addEventListener('keydown', e => { keys[e.code] = true; document.querySelector('#start-tip').classList.add('hidden') })
addEventListener('keyup', e => keys[e.code] = false)
let soundOn = true
document.querySelector('#sound').onclick = () => { soundOn = !soundOn; document.querySelector('#sound').classList.toggle('muted', !soundOn) }
let elapsed = 0
let last = performance.now()
let speed = 0
let distance = 0
let started = false
let won = false
let lost = false
let checkpointCount = 0
let checkpointToastTimer
let bestDistance = Number(localStorage.getItem('sunset-run-best') || 0)
document.querySelector('#best-score').textContent = `${Math.floor(bestDistance)} M`
const winScreen = document.querySelector('#win-screen')
const loseScreen = document.querySelector('#lose-screen')
const resetRun = () => { craft.position.set(0, -2.42, 8); speed = 0; distance = 0; elapsed = 0; started = false; won = false; lost = false; checkpointCount = 0; for (let i = 0; i < checkpointGates.length; i++) { checkpointGates[i].mesh.position.z = -140 - i * 360; checkpointGates[i].passed = false } winScreen.classList.remove('visible'); loseScreen.classList.remove('visible'); document.querySelector('#checkpoint-toast').classList.remove('visible'); document.querySelector('#start-tip').classList.remove('hidden') }
document.querySelector('#restart').onclick = resetRun
document.querySelector('#restart-loss').onclick = resetRun
function resize() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false) }
addEventListener('resize', resize)
resize()
function loop(now) {
    const dt = Math.min((now - last) / 1000, .05)
    last = now
    if (started && !lost) elapsed += dt
    const forward = keys.KeyW || keys.ArrowUp
    const boost = keys.ShiftLeft || keys.ShiftRight
    if (forward) started = true
    const targetSpeed = !lost && forward ? (boost ? 32 : 21) : 0
    speed = THREE.MathUtils.lerp(speed, targetSpeed, dt * 2.4)
    distance += Math.max(speed, 0) * dt
    const steer = (keys.KeyA || keys.ArrowLeft ? -1 : 0) + (keys.KeyD || keys.ArrowRight ? 1 : 0)
    const previousCraftX = craft.position.x
    const previousCraftZ = craft.position.z
    craft.position.x = THREE.MathUtils.clamp(craft.position.x + steer * dt * (5 + Math.abs(speed) * .16), -4.5, 4.5)
    craft.position.z -= speed * dt
    craft.rotation.z = THREE.MathUtils.lerp(craft.rotation.z, -steer * .16, dt * 5)
    craft.rotation.y = THREE.MathUtils.lerp(craft.rotation.y, -steer * .08, dt * 4)
    craft.position.y = -2.42
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, craft.position.x * .55, dt * 3)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, craft.position.y + 4.8, dt * 3)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, craft.position.z + 10.5, dt * 3)
    camera.lookAt(craft.position.x * .5, craft.position.y, craft.position.z - 13)
    const distanceScore = Math.floor(distance * 5)
    if (distanceScore > bestDistance) { bestDistance = distanceScore; localStorage.setItem('sunset-run-best', bestDistance.toString()) }
    document.querySelector('#checkpoint').textContent = `${checkpointCount} / ${checkpointCount + 1}`
    document.querySelector('#best-score').textContent = `${Math.floor(bestDistance)} M`
    document.querySelector('#progress').style.width = `${Math.min(100, distanceScore % 1000 / 10)}%`
    document.querySelector('#speed').textContent = String(Math.round(Math.abs(speed) * 5.2)).padStart(3, '0')
    document.querySelector('#altitude').textContent = String(Math.round((craft.position.y + 3.5) * 10)).padStart(3, '0')
    document.querySelector('#timer').textContent = `${Math.floor(elapsed / 60).toString().padStart(2, '0')}:${(elapsed % 60).toFixed(2).padStart(5, '0')}`
    for (const segment of roadSegments) if (segment.position.z > craft.position.z + 400) segment.position.z -= 2400
    for (const segment of forestFloor) if (segment.position.z > craft.position.z + 400) segment.position.z -= 2400
    for (const checkpoint of checkpointGates) {
      if (checkpoint.mesh.position.z > craft.position.z + 400) { checkpoint.mesh.position.z -= 1800; checkpoint.passed = false }
      if (!checkpoint.passed && craft.position.z < checkpoint.mesh.position.z) { checkpoint.passed = true; checkpointCount++; document.querySelector('#checkpoint-number').textContent = String(checkpointCount).padStart(2, '0'); document.querySelector('#checkpoint-toast').classList.add('visible'); clearTimeout(checkpointToastTimer); checkpointToastTimer = setTimeout(() => document.querySelector('#checkpoint-toast').classList.remove('visible'), 1800) }
    }
    for (let i = 0; i < treeRecords.length; i++) if (treeRecords[i].z > craft.position.z + 400) { treeRecords[i].z -= 2400; updateTreeInstance(i, treeRecords[i]); trunkInstances.instanceMatrix.needsUpdate = true; crownInstances.instanceMatrix.needsUpdate = true; leafInstances.instanceMatrix.needsUpdate = true }
    for (const obstacle of obstacles) if (obstacle.position.z > craft.position.z + 400) obstacle.position.z -= 2400
    for (const rock of rocks) if (rock.mesh.position.z > craft.position.z + 400) rock.mesh.position.z -= 2400
    const sweptRockHit = (rockX, rockZ, rockRadius, zPadding, xPadding) => {
      const moveX = craft.position.x - previousCraftX
      const moveZ = craft.position.z - previousCraftZ
      const moveLength = moveX * moveX + moveZ * moveZ
      const pointX = rockX - previousCraftX
      const pointZ = rockZ - previousCraftZ
      const ratio = moveLength ? THREE.MathUtils.clamp((pointX * moveX + pointZ * moveZ) / moveLength, 0, 1) : 0
      const closestX = previousCraftX + moveX * ratio
      const closestZ = previousCraftZ + moveZ * ratio
      const xRadius = rockRadius + xPadding
      const zRadius = rockRadius + zPadding
      return ((rockX - closestX) ** 2) / (xRadius * xRadius) + ((rockZ - closestZ) ** 2) / (zRadius * zRadius) <= 1
    }
    const hitObstacle = obstacles.some(obstacle => sweptRockHit(obstacle.position.x, obstacle.position.z, obstacle.geometry.parameters.radius, .85, .7))
    const hitRock = rocks.some(rock => sweptRockHit(rock.mesh.position.x, rock.mesh.position.z, rock.radius, .85, .7))
    if (!lost && !won && (hitObstacle || hitRock)) { lost = true; speed = 0; loseScreen.classList.add('visible') }
    renderer.render(scene, camera)
    requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
