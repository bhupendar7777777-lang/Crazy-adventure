import { T, group, part, bake } from './shapes.js'
let seed = 92
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
export const radius = (x, z) =>
  Math.hypot(x, z) + 2 * Math.sin(x * 0.25) + 1.5 * Math.cos(z * 0.36)
export const roadDistance = (x, z) =>
  Math.min(
    Math.abs(Math.hypot(x, z) - 45),
    z >= -45 && z <= 76 ? Math.abs(x) : Infinity,
    Math.abs(x) <= 45 ? Math.abs(z) : Infinity,
  )
export function ground(x, z) {
  const hill = (a, b, w) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / w)
  const r = radius(x, z)
  const elevation =
    23 * hill(-17, -65, 168) +
    17 * hill(9, -68, 145) +
    13 * hill(-37, -58, 112) +
    7 * hill(62, -24, 224) +
    5 * hill(27, 26, 120) +
    4 * hill(-62, 7, 183)
  const fade = Math.min(
    1,
    Math.max(0, (83 - r) / 10),
    Math.max(0, (roadDistance(x, z) - 6) / 8),
  )
  return 1.3 + Math.min(0, 88 - r) * 0.32 + elevation * fade
}
export function terrain(scene, obstacles) {
  scene.fog = new T.FogExp2(0xbceff9, 0.0105)
  const sky = new T.Mesh(
    new T.SphereGeometry(190, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader:
        'varying float h; void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying float h; void main(){gl_FragColor=vec4(mix(vec3(.87,.98,1.),vec3(.22,.71,.99),smoothstep(-.08,.38,h)),1.);}',
    }),
  )
  scene.add(sky)
  const positions = [],
    indices = [],
    colors = []
  // Precompute soft ground shadows once, without a mobile shadow-map pass.
  const shading = new Map()
  for (const { x, z, r } of obstacles) {
    const size = r > 2 ? 4.8 : 2.3
    for (let i = Math.floor(x - 6); i <= x + 6; i++)
      for (let j = Math.floor(z - 6); j <= z + 6; j++) {
        const k = i * 256 + j,
          weight = Math.hypot(i - x - 1, j - z + 0.6) / size
        shading.set(k, Math.min(shading.get(k) ?? 1, 0.43 + 0.57 * weight))
      }
  }

  // Shared vertices give the hills continuous normals and color gradients.
  const color = new T.Color()
  for (let i = 0; i <= 128; i++)
    for (let j = 0; j <= 128; j++) {
      const x = (i - 64) * 1.5,
        z = (j - 64) * 1.5,
        r = radius(x, z),
        y = ground(x, z)
      const sand = r > 80 || (z > 70 && Math.abs(x) < 32)
      color.set(
        y > 18
          ? 0xf4fbff
          : y > 10
            ? 0x899599
            : sand
              ? 0xffda94
              : x < -48
                ? 0x55b260
                : 0x8edb54,
      )
      color.multiplyScalar(
        (shading.get(Math.round(x) * 256 + Math.round(z)) ?? 1) *
          (0.92 + 0.08 * rand()),
      )
      positions.push(x, y, z)
      colors.push(color.r, color.g, color.b)
      const a = i * 129 + j
      if (i < 128 && j < 128 && r < 96)
        indices.push(a, a + 1, a + 129, a + 1, a + 130, a + 129)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  scene.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })))
  const sea = group(scene)
  part(sea, 'box', 0x18bcd6, 0, -0.1, 0, 440, 0.2, 440)
  part(sea, 'tube', 0x3de4da, 0, -0.04, 0, 212, 0.11, 212)
  for (let i = 0; i < 550; i++) {
    const a = rand() * 6.28,
      r = 90 + rand() * 45
    part(
      sea,
      'box',
      0xbcffff,
      Math.cos(a) * r,
      0.03,
      Math.sin(a) * r,
      0.3 + rand() * 2,
      0.015,
      0.12,
    )
  }
  bake(sea)
  const clouds = group(scene)
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      r = 84 + rand() * 34,
      y = 10 + rand() * 13
    for (let j = -2; j <= 2; j++)
      part(
        clouds,
        'ball',
        0xffffff,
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
