import * as T from '../vendor/three.module.js'
export { T }
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
const shapes = {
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
    colors = [],
    v = new T.Vector3()
  root.updateWorldMatrix(true, true)
  const local = root.matrixWorld.clone().invert()
  root.traverse((m) => {
    if (!m.isMesh) return
    const matrix = local.clone().multiply(m.matrixWorld)
    const {
      index,
      attributes: { position },
    } = m.geometry
    for (let i = 0; i < (index || position).count; i++) {
      v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(
        matrix,
      )
      pos.push(v.x, v.y, v.z)
      m.material.color.toArray(colors, colors.length)
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  root
    .clear()
    .add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })))
  return root
}
