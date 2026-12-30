import { dusk } from './lights.js'
import { T } from './shapes.js'
import { el } from './input.js'
export function daylight(scene, sky) {
  const sun = scene.children.find((m) => m.isDirectionalLight)
  const ambient = scene.children.find((m) => m.isHemisphereLight)
  let hour = 10
  const white = new T.Color(0xfff5ec),
    noon = new T.Color(0xfff2db)
  const warm = new T.Color(0xffc591),
    blue = new T.Color(0xa2bcff)
  const haze = new T.Color(0xf2dad0),
    evening = new T.Color(0x172645)
  const beams = new T.SpotLight(0xffefcb, 100, 36, 0.56, 0.5, 1)
  scene.add(beams, beams.target)
  const lamp = new T.PointLight(0xffd5a2, 8, 9, 1.1)
  scene.add(lamp)
  function update(dt, p, car) {
    hour = (hour + dt / 30) % 24
    const t = Math.sin(((hour - 6) * Math.PI) / 12)
    const day = T.MathUtils.smoothstep(t, -0.21, 0.3)
    dusk.value = 1 - day
    ambient.intensity = 0.87 + day * 0.86
    ambient.color.copy(blue).lerp(white, day)
    sun.intensity = 0.49 + day * (1.25 + Math.max(t, 0))
    sun.color.copy(blue).lerp(warm, day).lerp(noon, Math.max(0, t))
    scene.fog.color.copy(evening).lerp(haze, day)
    sky.material.uniforms.day.value = day
    sky.material.uniforms.altitude.value = 0.13 + Math.abs(t) * 0.65
    const text =
      String(Math.floor(hour)).padStart(2, '0') +
      ':' +
      String(Math.floor((hour % 1) * 60)).padStart(2, '0')
    if (el('clock').textContent !== text) el('clock').textContent = text
    lamp.position.copy(p)
    lamp.position.y += 2.9
    lamp.intensity = (1 - day) * 10
    beams.intensity = car ? (1 - day) * 116 : 0
    if (car) {
      const yaw = car.root.rotation.y
      beams.position.set(
        p.x - Math.sin(yaw) * 2.4,
        p.y + 0.81,
        p.z - Math.cos(yaw) * 2.4,
      )
      beams.target.position.set(
        p.x - Math.sin(yaw) * 14,
        p.y,
        p.z - Math.cos(yaw) * 14,
      )
    }
    return day < 0.4
  }
  el('clock').onclick = () => {
    hour = hour >= 20 || hour < 6 ? 7 : hour < 10 ? 12 : hour < 17 ? 18 : 21
  }
  return update
}
