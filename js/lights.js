import { T, group, part, bake } from './shapes.js'
import { places } from './geography.js'

// Shared shader input for glowing window panels. The facade tint selects lit panes.
export const dusk = { value: 0 }
export function litWindows(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.dusk = dusk
    shader.fragmentShader =
      'uniform float dusk;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   if(vColor.r>.95 && vColor.b<.29 && vColor.g>.51)
    outgoingLight+=dusk*vec3(.98,.55,.19);
   #include <opaque_fragment>`,
      )
  }
}
export function streetlights(scene) {
  const districts = []
  for (const [name, x, z] of places) {
    const poles = group(scene, x, 1.35, z),
      lights = group(scene, x, 1.35, z)
    const spacing = name === 'Sol Mar' ? 5.65 : 9.45
    for (const s of [-1, 1])
      for (let i = -3; i <= 3; i++) {
        if (!i) continue
        const a = spacing * s,
          b = i * 17
        if (name === 'Sol Mar' && i > 0) continue
        part(poles, 'box', 0x304058, a, 3, b, 0.13, 6, 0.13)
        part(poles, 'box', 0x304058, a - s * 0.88, 6, b, 1.88, 0.14, 0.17)
        part(lights, 'box', 0xffecb8, a - s * 1.55, 5.88, b, 0.83, 0.13, 0.38)
        if (Math.abs(i) === 1) {
          const sign = part(
            poles,
            'box',
            0x19305a,
            a - s * 0.38,
            4.55,
            b,
            0.68,
            1.61,
            0.11,
          )
          for (let j = 0; j < 3; j++)
            part(
              lights,
              'box',
              [0x4fe9fe, 0xffb347, 0xff6b53][j],
              sign.position.x,
              4.96 - j * 0.4,
              b,
              0.42,
              0.125,
              0.14,
            ).rotation.z = 0.33
        }
      }
    if (name === 'Skyport') {
      for (const side of [-1, 1])
        for (let j = 0; j < 31; j++)
          part(
            lights,
            'box',
            j % 5 ? 0x57daff : 0xffb62f,
            j * 4,
            0.11,
            side * 7.4,
            0.65,
            0.11,
            0.25,
          )
    }
    if (name === 'Cloudrest') {
      part(poles, 'tube', 0xbaced2, 13, 11, -72, 5, 22, 5)
      part(poles, 'tube', 0x17334b, 13, 22, -72, 9, 3.2, 9)
      part(lights, 'tube', 0x51f6ff, 13, 22, -72, 9.1, 0.52, 9.1)
      part(poles, 'tube', 0x212334, 13, 26, -72, 0.37, 7, 0.37)
      part(lights, 'ball', 0xff3317, 13, 29.6, -72, 0.93, 0.93, 0.93)
    }
    bake(poles)
    bake(lights)
    lights.children[0].material = new T.MeshBasicMaterial({
      vertexColors: true,
    })
    districts.push({ x, z, poles, lights })
  }
  return (x, z) => {
    for (const d of districts) {
      d.poles.visible = d.lights.visible =
        (x - d.x) ** 2 + (z - d.z) ** 2 < 155 ** 2
    }
  }
}
