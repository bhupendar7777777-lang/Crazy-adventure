import * as T from '../vendor/three.module.js'

// Generate seamless material tiles locally. Mipmaps keep the grain stable at distance.
let seed = 157
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const tiles = new Map()
function tile(kind) {
  if (tiles.has(kind)) return tiles.get(kind)
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d'),
    pixels = g.createImageData(512, 512)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const base = kind === 'road' ? 193 + random() * 62 : 210 + random() * 45
    pixels.data.set([base, base, base, 255], i)
  }
  g.putImageData(pixels, 0, 0)
  function line(x, y, a, b, width, color) {
    g.strokeStyle = color
    g.lineWidth = width
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(a, b)
    g.stroke()
  }
  if (kind === 'land') {
    for (let i = 0; i < 20000; i++) {
      const x = random() * 512,
        y = random() * 512
      line(
        x,
        y,
        x + random() * 5 - 2,
        y + random() * 7,
        1 + random(),
        i % 3 ? '#363c1645' : '#ffffd79a',
      )
    }
  } else if (kind === 'road') {
    for (let i = 0; i < 5000; i++)
      ((g.fillStyle = i % 2 ? '#f3e7ca50' : '#14172275'),
        g.fillRect(random() * 512, random() * 512, 2, 1))
    for (let i = 0; i < 4; i++) {
      let x = random() * 512,
        y = random() * 512
      for (let j = 0; j < 22; j++) {
        const a = x + random() * 8,
          b = y + random() * 14 - 7
        line(x, y, a, b, 1, '#10122065')
        x = a
        y = b
      }
    }
  } else if (kind === 'wall') {
    for (let i = 0; i < 512; i += 64) {
      line(0, i, 512, i, 2, '#37232d45')
      line(0, i + 2, 512, i + 2, 2, '#ffffff90')
    }
  }
  const tex = new T.CanvasTexture(c)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  tiles.set(kind, tex)
  return tex
}
export function texture(mesh, kind, scale) {
  const geo = mesh.geometry,
    { position: p, normal: n } = geo.attributes,
    uv = []
  for (let i = 0; i < p.count; i++) {
    const top = Math.abs(n.getY(i)) > 0.65
    uv.push(
      (!top && Math.abs(n.getX(i)) > 0.65 ? p.getZ(i) : p.getX(i)) / scale,
      (top ? p.getZ(i) : p.getY(i)) / scale,
    )
  }
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.material.map = tile(kind)
  mesh.receiveShadow = true
  return mesh
}
export function lighting(scene, renderer) {
  scene.add(new T.HemisphereLight(0xfff5ec, 0x8297bd, 1.68))
  const sun = new T.DirectionalLight(0xffdfa6, 2.55)
  sun.position.set(-35, 42, 22)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -54,
    right: 54,
    top: 54,
    bottom: -54,
    near: 0.5,
    far: 150,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.048
  sun.shadow.bias = -0.0002
  scene.add(sun, sun.target)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  let lastX = Infinity,
    lastZ = Infinity
  return (x, z, force = false) => {
    if (!force && Math.hypot(lastX - x, lastZ - z) < 30) return
    lastX = x
    lastZ = z
    sun.position.set(x - 45, 57, z + 33)
    sun.target.position.set(x, 0, z)
    renderer.shadowMap.needsUpdate = true
  }
}
export function skyDome() {
  return new T.Mesh(
    new T.SphereGeometry(190, 32, 24),
    new T.ShaderMaterial({
      uniforms: { day: { value: 1 }, altitude: { value: 0.21 } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float day,altitude; varying vec3 ray;
  void main(){
   vec3 v=normalize(ray);
   float d=distance(v,normalize(vec3(-.81,altitude,.59)));
   vec3 color=mix(vec3(1.,.83,.64),vec3(.15,.57,.85),smoothstep(-.07,.48,v.y));
   color+=vec3(.34,.14,.01)*exp(-d*2.8);
   color+=vec3(1.,.65,.28)*(.6*exp(-d*7.)+1.-smoothstep(.058,.061,d));
   vec3 night=mix(vec3(.135,.19,.33),vec3(.015,.026,.107),smoothstep(0.,.55,v.y));
   vec2 grid=v.xz/max(v.y,.01)*65.;
   float star=step(.988,fract(sin(dot(floor(grid),vec2(13.2,47.7)))*721.3));
   night+=vec3(star*(1.-smoothstep(.015,.12,length(fract(grid)-.5)))*smoothstep(.15,.35,v.y));
   night+=vec3(.85,.93,1.)*(1.-smoothstep(.035,.038,d)+.23*exp(-10.*d));
   gl_FragColor=vec4(mix(night,color,day),1.);
  }`,
    }),
  )
}
