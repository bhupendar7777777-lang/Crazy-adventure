import { group, part, bake } from './shapes.js'
import { person } from './actors.js'
import { places, routes } from './geography.js'
import { ground } from './land.js'

function taxi(scene, color) {
  const g = group(scene)
  part(g, 'rounded', color, 0, 0.68, 0, 1.96, 0.88, 4.25)
  part(g, 'rounded', 0x192c41, 0, 1.28, 0.15, 1.77, 0.85, 2.65)
  part(g, 'rounded', color, 0, 1.7, 0.15, 1.68, 0.13, 2.25)
  for (const s of [-1, 1]) {
    for (const a of [-1.3, 1.3]) {
      part(g, 'tube', 0x151824, s * 0.96, 0.41, a, 0.8, 0.26, 0.8).rotation.z =
        Math.PI / 2
      part(
        g,
        'tube',
        0x9da8ad,
        s * 1.11,
        0.41,
        a,
        0.47,
        0.045,
        0.47,
      ).rotation.z = Math.PI / 2
    }
    part(g, 'box', 0xffeebe, s * 0.62, 0.78, -2.12, 0.47, 0.17, 0.06)
    part(g, 'box', 0xff3223, s * 0.62, 0.78, 2.12, 0.52, 0.15, 0.06)
  }
  return bake(g)
}
export function population(scene) {
  const people = Array.from({ length: 5 }, (_, i) =>
    person(scene, true, [0x148e92, 0xb2573d, 0xf2af3d, 0x344473, 0x8b5bab][i]),
  )
  const models = [0xe1b341, 0x169195, 0xe9dfd4, 0xd64047].map((c) =>
    taxi(scene, c),
  )
  models.forEach((m) => scene.remove(m))
  const vehicles = routes.flatMap(([x, z, a, b], i) =>
    Array.from({ length: 8 }, (_, k) => {
      const s = k % 2 ? 1 : -1,
        l = Math.hypot(a - x, b - z)
      const mesh = models[(i + k) % 4].clone()
      scene.add(mesh)
      return {
        mesh,
        x,
        z,
        dx: (a - x) / l,
        dz: (b - z) / l,
        l,
        s,
        d: (l * (k + 0.35)) / 8,
        speed: 8 + (i % 3),
      }
    }),
  )
  const walkers = places.flatMap(([, x, z], i) =>
    Array.from({ length: 8 }, (_, k) => ({
      x: x + (i ? 8.62 : 5.37) * (k % 2 ? 1 : -1),
      z,
      phase: k * 13.1,
    })),
  )
  const clear = () => {
    people.forEach((m) => (m.root.visible = false))
    vehicles.forEach((v) => (v.mesh.visible = false))
  }
  function update(dt, time, p) {
    clear()
    let count = 0
    for (const w of walkers) {
      const u = (time * 1.65 + w.phase) % 104,
        z = w.z + Math.abs(u - 52) - 26
      if (count >= people.length || Math.hypot(p.x - w.x, p.z - z) > 42)
        continue
      const m = people[count++]
      m.root.visible = true
      m.root.position.set(w.x, ground(w.x, z) + 0.12, z)
      m.root.rotation.y = u < 52 ? 0 : Math.PI
      m.walk(Math.sin(time * 8 + w.phase) * 0.55, false)
    }
    for (const v of vehicles) {
      const dx = p.x - v.a,
        dz = p.z - v.b
      const gap = (dx * v.dx + dz * v.dz) * v.s
      if (!(gap > 0 && gap < 6 && Math.abs(dx * v.dz - dz * v.dx) < 1.9))
        v.d = (v.d + v.speed * dt * v.s + v.l) % v.l
      v.a = v.x + v.dx * v.d - v.dz * v.s * 2.55
      v.b = v.z + v.dz * v.d + v.dx * v.s * 2.55
      v.range = (p.x - v.a) ** 2 + (p.z - v.b) ** 2
    }
    for (const v of vehicles) {
      if (v.range > 75 ** 2) continue
      const m = v.mesh
      m.position.set(v.a, 1.395, v.b)
      m.rotation.y = Math.atan2(-v.dx * v.s, -v.dz * v.s)
      m.visible = true
    }
  }
  return { clear, update }
}
