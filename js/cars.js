import { T, group, part, bake } from './shapes.js'
import { ground } from './land.js'
import { shadow } from './actors.js'
import { view, pedals } from './input.js'

// Loft transverse profiles from nose to tail. The shoulders taper around the cabin.
function shell(parent, sections, color, glass = false) {
  const positions = [],
    indices = []
  sections.forEach(([z, w, b, t, r], i) => {
    const h = t - b
    const outline = [
      [-w * 0.9, b],
      [w * 0.9, b],
      [w, b + h * 0.16],
      [w, b + h * 0.66],
      [r, t - 0.035],
      [r * 0.74, t],
      [-r * 0.74, t],
      [-r, t - 0.035],
      [-w, b + h * 0.66],
      [-w, b + h * 0.16],
    ]
    for (let j = 0; j < 10; j++) {
      const a = i * 10 + j,
        b = i * 10 + ((j + 1) % 10)
      positions.push(...outline[j], z)
      if (i) indices.push(a - 10, b - 10, a, b - 10, b, a)
      if (j > 0 && j < 9) {
        if (!i) indices.push(0, a + 1, a)
        if (i === sections.length - 1) indices.push(i * 10, a, a + 1)
      }
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mat = new T.MeshPhongMaterial({
    color,
    shininess: 80,
    specular: 0x887568,
  })
  // A horizon reflection keeps curved panels legible without a live cube camera.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
   vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float sky=smoothstep(-.12,.18,reflected.y);
   float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
   vec3 horizon=mix(vec3(.035,.026,.04),mix(vec3(1.,.77,.51),vec3(.12,.38,.6),smoothstep(.08,.68,reflected.y)),sky);
   outgoingLight=outgoingLight*(.67+.33*sky)+horizon*(${glass ? '.31' : '.075'}+edge*.45);
   #include <opaque_fragment>`,
    )
  }
  mat.customProgramCacheKey = () => (glass ? 'windscreen' : 'paint')
  const mesh = new T.Mesh(geo, mat)
  mesh.receiveShadow = true
  parent.add(mesh)
}
function wheel(root, s, z) {
  const hub = group(root, s * 0.952, 0.41, z)
  const disc = (c, x, r, w) => {
    part(hub, 'disc', c, x * s, 0, 0, r, w, r).rotation.z = Math.PI / 2
  }
  part(hub, 'rim', 0x16141a, 0, 0, 0, 0.82, 0.82, 1.43).rotation.y = Math.PI / 2
  disc(0x171722, 0, 0.72, 0.29)
  disc(0x999da8, 0.149, 0.606, 0.012)
  disc(0x252430, 0.16, 0.55, 0.013)
  disc(0x656067, 0.169, 0.4, 0.01)
  for (let j = 0; j < 5; j++) {
    const arm = group(hub)
    arm.rotation.x = j * 1.25664
    for (const dir of [-1, 1])
      part(
        arm,
        'box',
        0xd1d5de,
        s * 0.188,
        0.158,
        dir * 0.031,
        0.038,
        0.235,
        0.032,
      ).rotation.x = dir * 0.28
  }
  disc(0x1b202c, 0.19, 0.14, 0.05)
  disc(0xf4a523, 0.222, 0.072, 0.01)
  return bake(hub)
}
export function car(scene, x, z, yaw, color, style = 0) {
  const root = group(scene, x, ground(x, z) + 0.095, z),
    trim = group(root)
  root.rotation.order = 'YXZ'
  root.rotation.y = yaw
  const ink = 0x121520
  shell(
    root,
    [
      [-2.26, 0.82, 0.22, 0.67, 0.76],
      [-2.13, 0.987, 0.18, 0.747, 0.92],
      [-1.39, 1.037, 0.18, 0.895, 0.9],
      [-0.84, 0.977, 0.19, 0.9, 0.85],
      [0.55, 0.98, 0.18, 0.89, 0.9],
      [1.37, 1.06, 0.19, 1, 0.94],
      [2.03, 1.01, 0.23, 0.98, 0.95],
      [2.16, 0.925, 0.28, 0.91, 0.89],
    ],
    color,
  )
  shell(
    root,
    [
      [-1.08, 0.865, 0.84, 0.91, 0.84],
      [-0.34, 0.75, 0.86, 1.395, 0.68],
      [0.04, 0.753, 0.86, 1.44, 0.68],
      [0.66, 0.77, 0.86, 1.415, 0.7],
      [1.58, 0.9, 0.87, 0.98, 0.85],
    ],
    0x081325,
    true,
  )
  shell(
    root,
    [
      [-0.36, 0.695, 1.338, 1.412, 0.66],
      [0.02, 0.74, 1.39, 1.475, 0.67],
      [0.67, 0.72, 1.365, 1.447, 0.67],
      [0.78, 0.7, 1.33, 1.4, 0.68],
    ],
    color,
  )
  // Vary roof line, ride height and trim across the three vehicle families.
  if (style === 1) {
    root.scale.set(1.03, 0.92, 1.08)
    part(trim, 'box', 0x74ffff, 0, 0.615, -2.284, 1.59, 0.031, 0.025)
    part(trim, 'box', 0xff3825, 0, 0.769, 2.186, 1.72, 0.045, 0.026)
    part(trim, 'rounded', ink, 0, 1.47, 0.22, 1.19, 0.037, 0.69)
  }
  if (style === 2) {
    root.scale.set(1.04, 1.16, 1.04)
    part(trim, 'rounded', 0x182c40, 0, 1.244, 1.11, 1.7, 0.599, 1.72)
    part(trim, 'rounded', color, 0, 1.556, 0.706, 1.79, 0.127, 2.54)
    for (const side of [-1, 1]) {
      part(trim, 'box', ink, side * 0.69, 1.659, 0.69, 0.057, 0.086, 2.11)
      part(trim, 'box', color, side * 0.847, 1.24, 1.7, 0.111, 0.601, 0.186)
    }
  }
  const wheels = []
  for (const side of [-1, 1]) {
    for (const axle of [-1.37, 1.36]) wheels.push(wheel(root, side, axle))
    part(trim, 'box', ink, side * 0.997, 0.214, 0, 0.07, 0.114, 1.94)
    part(trim, 'box', ink, side * 0.778, 1.145, 0.33, 0.068, 0.498, 0.08)
    part(
      trim,
      'box',
      color,
      side * 0.816,
      1.163,
      1.105,
      0.13,
      0.075,
      1.1,
    ).rotation.x = 0.46
    part(trim, 'rounded', color, side * 0.998, 1.015, -0.635, 0.34, 0.13, 0.21)
    part(trim, 'box', ink, side * 0.974, 0.82, 0.48, 0.048, 0.052, 0.26)
    part(trim, 'box', ink, side * 0.646, 0.587, -2.228, 0.415, 0.115, 0.066)
    part(
      trim,
      'box',
      0xe6faff,
      side * 0.643,
      0.605,
      -2.265,
      0.375,
      0.034,
      0.018,
    )
    for (const k of [-1, 1])
      part(
        trim,
        'orb',
        0xcff8ff,
        side * 0.644 + k * 0.09,
        0.568,
        -2.269,
        0.106,
        0.043,
        0.016,
      )
    part(
      trim,
      'box',
      0x241f2a,
      side * 0.496,
      0.839,
      -1.443,
      0.174,
      0.013,
      0.308,
    ).rotation.x = -0.15
    part(trim, 'box', ink, side * 0.709, 0.365, -2.229, 0.305, 0.186, 0.082)
    part(trim, 'box', 0xff1d14, side * 0.641, 0.773, 2.174, 0.52, 0.065, 0.035)
    part(
      trim,
      'tube',
      0x27242e,
      side * 0.697,
      0.252,
      2.116,
      0.146,
      0.24,
      0.146,
    ).rotation.x = Math.PI / 2
    if (color !== 0xff5b18)
      part(trim, 'box', ink, side * 0.69, 0.975, 1.985, 0.065, 0.164, 0.137)
  }
  part(
    trim,
    'box',
    0xffc332,
    0,
    0.625,
    -2.274,
    0.075,
    0.075,
    0.018,
  ).rotation.z = 0.785
  part(trim, 'box', ink, 0, 0.393, -2.263, 0.974, 0.251, 0.05)
  for (let j = 0; j < 4; j++)
    part(trim, 'box', 0x49424a, 0, 0.303 + j * 0.06, -2.293, 0.92, 0.012, 0.035)
  part(trim, 'box', ink, 0, 0.193, -2.16, 1.914, 0.065, 0.32)
  part(trim, 'box', ink, 0, 0.758, 2.153, 1.812, 0.189, 0.029)
  part(trim, 'box', ink, 0, 0.278, 2.115, 1.733, 0.141, 0.157)
  part(trim, 'box', 0xffdc93, 0, 0.511, 2.173, 0.45, 0.171, 0.025)
  if (color !== 0xff5b18)
    part(trim, 'rounded', ink, 0, 1.063, 2, 2, 0.066, 0.235)
  if (color === 0x974dde) {
    for (const side of [-1, 1]) {
      part(
        trim,
        'box',
        0xffffff,
        side * 0.15,
        0.794,
        -1.667,
        0.148,
        0.018,
        1.21,
      ).rotation.x = -0.15
      part(trim, 'box', 0xffffff, side * 0.15, 1.475, 0.241, 0.148, 0.016, 0.73)
    }
  }
  bake(trim)
  const shade = shadow(scene, 1.6)
  shade.scale.y = 1.56
  shade.position.copy(root.position)
  shade.position.y += 0.035
  shade.rotation.z = yaw
  return {
    root,
    shade,
    wheels,
    speed: 0,
    position: root.position,
    style,
    name: ['Vela GT', 'Pulse EV', 'Ridge X'][style],
  }
}
export function drive(car, dt, u, v, canStand) {
  const { root, position: p, shade } = car
  const gas = pedals.gas || v > 0.15,
    brake = pedals.brake || (!pedals.gas && v < -0.15)
  const target = brake
    ? -8
    : gas
      ? pedals.boost
        ? 38
        : [26, 32, 24][car.style]
      : 0
  const rate = brake && car.speed > 0 ? 28 : gas ? (pedals.boost ? 21 : 12) : 10
  car.speed += Math.max(-rate * dt, Math.min(rate * dt, target - car.speed))
  // A fixed steering angle gives a consistent turn radius during acceleration.
  const steer = Math.max(-1, Math.min(1, u))
  const turn = (-steer * (0.4 + 0.6 * Math.abs(steer)) * car.speed * dt) / 11.52
  root.rotation.y += turn
  const yaw = root.rotation.y,
    dx = -Math.sin(yaw),
    dz = -Math.cos(yaw)
  const x = p.x + dx * car.speed * dt,
    z = p.z + dz * car.speed * dt
  if (canStand(x, z)) {
    p.set(x, ground(x, z) + 0.12, z)
  } else car.speed = 0
  root.rotation.x = Math.atan(
    (ground(p.x + dx, p.z + dz) - ground(p.x - dx, p.z - dz)) * 0.5,
  )
  root.rotation.z = Math.atan(
    (ground(p.x - dz, p.z + dx) - ground(p.x + dz, p.z - dx)) * 0.5,
  )
  shade.position.copy(p)
  shade.position.y += 0.025
  shade.rotation.z = yaw
  for (const wheel of car.wheels) wheel.rotation.x -= (car.speed * dt) / 0.41
  if (Math.abs(car.speed) > 0.1 && view.follow) {
    const diff = yaw - view.yaw
    view.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 6)
  }
}
