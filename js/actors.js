import { group, part, bake, T } from './shapes.js'
export function person(scene, npc = false) {
  const root = group(scene),
    body = group(root),
    limbs = []
  const skin = 0xffb075,
    hair = 0x482333,
    shirt = npc ? 0x04afb1 : 0xff4926,
    hat = npc ? 0xffc049 : 0xfa3026
  part(body, 'rounded', shirt, 0, 0.88, 0, 0.72, 0.7, 0.48)
  part(body, 'box', 0x244175, 0, 0.57, 0, 0.68, 0.23, 0.45)
  part(body, 'rounded', skin, 0, 1.48, 0, 0.82, 0.73, 0.73)
  part(body, 'box', hair, 0, 1.56, 0.25, 0.91, 0.61, 0.39)
  for (const s of [-1, 1]) {
    part(body, 'box', hair, s * 0.392, 1.69, 0, 0.14, 0.35, 0.77)
    part(body, 'rounded', skin, s * 0.45, 1.43, 0, 0.12, 0.2, 0.2)
    part(body, 'box', hair, s * 0.18, 1.47, -0.37, 0.079, 0.135, 0.035)
    part(body, 'box', 0x743723, s * 0.24, 0.93, 0.25, 0.1, 0.55, 0.11)
    const leg = group(root, s * 0.19, 0.58, 0),
      arm = group(root, s * 0.46, 1.13, 0)
    part(leg, 'box', 0x284778, 0, -0.22, 0, 0.29, 0.45, 0.35)
    part(leg, 'rounded', hair, 0, -0.47, -0.045, 0.33, 0.23, 0.48)
    part(arm, 'box', shirt, 0, -0.12, 0, 0.23, 0.33, 0.42)
    part(arm, 'box', skin, 0, -0.38, 0, 0.218, 0.25, 0.34)
    limbs.push(bake(leg), bake(arm))
  }
  part(
    body,
    'tube',
    hat,
    0,
    1.85,
    npc ? 0 : -0.23,
    npc ? 1.6 : 1.06,
    0.105,
    1.12,
  )
  part(body, 'tube', hat, 0, 1.96, 0, 1.03, 0.28, 1.03)
  part(body, 'ball', hat, 0, 2.08, 0, 1.05, 0.31, 1.05)
  part(body, 'tube', npc ? 0xbf5030 : 0xffb527, 0, 1.89, 0, 1.06, 0.088, 1.06)
  if (!npc) {
    part(body, 'box', 0x723925, 0, 0.91, 0.38, 0.63, 0.63, 0.33)
    part(body, 'rounded', 0xffa62c, 0, 0.92, 0.409, 0.57, 0.55, 0.34)
    part(body, 'box', 0xcd591f, 0, 1.02, 0.58, 0.6, 0.23, 0.07)
    part(body, 'box', 0xffdc6d, 0, 0.97, 0.63, 0.12, 0.15, 0.04)
  } else root.rotation.y = Math.PI
  bake(body)
  return {
    root,
    walk(step, riding) {
      limbs.forEach(
        (m, i) =>
          (m.rotation.x = riding
            ? i % 2
              ? 0.7
              : 1.23
            : step * [1, -1, -1, 1][i]),
      )
      body.position.y = Math.abs(step) * 0.09
    },
  }
}
export function chicken(scene) {
  const root = group(scene),
    body = group(root),
    feet = []
  const white = 0xfff9e7,
    red = 0xff2926,
    gold = 0xff9810
  part(body, 'ball', white, 0, 1.32, 0, 2.2, 2.15, 2.85)
  part(body, 'ball', white, 0, 2.28, -0.91, 1.66, 1.79, 1.61)
  part(body, 'cone', gold, 0, 2.18, -1.81, 0.78, 0.96, 0.55).rotation.x =
    -Math.PI / 2
  part(body, 'ball', red, 0, 1.88, -1.6, 0.4, 0.63, 0.33)
  for (let i = -1; i <= 1; i++) {
    part(
      body,
      'ball',
      red,
      0,
      3.15 - 0.1 * Math.abs(i),
      -0.87 + i * 0.37,
      0.41,
      0.83,
      0.57,
    )
    part(
      body,
      'gem',
      white,
      i * 0.37,
      1.85,
      1.08,
      0.51,
      0.79,
      1.64,
    ).rotation.x = -0.84
  }
  for (const s of [-1, 1]) {
    part(body, 'ball', 0xffe8bb, s * 0.95, 1.32, 0.15, 0.68, 1.13, 1.72)
    part(body, 'ball', 0x281832, s * 0.54, 2.48, -1.41, 0.26, 0.33, 0.26)
    part(body, 'ball', white, s * 0.57, 2.54, -1.52, 0.102, 0.102, 0.102)
    const leg = group(root, s * 0.47, 0.67, 0)
    part(leg, 'tube', gold, 0, -0.29, 0, 0.2, 0.59, 0.2)
    for (let i = -1; i <= 1; i++)
      part(
        leg,
        'ball',
        gold,
        i * 0.14,
        -0.54,
        -0.15,
        0.23,
        0.25,
        0.78,
      ).rotation.y = -i * 0.45
    feet.push(bake(leg))
  }
  bake(body)
  return {
    root,
    body,
    walk(step) {
      feet[0].rotation.x = step
      feet[1].rotation.x = -step
      body.position.y = Math.abs(step) * 0.12
    },
  }
}
export function shadow(scene, size) {
  const m = new T.Mesh(
    new T.CircleGeometry(size, 14),
    new T.MeshBasicMaterial({
      color: 0x342540,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  )
  m.rotation.x = -Math.PI / 2
  scene.add(m)
  return m
}
export function coin(scene) {
  const g = group(scene)
  for (const [color, width, depth] of [
    [0xf29300, 0.82, 0.16],
    [0xffea31, 0.77, 0.19],
    [0xffb10a, 0.6, 0.21],
  ])
    part(g, 'tube', color, 0, 0, 0, width, depth, width).rotation.x =
      Math.PI / 2
  part(g, 'box', 0xfff67a, 0, 0, 0, 0.24, 0.34, 0.23).rotation.z = 0.55
  return bake(g)
}
