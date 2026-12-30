import { part, group, bake, T } from './shapes.js'
import { texture } from './surfaces.js'
const labels = ['SOL MAR', 'PACIFIC', 'OASIS', 'MIRAGE', 'BAY CLUB', 'VISTA']
export function building(h, index) {
  const cream = 0xffeed0,
    frame = 0x223747,
    glass = 0x285368
  const tint = [0xf09a7e, 0x5ab4bc, 0xe6bb84, 0x90c9bc, 0xe68e78][index % 5]
  const floors = 2 + (index % 3)
  for (let i = 0; i < floors; i++) {
    const y = i * 2.93
    part(h, 'box', i ? cream : tint, 0, y + 1.43, 0, 5.4, 2.96, 4.85)
    part(h, 'box', tint, 0, y + 2.71, 0, 5.58, 0.31, 5.02)
    part(h, 'box', cream, 0, y + 2.91, 0, 5.95, 0.14, 5.56)
    for (const side of [-1, 1]) {
      for (const a of [-1.15, 1.15]) {
        part(h, 'box', frame, side * 2.71, y + 1.42, a, 0.055, 1.65, 1.57)
        part(h, 'box', glass, side * 2.75, y + 1.42, a, 0.05, 1.47, 1.39)
        part(h, 'box', cream, side * 2.81, y + 0.57, a, 0.26, 0.113, 1.71)
      }
      part(h, 'box', frame, side * 1.35, y + 1.28, 2.44, 2.15, 2.39, 0.088)
      part(h, 'box', glass, side * 1.35, y + 1.33, 2.49, 1.99, 2.17, 0.062)
      part(h, 'box', frame, side * 1.35, y + 1.33, 2.54, 0.048, 2.26, 0.044)
    }
    if (i) {
      part(h, 'box', cream, 0, y, 2.76, 5.75, 0.15, 0.97)
      for (const height of [0.45, 0.9])
        part(h, 'box', frame, 0, y + height, 3.17, 5.57, 0.048, 0.047)
      for (let j = -4; j <= 4; j++)
        part(h, 'box', frame, j * 0.68, y + 0.46, 3.17, 0.046, 0.92, 0.042)
    }
  }
  for (let j = -6; j <= 6; j++)
    part(
      h,
      'box',
      j % 2 ? tint : cream,
      j * 0.412,
      2.46,
      2.87,
      0.413,
      0.12,
      0.97,
    ).rotation.x = 0.28
  part(h, 'box', frame, 0, 3.54, 3.22, 4.21, 0.86, 0.094)
  part(h, 'box', 0x89a4a9, 1, 2.93 * floors + 0.35, 0, 1.54, 0.71, 1.8)
  texture(bake(h).children[0], 'wall', 3.5)
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 96
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#182e3c'
  ctx.fillRect(0, 0, 512, 96)
  ctx.font = 'italic 900 70px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffda90'
  ctx.fillText(labels[index % labels.length], 256, 73, 470)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const sign = new T.Mesh(
    new T.PlaneGeometry(4.1, 0.81),
    new T.MeshBasicMaterial({ map }),
  )
  sign.position.set(0, 3.54, 3.28)
  h.add(sign)
}
// Tapered, double-sided leaflets follow a curved spine.
const fronds = Array.from({ length: 4 }, (_, i) => {
  const pos = []
  const dy = (x) => x * (0.26 * i + 0.11) - 0.275 * x * x
  for (let j = 0; j < 17; j++) {
    const x = j * 0.154,
      len = 0.56 * Math.sin(((j + 1) * Math.PI) / 19) ** 0.65
    const a = [x, dy(x), 0],
      b = [x + 0.18, dy(x + 0.18), 0]
    for (const side of [-1, 1]) {
      const t = x + len * 0.9
      const c = [t, dy(t) - len * 0.55, side * len],
        d = [t + 0.13, dy(t + 0.13) - len * 0.54, side * len * 0.95]
      pos.push(
        ...a,
        ...b,
        ...c,
        ...c,
        ...b,
        ...d,
        ...a,
        ...c,
        ...b,
        ...c,
        ...d,
        ...b,
      )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  return new T.Mesh(
    geo,
    new T.MeshLambertMaterial({
      color: [0x387c55, 0x45804c, 0x558541, 0x709744][i],
    }),
  )
})
export function palm(t) {
  for (let j = 0; j < 16; j++)
    part(
      t,
      'trunk',
      j % 2 ? 0x866047 : 0x78503d,
      0,
      j * 0.263 + 0.14,
      0,
      0.56 - j * 0.011,
      0.29,
      0.56 - j * 0.011,
    )
  for (let i = 0; i < 13; i++) {
    const f = fronds[i % 4].clone()
    f.position.y = 4.23
    f.rotation.y = i * 2.4
    t.add(f)
  }
}
