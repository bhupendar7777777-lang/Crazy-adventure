import { group, part, bake, T } from './shapes.js'
export function person(scene, npc = false, tint) {
  const root = group(scene),
    body = group(root),
    limbs = []
  const skin = npc ? 0x9e6042 : 0xb9754c,
    hair = 0x261e24,
    shirt = tint || (npc ? 0x198e89 : 0xd74727),
    denim = 0x243248,
    ink = 0x171f2d,
    white = 0xfff2dc
  const form = (p, c, x, y, z, w, h, d) =>
    part(p, tint ? 'cloud' : 'orb', c, x, y, z, w, h, d)
  form(body, denim, 0, 0.91, 0, 0.417, 0.317, 0.324)
  part(body, 'taper', shirt, 0, 1.224, 0, 0.55, 0.55, 0.389)
  form(body, shirt, 0, 1.46, 0, 0.535, 0.206, 0.362)
  part(body, 'disc', ink, 0, 0.958, 0, 0.417, 0.055, 0.31)
  part(body, 'disc', skin, 0, 1.57, 0, 0.182, 0.22, 0.19)
  form(body, skin, 0, 1.784, -0.02, 0.345, 0.435, 0.39)
  form(body, hair, 0, 1.858, 0.042, 0.373, 0.366, 0.368)
  form(body, skin, 0, 1.74, -0.21, 0.065, 0.085, 0.075)
  part(body, 'rounded', hair, 0, 1.681, -0.183, 0.093, 0.014, 0.014)
  form(body, npc ? 0xf7c65b : ink, 0, 1.966, 0.008, 0.411, 0.231, 0.452)
  form(
    body,
    npc ? 0xf7c65b : ink,
    0,
    1.93,
    -0.129,
    npc ? 0.65 : 0.36,
    0.044,
    npc ? 0.66 : 0.399,
  )
  if (!npc) {
    form(body, 0xa42e1f, 0, 1.466, 0.135, 0.447, 0.253, 0.272)
    part(body, 'rounded', ink, 0, 1.232, 0.23, 0.366, 0.465, 0.185)
    part(body, 'rounded', 0x3b4d60, 0, 1.16, 0.322, 0.312, 0.206, 0.067)
    part(body, 'box', 0xf4ac35, 0, 1.338, 0.33, 0.102, 0.078, 0.02)
    part(body, 'box', ink, 0, 1.25, -0.163, 0.018, 0.52, 0.039)
  }
  if (!npc) {
    for (const s of [-1, 1]) {
      part(
        body,
        'rounded',
        0xeca935,
        s * 0.119,
        1.232,
        0.34,
        0.021,
        0.39,
        0.017,
      )
      part(
        body,
        'rounded',
        0x29354c,
        s * 0.194,
        0.964,
        0.011,
        0.104,
        0.149,
        0.125,
      )
    }
    part(body, 'orb', 0xe99731, 0, 1.975, 0.232, 0.095, 0.057, 0.018)
  }
  for (const side of [-1, 1]) {
    form(body, skin, side * 0.166, 1.753, 0.003, 0.073, 0.114, 0.071)
    form(body, ink, side * 0.078, 1.81, -0.201, 0.143, 0.08, 0.043)
    part(body, 'box', ink, 0, 1.818, -0.201, 0.064, 0.018, 0.022)
    if (!npc)
      form(
        body,
        ink,
        side * 0.172,
        1.367,
        0.095,
        0.068,
        0.414,
        0.273,
      ).rotation.z = -side * 0.16
    const thigh = group(root, side * 0.106, 0.896, 0),
      shin = group(thigh, 0, -0.403, 0)
    const arm = group(body, side * 0.276, 1.46, 0),
      fore = group(arm, 0, -0.307, 0)
    form(thigh, denim, 0, -0.187, 0, 0.22, 0.579, 0.267)
    form(shin, denim, 0, -0.164, 0.004, 0.176, 0.507, 0.208)
    part(shin, 'taper', denim, 0, -0.199, 0, 0.191, 0.365, 0.196)
    part(shin, 'rounded', white, 0, -0.459, -0.053, 0.187, 0.062, 0.353)
    form(shin, ink, 0, -0.397, -0.047, 0.195, 0.162, 0.368)
    form(shin, shirt, side * 0.083, -0.393, -0.04, 0.029, 0.038, 0.175)
    arm.rotation.z = side * 0.102
    form(arm, shirt, 0, -0.132, 0, 0.177, 0.443, 0.199)
    part(arm, 'disc', white, 0, -0.229, 0, 0.167, 0.034, 0.178)
    form(fore, npc ? skin : shirt, 0, -0.104, 0, 0.138, 0.325, 0.155)
    part(fore, 'disc', ink, 0, -0.219, 0, 0.125, 0.061, 0.122)
    form(fore, skin, 0, -0.308, -0.007, 0.118, 0.192, 0.142)
    // Bake each rigid segment separately, preserving knee and elbow pivots.
    thigh.remove(shin)
    arm.remove(fore)
    body.remove(arm)
    bake(thigh).add(bake(shin))
    bake(arm).add(bake(fore))
    limbs.push({ side, thigh, shin, arm, fore })
  }
  bake(body)
  for (const l of limbs) body.add(l.arm)
  return {
    root,
    walk(step, riding) {
      for (const { side, thigh, shin, arm, fore } of limbs) {
        const stride = step * side
        thigh.rotation.x = riding ? 1.47 : stride * 0.94
        thigh.rotation.z = riding ? side * 0.65 : side * 0.042
        shin.rotation.x = riding ? -1.21 : -Math.max(0, -stride) * 0.89
        arm.rotation.x = riding ? 0.89 : -stride * 0.73
        fore.rotation.x = 0.22 + Math.abs(step) * 0.55
      }
      body.position.y = Math.abs(step) * 0.052
      body.rotation.y = step * 0.12
    },
  }
}
let contact
function shadowMap() {
  if (contact) return contact
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d'),
    fill = g.createRadialGradient(32, 32, 2, 32, 32, 32)
  fill.addColorStop(0, '#fff')
  fill.addColorStop(0.47, '#ffffffa0')
  fill.addColorStop(1, '#ffffff00')
  g.fillStyle = fill
  g.fillRect(0, 0, 64, 64)
  return (contact = new T.CanvasTexture(c))
}
export function chicken(scene) {
  const root = group(scene),
    body = group(root),
    feet = []
  const white = 0xfff9e7,
    red = 0xff2926,
    gold = 0xff9810
  part(body, 'orb', white, 0, 1.32, 0, 2.2, 2.15, 2.85)
  part(body, 'orb', white, 0, 2.28, -0.91, 1.66, 1.79, 1.61)
  part(body, 'cone', gold, 0, 2.18, -1.81, 0.78, 0.96, 0.55).rotation.x =
    -Math.PI / 2
  part(body, 'orb', red, 0, 1.88, -1.6, 0.4, 0.63, 0.33)
  for (let i = -1; i <= 1; i++) {
    part(
      body,
      'orb',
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
    part(body, 'orb', 0xffe8bb, s * 0.95, 1.32, 0.15, 0.68, 1.13, 1.72)
    part(body, 'orb', 0x281832, s * 0.54, 2.48, -1.41, 0.26, 0.33, 0.26)
    part(body, 'orb', white, s * 0.57, 2.54, -1.52, 0.102, 0.102, 0.102)
    const leg = group(root, s * 0.47, 0.67, 0)
    part(leg, 'tube', gold, 0, -0.29, 0, 0.2, 0.59, 0.2)
    for (let i = -1; i <= 1; i++)
      part(
        leg,
        'orb',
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
      opacity: 0.76,
      map: shadowMap(),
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
