import { peaks, highway } from './geography.js'
import { texture, skyDome } from './surfaces.js'
import { T, group, part, bake } from './shapes.js'
let seed = 92
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
export const radius = (x, z) =>
  Math.hypot(x, z + 280) + 2 * Math.sin(x * 0.25) + 1.5 * Math.cos(z * 0.36)
export const roadDistance = (x, z) =>
  Math.min(
    highway(x, z),
    Math.abs(Math.hypot(x, z) - 45),
    z >= -45 && z <= 76 ? Math.abs(x) : Infinity,
    Math.abs(x) <= 45 ? Math.abs(z) : Infinity,
  )
export function ground(x, z) {
  const hill = (a, b, w) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / w)
  const r = radius(x, z)
  if (r > 355) return 1.3 + Math.min(0, 368 - r) * 0.32
  if (roadDistance(x, z) < 9) return 1.3
  let elevation = 0
  for (const [a, b, h, w] of peaks) elevation += h * hill(a, b, w)
  if (z > -130)
    elevation +=
      23 * hill(-17, -65, 168) +
      17 * hill(14, -68, 145) +
      13 * hill(-37, -58, 112) +
      7 * hill(62, -24, 224) +
      5 * hill(27, 26, 120) +
      4 * hill(-62, 16, 183)
  if (z < -95)
    elevation += Math.max(0, Math.sin(x * 0.043) * Math.sin(z * 0.049) * 5)
  const fade = Math.min(
    1,
    Math.max(0, (355 - r) / 18),
    Math.max(0, (roadDistance(x, z) - 10) / 16),
  )
  return 1.3 + elevation * fade
}
export function terrain(scene, obstacles) {
  scene.fog = new T.FogExp2(0xf3d8be, 0.011)
  const sky = skyDome()
  scene.add(sky)
  // Each patch shares its border positions with its neighbours.
  const patches = []
  const color = new T.Color()
  for (let u = -384; u < 384; u += 48)
    for (let v = -672; v < 96; v += 48) {
      if (radius(u + 24, v + 24) > 410) continue
      const step = 3,
        size = 48 / step
      const verts = [],
        colors = [],
        indices = []
      for (let i = 0; i <= size; i++)
        for (let j = 0; j <= size; j++) {
          const x = u + i * step,
            z = v + j * step,
            y = ground(x, z),
            r = radius(x, z)
          color.set(
            y > 28
              ? 0xf4fbff
              : y > 11
                ? 0x918b82
                : r > 358 || z > 70
                  ? 0xffda94
                  : x < -45 && z > -310
                    ? 0x518444
                    : 0x95b957,
          )
          color.multiplyScalar(0.94 + 0.06 * Math.cos(x * 4 + z * 3))
          verts.push(x, y, z)
          colors.push(color.r, color.g, color.b)
          const k = i * (size + 1) + j
          if (i < size && j < size)
            indices.push(
              k,
              k + 1,
              k + size + 1,
              k + 1,
              k + size + 2,
              k + size + 1,
            )
        }
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      const m = texture(
        new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })),
        'land',
        5,
      )
      scene.add(m)
      patches.push({ m, x: u + 24, z: v + 24 })
    }
  sky.userData.show = (x, z) => {
    for (const a of patches)
      a.m.visible = (x - a.x) ** 2 + (z - a.z) ** 2 < 207 ** 2
  }
  const sea = group(scene)
  part(sea, 'box', 0x17699c, 0, -0.1, -280, 1200, 0.2, 1200)
  part(sea, 'tube', 0x25b7bd, 0, -0.04, -280, 803, 0.11, 803)
  for (let i = 0; i < 550; i++) {
    const a = rand() * 6.28,
      r = 371 + rand() * 40
    part(
      sea,
      'box',
      0xbcffff,
      Math.cos(a) * r,
      0.03,
      Math.sin(a) * r - 280,
      0.3 + rand() * 2,
      0.015,
      0.12,
    )
  }
  bake(sea)
  texture(sea.children[0], 'grain', 8)
  const clouds = group(sky)
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      r = 84 + rand() * 34,
      y = 10 + rand() * 13
    for (let j = -2; j <= 2; j++)
      part(
        clouds,
        'cloud',
        0xfce7ce,
        r * Math.sin(a) + j * 3,
        y,
        r * Math.cos(a),
        9,
        8 - Math.abs(j) * 2,
        7,
      )
  }
  bake(clouds)
  return sky
}
