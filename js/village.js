import { group, part, bake } from './shapes.js'
import { ground, rand, radius } from './land.js'
export const obstacles = []
export const coinsAt = [
  [1.42, 7],
  [1.84, 4],
  [2, 1],
  [2, -4],
  [3, -9],
  [0, -16],
  [-8, -21],
  [-19, -14],
  [-25, -6],
  [-17, 4],
  [-22, 12],
  [-12, 22],
  [-3, 26],
  [8, 25],
  [16, 17],
  [18, 4],
  [25, -3],
  [22, -14],
  [14, -22],
  [6, -25],
]
export function village(scene) {
  const sectors = new Map()
  function place(x, z, r) {
    if (r) obstacles.push({ x, z, r })
    const key = Math.floor(x / 18) + 10 * Math.floor(z / 18)
    if (!sectors.has(key)) sectors.set(key, group(scene))
    return group(sectors.get(key), x, ground(x, z), z)
  }
  function hut(x, z, yaw, roof) {
    const h = place(x, z, 2.8)
    h.rotation.y = yaw
    scene.attach(h)
    obstacles.at(-1).model = h
    const wood = 0x84442b
    part(h, 'box', 0xffe2aa, 0, 1.35, 0, 5, 3.7, 4)
    for (const s of [-1, 1]) {
      part(h, 'box', roof, 1.5 * s, 4, 0, 3.9, 0.38, 5.4).rotation.z = -s * 0.58
      part(h, 'box', wood, s * 2.36, 1.55, 2, 0.26, 3.3, 0.26)
      part(h, 'box', wood, s * 1.55, 1.62, 2, 0.99, 1.28, 0.18)
      part(h, 'box', 0x5ed9e9, s * 1.55, 1.63, 2.1, 0.75, 0.95, 0.1)
      part(h, 'box', wood, s * 1.55, 1.63, 2.2, 0.1, 1, 0.1)
      part(h, 'box', wood, s * 1.55, 1.63, 2.2, 0.88, 0.1, 0.1)
    }
    for (let i = 0; i < 9; i++)
      part(h, 'box', 0xffcf83, 0, 3.2 + i * 0.2, 0, 5 - i * 0.55, 0.22, 4)
    part(h, 'box', wood, 0, 3, 2, 5.5, 0.24, 0.26)
    part(h, 'box', wood, 0, 1, 2, 1.42, 2.25, 0.24)
    part(h, 'box', 0x177d84, 0, 1, 2.13, 1.15, 2, 0.1)
    part(h, 'ball', 0xffce39, 0.36, 1, 2.24, 0.2, 0.2, 0.2)
    part(h, 'box', 0xffe6bf, 1.6, 4.45, -0.6, 0.75, 1.8, 0.72)
    part(h, 'box', wood, 1.6, 5.35, -0.6, 0.96, 0.3, 0.91)
  }
  hut(-6, 0, 0.45, 0xff532a)
  hut(-2, -10, 0.1, 0xff9221)
  hut(9, -6, -0.56, 0x109aac)
  for (const o of obstacles) if (o.model) bake(o.model)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = side * (5 + i * 1.2),
        z = 5
      part(place(x, z), 'box', 0xb86832, 0, 0.52, 0, 0.22, 1.3, 0.22)
      if (i < 5)
        for (const y of [0.4, 0.88])
          part(place(x, z), 'box', 0xe39848, side * 0.6, y, 0, 1.3, 0.16, 0.15)
    }
  }
  for (let i = 0; i <= 16; i++) {
    const x = i * 0.66 - 5,
      y = 3.85 + 0.033 * x * x
    part(place(x, -4), 'box', 0x773a2a, 0, y, 0, 0.72, 0.05, 0.06).rotation.z =
      0.066 * x
    part(
      place(x, -4),
      'cone',
      [0xff4147, 0xffd02b, 0x00bbbd][i % 3],
      0,
      y - 0.33,
      0,
      0.54,
      0.68,
      0.1,
    ).rotation.z = Math.PI
  }
  for (const x of [-5, 5.6])
    part(place(x, -4), 'tube', 0x753c21, 0, 2.4, 0, 0.14, 5, 0.14)
  function tree(x, z, palm) {
    const t = place(x, z, 0.48),
      s = 0.77 + rand() * 0.5
    t.scale.setScalar(s)
    part(t, 'tube', 0x975032, 0, 2, 0, 0.51, 4.3, 0.51)
    if (palm) {
      for (let i = 0; i < 9; i++) {
        const frond = group(t, 0, 4.3, 0)
        frond.rotation.y = i * 2.4
        part(
          frond,
          'gem',
          i % 2 ? 0x20ad59 : 0x65cd35,
          1.16,
          i % 2 ? 0.32 : -0.45,
          0,
          3.65,
          0.59,
          1.56,
        ).rotation.z = i % 2 ? 0.28 : -0.47
      }
      for (let i = -1; i < 2; i++)
        part(t, 'ball', 0x9a4821, i * 0.34, 3.95, 0.34, 0.65, 0.72, 0.65)
    } else {
      part(t, 'ball', 0x27944c, 0, 3.4, 0, 3.9, 3.7, 3.9)
      part(t, 'ball', 0x68c735, 0.44, 4.65, 0, 3.2, 3, 3.2)
    }
  }
  tree(-7, 6, true)
  tree(7.6, 5, true)
  tree(4, -9, true)
  for (let i = 0; i < 126; i++) {
    const x = rand() * 72 - 36,
      z = rand() * 72 - 36
    if (
      radius(x, z) > 37 ||
      (Math.abs(x) < 11 && z > -14 && z < 19) ||
      coinsAt.some(([a, b]) => Math.hypot(x - a, z - b) < 2) ||
      obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + 2)
    )
      continue
    tree(x, z, radius(x, z) > 28 || rand() < 0.23)
  }
  for (let i = 0; i < 1150; i++) {
    const x = rand() * 68 - 34,
      z = rand() * 68 - 34
    if (
      radius(x, z) > 34 ||
      (Math.abs(x) < 2.1 && z > -10 && z < 21)
    )
      continue
    const tuft = place(x, z)
    for (let j = -1; j <= 1; j++)
      part(
        tuft,
        'blade',
        j ? 0x56af29 : 0x378d38,
        j * 0.1,
        0.13,
        0,
        0.16,
        0.3 + rand() * 0.3,
        0.11,
      ).rotation.z = -j * 0.52
    if (i % 4 === 0)
      part(
        tuft,
        'gem',
        [0xffeb45, 0xffffff, 0xff5961][i % 3],
        0,
        0.36,
        0,
        0.32,
        0.24,
        0.32,
      )
  }
  for (const sector of sectors.values()) bake(sector)
}
