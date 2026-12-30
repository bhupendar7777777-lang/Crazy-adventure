import { group, part, bake } from './shapes.js'
import { ground } from './land.js'
import { shadow } from './actors.js'
import { view, pedals } from './input.js'

export function car(scene, x, z, yaw, color) {
  const root = group(scene, x, ground(x, z) + 0.12, z)
  root.rotation.order = 'YXZ'
  root.rotation.y = yaw
  const dark = 0x19293b
  part(root, 'rounded', color, 0, 0.77, 0, 2.16, 0.85, 4.04)
  part(root, 'rounded', 0x20516b, 0, 1.42, 0.15, 1.89, 1.02, 2.35)
  part(root, 'rounded', 0xfff8df, 0, 1.91, 0.16, 1.95, 0.19, 2.26)
  part(root, 'box', dark, 0, 0.68, -2.02, 0.95, 0.25, 0.05)
  part(root, 'box', 0xffeda9, 0, 0.65, 2.03, 0.64, 0.27, 0.04)
  part(root, 'box', dark, 0, 1.31, 1.33, 0.74, 0.06, 0.05).rotation.z = -0.12
  part(root, 'box', 0xff4433, 0, 1.82, 1.3, 0.59, 0.07, 0.08)
  for (const side of [-1, 1]) {
    part(root, 'box', 0xfff3c9, side * 0.28, 1.21, -1.54, 0.18, 0.02, 0.83)
    part(root, 'box', 0xe8faff, side * 0.71, 0.9, 2.05, 0.22, 0.08, 0.02)
    part(
      root,
      'tube',
      dark,
      side * 0.71,
      0.34,
      2,
      0.17,
      0.25,
      0.17,
    ).rotation.x = Math.PI / 2
    part(root, 'box', color, side * 0.94, 1.53, 0.22, 0.06, 0.68, 0.12)
    part(root, 'box', color, side * 1.11, 1.33, -0.79, 0.29, 0.16, 0.24)
    part(root, 'box', 0xfff2ad, side * 0.72, 0.86, -2, 0.47, 0.25, 0.08)
    part(root, 'box', 0xff212b, side * 0.76, 0.89, 2, 0.48, 0.23, 0.07)
    part(root, 'box', dark, 0, 0.49, side * 2, 1.87, 0.17, 0.18)
    for (const axle of [-1.24, 1.24]) {
      part(root, 'tube', dark, side, 0.45, axle, 0.88, 0.34, 0.88).rotation.z =
        Math.PI / 2
      part(
        root,
        'tube',
        0xd5e1e2,
        side * 1.18,
        0.45,
        axle,
        0.52,
        0.04,
        0.52,
      ).rotation.z = Math.PI / 2
      part(
        root,
        'tube',
        dark,
        side * 1.21,
        0.45,
        axle,
        0.22,
        0.04,
        0.22,
      ).rotation.z = Math.PI / 2
    }
  }
  bake(root)
  const shade = shadow(scene, 1.35)
  shade.position.copy(root.position)
  shade.position.y += 0.02
  return { root, shade, speed: 0, position: root.position }
}
export function drive(car, dt, u, v, canStand) {
  const { root, position: p, shade } = car
  const gas = pedals.gas || v > 0.15,
    brake = pedals.brake || (!pedals.gas && v < -0.15)
  const target = brake ? -8 : gas ? 19 : 0
  const rate = brake && car.speed > 0 ? 28 : gas ? 12 : 10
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
  if (Math.abs(car.speed) > 0.1 && performance.now() > view.freeUntil) {
    const diff = yaw - view.yaw
    view.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 6)
  }
}
