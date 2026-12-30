import { T, group, part, bake } from './shapes.js'
let seed = 92
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
export const radius = (x, z) =>
  Math.hypot(x, z) + 2 * Math.sin(x * 0.25) + 1.5 * Math.cos(z * 0.36)
export function ground(x, z) {
  const hill = (a, b, w) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / w)
  return (
    1.3 +
    Math.min(0, 38 - radius(x, z)) * 0.43 +
    Math.min(1, Math.max(0, (34 - Math.hypot(x, z)) / 6)) *
      (7 * hill(-19, -14, 95) +
        5 * hill(18, 4, 87) +
        4 * hill(-12, 22, 60) +
        2 * hill(6, -25, 80))
  )
}
export function terrain(scene, obstacles) {
  scene.fog = new T.FogExp2(0xbceff9, 0.014)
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
    colors = []
  // Precompute soft ground shadows once, without a mobile shadow-map pass.
  const shading = new Map()
  for (const { x, z, r } of obstacles) {
    const size = r > 2 ? 4.8 : 2.3
    for (let i = Math.floor(x - 6); i <= x + 6; i++)
      for (let j = Math.floor(z - 6); j <= z + 6; j++) {
        const k = i * 100 + j,
          weight = Math.hypot(i - x - 1, j - z + 0.6) / size
        shading.set(k, Math.min(shading.get(k) ?? 1, 0.43 + 0.57 * weight))
      }
  }
  function face(a, b, c) {
    const x = (a[0] + b[0] + c[0]) / 3,
      z = (a[2] + b[2] + c[2]) / 3,
      r = radius(x, z)
    const path =
      (Math.abs(x) < 1.99 && z > -10 && z < 21) || Math.hypot(x + 2, z) < 5
    const color = new T.Color(
      r > 35 || path ? 0xffd489 : r > 33 ? 0xc4e459 : 0x88d845,
    )
    color.multiplyScalar(0.89 + rand() * 0.14)
    positions.push(...a, ...b, ...c)
    for (const vertex of [a, b, c]) {
      const shade = shading.get(vertex[0] * 100 + vertex[2]) ?? 1
      colors.push(color.r * shade, color.g * shade, color.b * shade)
    }
  }
  const point = (x, z) => [x, ground(x, z), z]
  for (let x = -46; x < 46; x++)
    for (let z = -46; z < 46; z++) {
      const a = point(x, z),
        b = point(x + 1, z),
        c = point(x, z + 1),
        d = point(x + 1, z + 1)
      face(a, c, b)
      face(b, c, d)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  scene.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })))
  const sea = group(scene)
  part(sea, 'box', 0x18bcd6, 0, -0.1, 0, 300, 0.2, 300)
  part(sea, 'tube', 0x3de4da, 0, -0.04, 0, 97, 0.11, 97)
  for (let i = 0; i < 550; i++) {
    const a = rand() * 6.28,
      r = 39 + rand() * 42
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
      r = 55 + rand() * 36,
      y = 6 + rand() * 13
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
