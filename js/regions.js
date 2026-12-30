import { litWindows, streetlights } from './lights.js'
import { T, group, part, bake } from './shapes.js'
import { places, cities, routes, jungleSites } from './geography.js'
import { ground, rand, radius, roadDistance } from './land.js'
import { obstacles } from './village.js'
import { texture } from './surfaces.js'

function motorway(scene, [a, b, x, z]) {
  const length = Math.hypot(x - a, z - b),
    road = group(scene, (x + a) / 2, 1.353, (z + b) / 2)
  const horizontal = b === z
  if (horizontal) road.rotation.y = Math.PI / 2
  const h = horizontal ? 0.014 : 0
  part(road, 'box', 0x545661, 0, h, 0, 16, 0.05, length)
  for (const s of [-1, 1]) {
    part(road, 'box', 0xf9ba55, s * 0.14, h + 0.028, 0, 0.12, 0.005, length)
    part(road, 'box', 0xfff8cc, s * 7.5, h + 0.028, 0, 0.16, 0.005, length)
    part(road, 'box', 0xc1b9ab, s * 8.66, h, 0, 1.34, 0.11, length)
    for (let d = -length / 2 + 4; d < length / 2; d += 8)
      part(road, 'box', 0xf4f1dd, s * 3.82, h + 0.028, d, 0.14, 0.005, 3.8)
  }
  texture(bake(road).children[0], 'road', 5)
}
// Reuse facade geometry and batch each district's windows into the same mesh.
function model(index) {
  const g = new T.Group(),
    wall = [0xb4d6dd, 0xffd09d, 0xe6eee7, 0x8398af][index % 4]
  if (index < 4) {
    const height = 12 + index * 6
    part(g, 'box', wall, 0, height / 2, 0, 8, height, 8)
    part(g, 'box', 0x43647b, 0, height + 0.7, 0, 5, 1.5, 4)
    for (let i = 0; i < height; i += 3) {
      for (let s of [-1, 1]) {
        part(g, 'box', 0x26475e, s * 4, i + 1.48, 0, 0.17, 2.1, 7.5)
        part(g, 'box', 0x26475e, 0, i + 1.48, s * 4, 7.5, 2.1, 0.17)
        for (let k = -3; k <= 3; k += 1.5)
          if (rand() < 0.35) {
            part(g, 'box', 0xffd081, k, i + 1.6, s * 4.1, 1.32, 1.75, 0.06)
            part(g, 'box', 0xffd081, s * 4.1, i + 1.6, k, 0.06, 1.75, 1.32)
          }
      }
    }
    for (const s of [-1, 1])
      for (const k of [-2, 0, 2]) {
        part(g, 'box', wall, s * 4.16, height / 2, k, 0.13, height, 0.12)
        part(g, 'box', wall, k, height / 2, s * 4.16, 0.12, height, 0.13)
      }
  } else {
    part(g, 'box', wall, 0, 1.68, 0, 6, 3.4, 5)
    part(
      g,
      'cone',
      [0xb95e43, 0x237679, 0xcd8044, 0x75435b][index - 4],
      0,
      4.39,
      0,
      9,
      2.2,
      7.9,
    )
    part(g, 'box', 0x63402b, 0, 1.16, 2.56, 1.28, 2.33, 0.18)
    for (const s of [-1, 1]) {
      part(g, 'box', 0x264057, s * 1.95, 1.7, 2.55, 1.28, 1.43, 0.15)
      part(g, 'box', 0xffd9a1, s * 1.95, 1.7, 2.64, 1.09, 1.22, 0.06)
      part(g, 'box', 0x513b2c, s * 1.95, 1.7, 2.68, 0.08, 1.33, 0.06)
    }
  }
  const mesh = texture(bake(g).children[0], 'wall', 4)
  litWindows(mesh.material)
  mesh.castShadow = true
  return mesh
}
export function regions(scene) {
  const lamps = streetlights(scene)
  const blocks = [],
    woods = []
  routes.forEach((route, i) => {
    // Sol Mar's original lanes join the new roads at the racetrack.
    if (!i) {
      motorway(scene, [-192, 0, -42, 0])
      motorway(scene, [42, 0, 192, 0])
    } else motorway(scene, i === 5 ? [0, -42, 0, -524] : route)
  })
  const templates = Array.from({ length: 8 }, (_, i) => model(i))
  for (const [name, x, z] of places.slice(1)) {
    const city = cities.some((t) => t[0] === name)
    const max = city ? 5 : 3
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        for (let i = 0; i < max; i++)
          for (let j = 0; j < max; j++) {
            if (
              (i > 0 && j > 0 && (!city || (i !== 2 && j !== 2))) ||
              rand() < 0.12
            )
              continue
            const a = x + s * (15 + i * 12),
              b = z + t * (15 + j * 12)
            if (radius(a, b) > 353 || ground(a, b) > 2) continue
            const m = templates[(city ? 0 : 4) + Math.floor(rand() * 4)].clone()
            m.position.set(a, 1.26, b)
            m.rotation.y = i === 0 ? (-s * Math.PI) / 2 : t > 0 ? Math.PI : 0
            scene.add(m)
            blocks.push(m)
            obstacles.push({ x: a, z: b, r: city ? 4.6 : 3.45, block: m })
          }
      }
  }
  // Instanced trunks and crowns share buffers within each 48 m forest cell.
  const cells = new Map()
  for (let i = 0; i < 4700; i++) {
    const x = i < 1100 ? -181 + rand() * 167 : rand() * 720 - 360
    const z = i < 1100 ? -303 + rand() * 124 : rand() * 680 - 630
    if (
      radius(x, z) > 354 ||
      roadDistance(x, z) < 10 ||
      Math.hypot(x, z) < 96 ||
      ground(x, z) > 25 ||
      places.some(([, a, b]) => Math.abs(x - a) < 67 && Math.abs(z - b) < 67) ||
      jungleSites.some(([a, b]) => Math.hypot(a - x, b - z) < 5)
    )
      continue
    const key = Math.floor(x / 48) * 100 + Math.floor(z / 48)
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key).push([x, ground(x, z), z, 0.68 + rand() * 0.87])
  }
  const tree = new T.Group()
  part(tree, 'trunk', 0x754332, 0, 2.2, 0, 0.54, 5.7, 0.54)
  part(tree, 'gem', 0x286442, 0, 4.4, 0, 5.6, 5.1, 5.1)
  part(tree, 'gem', 0x5b933f, 0.6, 6, 0.4, 4.45, 3.8, 4.1)
  const source = bake(tree).children[0],
    dummy = new T.Object3D()
  source.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\n if(gl_FragCoord.w>.45)discard;',
    )
  }
  for (const entries of cells.values()) {
    const m = new T.InstancedMesh(
      source.geometry,
      source.material,
      entries.length,
    )
    entries.forEach(([x, y, z, s], i) => {
      dummy.position.set(x, y, z)
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.computeBoundingSphere()
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    woods.push(m)
  }
  return (x, z, range, camera) => {
    lamps(x, z)
    for (const m of blocks) {
      const a = m.position.x - x,
        b = m.position.z - z
      m.visible = a * a + b * b < range * range
      if (camera && a * a + b * b < 225) {
        const dx = camera.x - x,
          dz = camera.z - z
        const t = Math.min(
          1,
          Math.max(0, (a * dx + b * dz) / (dx * dx + dz * dz || 1)),
        )
        if (Math.hypot(a - t * dx, b - t * dz) < 5) m.visible = false
      }
    }
    for (const m of woods) {
      const { center, radius } = m.boundingSphere
      m.visible =
        (center.x - x) ** 2 + (center.z - z) ** 2 < (range * 0.82 + radius) ** 2
    }
  }
}
