import * as T from '../vendor/three.module.js'
export { T }
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
// Project a subdivided cube onto a rounded core, retaining flat faces.
const rounded = new T.BoxGeometry(1, 1, 1, 5, 5, 5)
const a = rounded.attributes,
  point = new T.Vector3(),
  core = new T.Vector3()
for (let i = 0; i < a.position.count; i++) {
  point.fromBufferAttribute(a.position, i)
  core.copy(point).clampScalar(-0.31, 0.31)
  point.sub(core).normalize()
  a.normal.setXYZ(i, point.x, point.y, point.z)
  point.multiplyScalar(0.19).add(core)
  a.position.setXYZ(i, point.x, point.y, point.z)
}
const shapes = {
  rounded,
  cloud: new T.SphereGeometry(0.5, 8, 5),
  orb: new T.SphereGeometry(0.5, 16, 10),
  taper: new T.CylinderGeometry(0.46, 0.35, 1, 16),
  rim: new T.TorusGeometry(0.395, 0.105, 8, 28),
  disc: new T.CylinderGeometry(0.5, 0.5, 1, 28),
  pine: new T.ConeGeometry(0.5, 1, 8),
  trunk: new T.CylinderGeometry(0.39, 0.5, 1, 6, 1, true),
  box: new T.BoxGeometry(),
  ball: new T.DodecahedronGeometry(0.5),
  blade: new T.OctahedronGeometry(0.5),
  gem: new T.IcosahedronGeometry(0.5),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new T.CylinderGeometry(0.03, 0.5, 1, 7),
}
const materials = new Map()
export function part(p, type, c, x, y, z, w, h, d) {
  if (!materials.has(c))
    materials.set(c, new T.MeshLambertMaterial({ color: c, flatShading: true }))
  const m = new T.Mesh(shapes[type], materials.get(c))
  p.add(m)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  return m
}
// Bake rigid parts into one vertex-colored draw call.
export function bake(root) {
  const pos = [],
    normals = [],
    colors = [],
    v = new T.Vector3()
  root.updateWorldMatrix(true, true)
  const local = root.matrixWorld.clone().invert()
  root.traverse((m) => {
    if (!m.isMesh) return
    const matrix = local.clone().multiply(m.matrixWorld),
      normal = new T.Matrix3().getNormalMatrix(matrix)
    const {
      index,
      attributes: { position },
    } = m.geometry
    for (let i = 0; i < (index || position).count; i++) {
      v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(
        matrix,
      )
      pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(
        m.geometry.attributes.normal,
        index ? index.getX(i) : i,
      ).applyNormalMatrix(normal)
      normals.push(v.x, v.y, v.z)
      m.material.color.toArray(colors, colors.length)
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  root
    .clear()
    .add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })))
  return root
}
