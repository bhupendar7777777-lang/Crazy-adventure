import { T } from './shapes.js'
import { terrain, ground, radius } from './land.js'
import { village, obstacles, coinsAt } from './village.js'
import { person, chicken, coin, shadow } from './actors.js'
import { el, view, controls, movement, paused } from './input.js'

const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.08, 240)
const renderer = new T.WebGLRenderer({ canvas: el('world'), antialias: true })
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.6,
      Math.sqrt(1450000 / (innerWidth * innerHeight)),
    ),
  )
  renderer.setSize(innerWidth, innerHeight, false)
}
window.onresize = resize
resize()
scene.add(new T.HemisphereLight(0xfffaff, 0xffdfd1, 1.95))
const sun = new T.DirectionalLight(0xfff5dd, 2.05)
sun.position.set(-7, 12, 5)
scene.add(sun)
village(scene)
const sky = terrain(scene, obstacles)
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
place(c, 3.65, 6.7)
place(n, -2.4, 5.4)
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
  stage = 0,
  until = 0
const dist = (v) => Math.hypot(p.x - v.x, p.z - v.z)
function say(s) {
  el('toast').textContent = s
  until = time + 3.3
}
function verb() {
  if (riding) return 'Get off'
  if (dist(n) < 3) return 'Talk'
  if (dist(c) < 3.2) return 'Ride'
  return 'Action'
}
function canStand(x, z) {
  const fence =
    Math.abs(z - 5) < 0.38 && Math.abs(x) > 4.6 && Math.abs(x) < 11.35
  return (
    (!fence || height > 1.18) &&
    radius(x, z) < 39.6 &&
    !obstacles.some((o) =>
      o.r > 2
        ? Math.hypot(x - o.x, z - o.z) < 3.54
        : Math.hypot(x - o.x, z - o.z) < o.r + 0.42,
    )
  )
}
function action() {
  if (height > 0) return
  switch (verb()) {
    case 'Talk':
      if (stage === 2) return say('Thanks for finding my coins!')
      if (!stage) {
        stage = 1
        say('I lost 5 gold coins! Bring them back to me.')
      } else if (collected >= 5) {
        stage = 2
        say('Quest complete! Thanks, explorer!')
      } else say('Keep looking! You need ' + (5 - collected) + ' more.')
      break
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
      say('Move closer to the villager or chicken.')
  }
}
controls(() => {
  if (height === 0) velocity = riding ? 10 : 8
}, action)
function update(dt) {
  const [u, v] = movement(),
    force = Math.min(1, Math.hypot(u, v))
  const angle = view.yaw + Math.atan2(-u, v)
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
  bird.body.rotation.x = Math.sin(time * 2) * 0.035
  villager.walk(Math.sin(time * 2) * 0.09)
  shadows[0].visible = !riding
  ;[p, c, n].forEach((pos, i) =>
    shadows[i].position.set(pos.x, ground(pos.x, pos.z) + 0.064, pos.z),
  )
  coins.forEach((m, i) => {
    if (!m.visible) return
    m.rotation.y = time * 2 + i
    m.position.y = m.userData.base + 1.03 + 0.14 * Math.sin(time * 3 + i)
    if (dist(m.position) < 1.5 && height < 1.75) {
      m.visible = false
      el('count').textContent = ++collected
      if (collected === 20) say('All 20 coins found!')
      else if (collected === 5 && stage === 1)
        say('Five coins! Return to the villager.')
    }
  })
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
    range = riding ? 9.6 : 7.25
  target.copy(p)
  target.y += riding ? 0.15 : 1.46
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
        target.y + slope * d < o.model.position.y + 5.6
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
  mark.copy(n)
  mark.y += 2.65 + 0.09 * Math.sin(time * 3)
  mark.project(camera)
  marker.hidden =
    stage === 2 || mark.z > 1 || mark.z < -1 || Math.abs(mark.x) > 1
  marker.style.left = (mark.x + 1) * 50 + '%'
  marker.style.top = (1 - mark.y) * 50 + '%'
  el('quest').textContent = [
    'Talk to the villager',
    collected >= 5
      ? 'Return to the villager'
      : 'Find coins · ' + collected + ' / 5',
    'Quest complete',
  ][stage]
  el('verb').textContent = verb()
  ticks.style.transform =
    'translateX(' +
    (-9 - (((((-yaw * 16) / Math.PI) % 32) + 32) % 32) * 2) +
    'em)'
  if (time > until) el('toast').textContent = ''
  renderer.render(scene, camera)
}
let last = performance.now()
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.055, (now - last) / 1000)
  last = now
  if (paused()) return
  time += dt
  update(dt)
  draw()
}
requestAnimationFrame(frame)
