import { regions } from './regions.js'
import { population } from './life.js'
import { atlas } from './atlas.js'
import { daylight } from './day.js'
import { places } from './geography.js'
import { lighting } from './surfaces.js'
import { car, drive } from './cars.js'
import { tasks } from './tasks.js'
import { roads } from './roads.js'
import { T } from './shapes.js'
import { terrain, ground, radius } from './land.js'
import { village, obstacles, coinsAt } from './village.js'
import { person, chicken, coin, shadow } from './actors.js'
import { el, view, controls, movement, paused } from './input.js'

const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.18, 240)
const renderer = new T.WebGLRenderer({ canvas: el('world'), antialias: true })
let quality = 1,
  sampleTime = 0,
  frames = 0
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    quality *
      Math.min(
        devicePixelRatio,
        1.45,
        Math.sqrt(1150000 / (innerWidth * innerHeight)),
      ),
  )
  renderer.setSize(innerWidth, innerHeight, false)
}
window.onresize = resize
window.visualViewport?.addEventListener('resize', () => {
  resize()
  titleDirty = true
})
document.addEventListener('fullscreenchange', () => {
  resize()
  titleDirty = true
})
resize()
const light = lighting(scene, renderer)
roads(scene)
const showScenery = village(scene)
const showRegions = regions(scene)
scene.traverse((m) => {
  if (m.isMesh) {
    m.castShadow = true
    m.receiveShadow = true
  }
})
const sky = terrain(scene, obstacles)
const life = population(scene),
  clock = daylight(scene, sky)
const hero = person(scene),
  bird = chicken(scene),
  villager = person(scene, true)
const p = hero.root.position,
  c = bird.root.position,
  n = villager.root.position
function place(v, x, z) {
  v.set(x, ground(x, z), z)
}
place(p, 0, 11)
place(c, 4.0, 6.6)
place(n, -1.88, 2.1)
bird.root.rotation.y = 2.25
villager.root.rotation.y = 3.55
const shadows = [shadow(scene, 0.57), shadow(scene, 1.12), shadow(scene, 0.56)]
const coins = coinsAt.map(([x, z]) => {
  const m = coin(scene)
  place(m.position, x, z)
  m.userData.base = m.position.y
  return m
})
let riding = false,
  velocity = 0,
  height = 0,
  step = 0,
  time = 0,
  collected = 0,
  vehicle = null,
  until = 0
const dist = (v) => Math.hypot(p.x - v.x, p.z - v.z)
function say(s) {
  el('toast').textContent = s
  until = time + (s.length > 55 ? 6 : 3.3)
}
const cars = [
  car(scene, -3.16, 7.1, -0.27, 0x009dd7),
  car(scene, -3, 67, 0, 0xff5b18),
  car(scene, 21, 2, Math.PI / 2, 0x974dde, 1),
  ...places
    .slice(1)
    .map(([, x, z], i) =>
      car(
        scene,
        x - 5.6,
        z + 15,
        0,
        [0xe13744, 0xffb12e, 0x0f939e, 0xe4efea, 0x3290dc, 0x763df3][i],
        1 + (i % 2),
      ),
    ),
]
let mode = 0
const modes = ['Auto', 'Performance', 'High']
el('graphics').onclick = () => {
  mode = (mode + 1) % modes.length
  el('graphics').querySelector('b').textContent = modes[mode]
  renderer.shadowMap.enabled = mode !== 1
  titleDirty = true
  quality = [1, 0.72, 1.15][mode]
  resize()
}
el('play').disabled = false
el('play').textContent = 'Play'
let saved = null
try {
  const data = JSON.parse(localStorage.getItem('island.signal'))
  if (
    data &&
    Number.isInteger(data.stage) &&
    data.stage > 0 &&
    data.stage <= 17 &&
    radius(data.x, data.z) < 371 &&
    Array.isArray(data.coins)
  ) {
    saved = data
    place(p, saved.x, saved.z)
    coins.forEach((m, i) => {
      if (saved.coins[i]) {
        m.visible = false
        collected++
      }
    })
    el('count').textContent = collected
    el('play').textContent = 'Continue'
  }
} catch {}
const missions = tasks(scene, say, n, coins, cars, c, saved)
atlas(p, missions, cars, c)
el('center').onclick = () => {
  view.follow = true
  if (vehicle) view.yaw = vehicle.root.rotation.y
}
el('restart').hidden = !saved
el('restart').onclick = () => el('restartDialog').showModal()
el('cancelReset').onclick = () => el('restartDialog').close()
el('confirmReset').onclick = () => {
  try {
    localStorage.removeItem('island.signal')
  } catch {}
  location.reload()
}
el('back').addEventListener('click', () => (el('restart').hidden = false))
const nearby = () => cars.find((m) => dist(m.position) < 3.45)
function verb() {
  if (vehicle) return 'Exit'
  if (riding) return 'Get off'
  if (dist(n) < 2.8 && (!nearby() || dist(n) <= dist(nearby().position)))
    return 'Talk'
  if (dist(c) < 3.2 && (!nearby() || dist(c) < dist(nearby().position)))
    return 'Ride'
  if (nearby()) return 'Drive'

  return 'Action'
}
function canStand(x, z) {
  if (radius(x, z) > (vehicle ? 366 : 370)) return false
  if (vehicle && ground(x, z) > 7) return false
  if (
    cars.some(
      (m) =>
        m !== vehicle &&
        Math.hypot(x - m.position.x, z - m.position.z) < (vehicle ? 3.6 : 1.45),
    )
  )
    return false
  return !obstacles.some((o) => {
    const r = (o.model ? 3.1 : o.r) + (vehicle ? 1.45 : 0.42)
    return (o.x - x) ** 2 + (o.z - z) ** 2 < r * r
  })
}
function action() {
  if (height > 0) return
  switch (verb()) {
    case 'Talk':
      missions.talk(collected)
      break
    case 'Drive':
      vehicle = nearby()
      hero.root.visible = false
      p.copy(vehicle.position)
      view.follow = true
      view.yaw = vehicle.root.rotation.y
      document.body.classList.add('driving')
      say(vehicle.name + ' · Hold Go, then Boost')
      break
    case 'Exit': {
      const old = vehicle
      vehicle = null
      for (const radius of [2.55, 3.5, 5]) {
        for (let i = 0; i < 16; i++) {
          const a = old.root.rotation.y + (i * Math.PI) / 8,
            x = p.x + Math.cos(a) * radius,
            z = p.z - Math.sin(a) * radius
          if (!canStand(x, z)) continue
          old.speed = 0
          place(p, x, z)
          hero.root.visible = true
          document.body.classList.remove('driving')
          return
        }
      }
      vehicle = old
      say('Park in a more open spot.')
      break
    }
    case 'Ride':
      riding = true
      p.copy(c)
      hero.root.rotation.y = bird.root.rotation.y
      say('You’re riding the giant chicken!')
      break
    case 'Get off':
      for (let i = 0; i < 12; i++) {
        const a = view.yaw + (i * Math.PI) / 6,
          x = p.x + 1.9 * Math.cos(a),
          z = p.z - 1.9 * Math.sin(a)
        if (canStand(x, z)) {
          place(p, x, z)
          riding = false
          return
        }
      }
      say('Find an open spot to dismount.')
      break
    default:
      say('Move closer to a car, villager or chicken.')
  }
}
controls(() => {
  if (!vehicle && height === 0) velocity = riding ? 10 : 8
}, action)
function update(dt) {
  const [u, v] = movement(),
    force = Math.min(1, Math.hypot(u, v))
  if (vehicle) {
    drive(vehicle, dt, u, v, canStand)
    p.copy(vehicle.position)
  } else {
    // Ground-plane camera basis: screen right and camera forward.
    const dx = u * Math.cos(view.yaw) - v * Math.sin(view.yaw)
    const dz = -u * Math.sin(view.yaw) - v * Math.cos(view.yaw)
    const angle = Math.atan2(-dx, -dz)
    const speed =
      force < 0.09 ? 0 : (force > 0.7 ? 6.4 : 3.1) * (riding ? 1.85 : 1)
    if (speed) {
      const x = p.x - Math.sin(angle) * speed * dt,
        z = p.z - Math.cos(angle) * speed * dt
      if (canStand(x, p.z)) p.x = x
      if (canStand(p.x, z)) p.z = z
      hero.root.rotation.y = angle
      step += dt * (speed > 5 ? 13 : 8)
    }
    velocity -= 20 * dt
    height = Math.max(0, height + velocity * dt)
    if (!height) velocity = 0
    p.y = ground(p.x, p.z) + height
    const swing = height ? 0.46 : speed ? Math.sin(step) * 0.79 : 0
    if (riding) {
      c.copy(p)
      bird.root.rotation.y = hero.root.rotation.y
      p.y += 1.91 + Math.abs(swing) * 0.12
    }
    hero.walk(swing, riding)
    bird.walk(riding ? swing : 0)
  }
  bird.body.rotation.x = Math.sin(time * 2) * 0.035
  villager.walk(Math.sin(time * 2) * 0.09)
  shadows[0].visible = !riding && !vehicle
  ;[p, c, n].forEach((pos, i) =>
    shadows[i].position.set(pos.x, ground(pos.x, pos.z) + 0.16, pos.z),
  )
  coins.forEach((m, i) => {
    if (!m.visible) return
    m.rotation.y = time * 2 + i
    m.position.y = m.userData.base + 1.03 + 0.14 * Math.sin(time * 3 + i)
    if (dist(m.position) < 1.5 && height < 1.75) {
      m.visible = false
      el('count').textContent = ++collected
      if (collected === 20) say('All 20 coins found!')
    }
  })
  const night = clock(dt, p, vehicle)
  life.update(dt, time, p)
  for (const m of cars) m.root.visible = m.shade.visible = dist(m.position) < 85
  missions.update(p, collected, vehicle, riding, time, height > 0.34, night)
}
const ticks = el('ticks'),
  marker = el('marker')
for (let i = -4; i <= 36; i++) {
  const t = document.createElement('div')
  t.textContent =
    i % 4
      ? '·'
      : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][((i + 32) / 4) % 8]
  ticks.append(t)
}
const houses = obstacles.filter((o) => o.model)
const target = new T.Vector3(),
  mark = new T.Vector3()
function draw() {
  const { yaw, pitch } = view,
    range = vehicle ? 8.4 : riding ? 9.6 : 5.65
  target.copy(p)
  target.y += riding ? 0.15 : 1.32
  // Lift past slopes and hide any hut between the player and camera.
  const dx = Math.sin(yaw) * Math.cos(pitch),
    dz = Math.cos(yaw) * Math.cos(pitch)
  let slope = Math.sin(pitch)
  for (const o of houses) o.model.visible = true
  for (let i = 1; i <= 24; i++) {
    const d = (range * i) / 24,
      x = target.x + d * dx,
      z = target.z + d * dz
    slope = Math.max(slope, (ground(x, z) + 0.48 - target.y) / d)
    for (const o of houses) {
      if (
        Math.hypot(x - o.x, z - o.z) < 3.48 &&
        target.y + slope * d < o.model.position.y + 12.6
      )
        o.model.visible = false
    }
  }
  camera.position.set(
    target.x + dx * range,
    target.y + slope * range,
    target.z + dz * range,
  )
  camera.lookAt(target)
  camera.updateMatrixWorld()
  sky.position.copy(camera.position)
  const goal = missions.goal
  marker.hidden = true
  if (goal) {
    const [x, z] = goal
    mark
      .set(x, ground(x, z) + 2.7 + 0.12 * Math.sin(time * 3), z)
      .project(camera)
    marker.hidden =
      mark.z > 1 ||
      mark.z < -1 ||
      Math.abs(mark.x) > 1 ||
      mark.y > 0.63 ||
      mark.y < -0.84 ||
      Math.hypot(x - p.x, z - p.z) > 35
    marker.style.left = (mark.x + 1) * 50 + '%'
    marker.style.top = (1 - mark.y) * 50 + '%'
  }
  const command = verb()
  if (el('verb').textContent !== command) el('verb').textContent = command
  ticks.style.transform =
    'translateX(' +
    (-9 - (((((-yaw * 16) / Math.PI) % 32) + 32) % 32) * 2) +
    'em)'
  if (until && time > until) {
    el('toast').textContent = ''
    until = 0
  }
  showScenery(p.x, p.z, mode === 1 ? 43 : mode === 2 ? 104 : 70)
  if (vehicle) {
    const speed = Math.round(Math.abs(vehicle.speed) * 3.6).toString()
    if (el('speed').textContent !== speed) el('speed').textContent = speed
  }
  showRegions(p.x, p.z, mode === 1 ? 80 : 130, camera.position)
  sky.userData.show(p.x, p.z)
  light(p.x, p.z)
  renderer.render(scene, camera)
}
// Frame the parked coupe as a live title screen. Render once while idle.
const showroom = cars[1].root.clone(),
  showShade = cars[1].shade.clone()
showroom.visible = showShade.visible = false
scene.add(showroom, showShade)
const titleCamera = new T.PerspectiveCamera(44, 1, 0.08, 240)
let titleDirty = true
window.addEventListener('resize', () => (titleDirty = true))
new MutationObserver(() => (titleDirty = true)).observe(document.body, {
  attributes: true,
  attributeFilter: ['class'],
})
function title() {
  const focus = new T.Vector3(-3, ground(-3, 67) + 0.095, 67)
  const hidden = [
    ...coins,
    hero.root,
    bird.root,
    ...shadows,
    ...cars.flatMap((c) => [c.root, c.shade]),
  ].filter((m) => m.visible)
  for (const m of hidden) m.visible = false
  showroom.visible = true
  showShade.visible = true
  titleCamera.aspect = innerWidth / innerHeight
  titleCamera.setViewOffset(
    innerWidth,
    innerHeight,
    -innerWidth * 0.175,
    0,
    innerWidth,
    innerHeight,
  )
  titleCamera.position
    .copy(focus)
    .add(
      new T.Vector3(3.72, 1.57, -4.15).multiplyScalar(
        Math.max(1, 2 / titleCamera.aspect),
      ),
    )
  titleCamera.lookAt(focus.x, focus.y + 1.145, focus.z)
  sky.position.copy(titleCamera.position)
  for (const o of houses) o.model.visible = true
  showScenery(focus.x, focus.z, 60)
  life.clear()
  sky.userData.show(focus.x, focus.z)
  showRegions(focus.x, focus.z, 70)
  light(focus.x, focus.z, true)
  renderer.render(scene, titleCamera)
  showroom.visible = showShade.visible = false
  for (const m of hidden) m.visible = true
  titleDirty = false
}
let last = performance.now()
function frame(now) {
  requestAnimationFrame(frame)
  const elapsed = Math.min(0.25, Math.max(0, (now - last) / 1000)),
    dt = Math.min(0.055, elapsed)
  last = now
  if (paused() || document.hidden) return
  if (document.body.classList.contains('home')) {
    if (titleDirty) title()
    return
  }
  // Adapt the drawing buffer only after sustained frame pressure.
  sampleTime += elapsed
  if (++frames >= 80) {
    const fps = frames / sampleTime
    const next =
      fps < 29
        ? Math.max(0.65, quality - 0.12)
        : fps > 53
          ? Math.min(1, quality + 0.06)
          : quality
    if (!mode && next !== quality) {
      quality = next
      resize()
    }
    sampleTime = frames = 0
  }
  time += elapsed
  update(dt)
  draw()
}
requestAnimationFrame(frame)
