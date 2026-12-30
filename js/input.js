export const el = (id) => document.getElementById(id)
const keys = new Set(),
  stick = el('stick'),
  menu = document.querySelector('dialog')
let x = 0,
  y = 0
export const pedals = { gas: false, brake: false }
export const view = { follow: true, yaw: 0, pitch: 0.19 }
export function movement() {
  const k = (a, b) => Number(keys.has(a) || keys.has(b))
  const u = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft')
  const v = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown')
  const scale =
    (k('ShiftLeft', 'ShiftRight') ? 1 : 0.48) / Math.max(1, Math.hypot(u, v))
  return [x + u * scale, y + v * scale]
}
export function controls(jump, action) {
  let finger, look, lx, ly
  function reset() {
    keys.clear()
    pedals.gas = pedals.brake = pedals.boost = false
    finger = look = null
    x = y = 0
    el('knob').style.transform = ''
  }
  function move(e) {
    if (e.pointerId !== finger) return
    const r = stick.getBoundingClientRect(),
      w = r.width * 0.32
    const a = e.clientX - r.left - r.width / 2,
      b = e.clientY - r.top - r.height / 2
    const d = Math.max(w, Math.hypot(a, b))
    x = a / d
    y = -b / d
    el('knob').style.transform = 'translate(' + x * w + 'px,' + -y * w + 'px)'
  }
  stick.onpointerdown = (e) => {
    finger = e.pointerId
    stick.setPointerCapture(finger)
    move(e)
  }
  stick.onpointermove = move
  stick.onlostpointercapture = (e) => {
    if (finger === e.pointerId) {
      finger = null
      x = y = 0
      el('knob').style.transform = ''
    }
  }
  const canvas = el('world')
  canvas.onpointerdown = (e) => {
    look = e.pointerId
    canvas.setPointerCapture(look)
    lx = e.clientX
    ly = e.clientY
  }
  canvas.onpointermove = (e) => {
    if (look !== e.pointerId) return
    view.follow = false
    view.yaw -= ((e.clientX - lx) * 4) / innerWidth
    view.pitch = Math.min(
      0.95,
      Math.max(-0.05, view.pitch + ((ly - e.clientY) * 2) / innerHeight),
    )
    lx = e.clientX
    ly = e.clientY
  }
  canvas.onlostpointercapture = () => (look = null)
  for (const id of ['gas', 'brake', 'boost']) {
    const button = el(id)
    button.onpointerdown = (e) => {
      pedals[id] = true
      button.setPointerCapture(e.pointerId)
    }
    button.onlostpointercapture = () => (pedals[id] = false)
  }
  el('jump').onpointerdown = jump
  el('action').onpointerdown = action
  el('guide').onclick = () => {
    el('resume').textContent = 'Back'
    menu.showModal()
  }
  el('back').onclick = () => {
    menu.close()
    reset()
    document.body.classList.add('home')
    el('play').textContent = 'Resume'
  }
  el('play').onclick = () => {
    reset()
    document.body.classList.remove('home')
  }
  el('pause').onclick = () => {
    el('resume').textContent = 'Resume'
    reset()
    menu.showModal()
  }
  el('resume').onclick = () => menu.close()
  async function expand() {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      await screen.orientation?.lock?.('landscape')
    } catch {
      /* Browser chrome can remain visible in embedded views. */
    }
  }
  if (document.fullscreenEnabled) {
    el('full').onclick = () =>
      document.fullscreenElement ? document.exitFullscreen() : expand()
    // Android requires a user gesture. Wait until the first touch ends.
    const first = (e) => {
      if (
        e.pointerType !== 'touch' ||
        e.target.closest('#guide,#graphics,#restart,dialog')
      )
        return
      window.removeEventListener('pointerup', first)
      if (
        !e.target.closest('#full,#pause,dialog') &&
        !document.fullscreenElement
      )
        expand()
    }
    window.addEventListener('pointerup', first)
  } else el('full').style.display = 'none'
  el('atlas').onclick = () => {
    reset()
    el('mapDialog').showModal()
  }
  window.onblur = reset
  window.onkeydown = (e) => {
    if (
      document.querySelector('dialog[open]') ||
      document.body.classList.contains('home')
    )
      return
    keys.add(e.code)
    if (e.code === 'KeyB') pedals.boost = true
    if (e.repeat) return
    if (e.code === 'Space') {
      e.preventDefault()
      jump()
    }
    if (e.code === 'KeyE') action()
    if (e.code === 'KeyM') el('atlas').click()
    if (e.code === 'KeyC') el('center').click()
    if (e.code === 'KeyP') el('pause').click()
  }
  window.onkeyup = (e) => {
    keys.delete(e.code)
    if (e.code === 'KeyB') pedals.boost = false
  }
  window.oncontextmenu = (e) => e.preventDefault()
}
export const paused = () =>
  !!document.querySelector('dialog[open]') || innerHeight > innerWidth
