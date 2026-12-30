import { texture } from './surfaces.js'
import { group, part, bake } from './shapes.js'
export function roads(scene) {
  const network = group(scene, 0, 1.34, 0)
  const asphalt = 0x565562,
    curb = 0xcad3d0,
    paint = 0xffefb9
  function strip(x, z, length, yaw, lift, mark) {
    const segment = group(network, x, lift, z)
    segment.rotation.y = yaw
    part(segment, 'box', asphalt, 0, 0, 0, 8, 0.025, length)
    for (const side of [-1, 1]) {
      part(segment, 'box', curb, side * 4.25, -0.017, 0, 0.55, 0.035, length)
      part(segment, 'box', paint, side * 3.62, 0.016, 0, 0.094, 0.012, length)
    }
    if (mark) part(segment, 'box', paint, 0, 0.017, 0, 0.155, 0.012, 1.85)
  }
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36
    strip(45 * Math.cos(a), 45 * Math.sin(a), 4.38, -a, 0.008 * (i % 2), true)
  }
  for (let i = -10; i <= 18; i++)
    strip(0, i * 4, 4, 0, 0.04, Math.abs(i) > 1 && Math.abs(i - 11) > 1)
  for (let i = -10; i <= 10; i++)
    if (Math.abs(i) > 1) strip(i * 4, 0, 4, Math.PI / 2, 0.04, true)
  for (const z of [-4.8, 4.8])
    for (let x = -3; x <= 3; x++)
      part(network, 'box', 0xf9f4e5, x, 0.077, z, 0.58, 0.012, 1.3)
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 2; j++)
      part(
        network,
        'box',
        (i + j) % 2 ? 0xffffff : 0x202736,
        41.25 + i * 0.5,
        0.091,
        j * 0.5,
        0.5,
        0.01,
        0.5,
      )
  // Street lamps and planters along the town avenue.
  for (const side of [-1, 1])
    for (const z of [-31, -19, -7, 7, 19, 31]) {
      const lamp = group(network, side * 5, 0, z)
      part(lamp, 'tube', 0x235062, 0, 1.8, 0, 0.13, 3.6, 0.13)
      part(lamp, 'tube', 0x224759, 0, 0.3, 0, 0.32, 0.6, 0.32)
      part(lamp, 'ball', 0xffefb0, 0, 3.75, 0, 0.65, 0.84, 0.65)
      part(lamp, 'cone', 0x26546a, 0, 4.13, 0, 0.84, 0.36, 0.84)
    }
  for (const side of [-1, 1]) {
    for (let i = -8; i <= 8; i++)
      if (Math.abs(i) > 1) {
        part(
          network,
          'box',
          0xe7d4b7,
          side * 5.18,
          0.01,
          i * 4,
          1.48,
          0.16,
          3.96,
        )
        for (let j = -1; j <= 1; j++)
          part(
            network,
            'box',
            0xc7bda9,
            side * 4.51,
            0.045,
            i * 4 + j * 1.33,
            0.2,
            0.19,
            1.31,
          )
      }
  }
  bake(network)
  texture(network.children[0], 'road', 4)
}
