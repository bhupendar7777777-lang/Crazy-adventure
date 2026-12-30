export const el = (id) => document.getElementById(id)
const keys = new Set(),
  stick = el('stick'),
  menu = document.querySelector('dialog')
let x = 0,
  y = 0
export const view = { yaw: 0, pitch: 0.19 }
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
    view.yaw += ((e.clientX - lx) * 4) / innerWidth
    view.pitch = Math.min(
      0.95,
      Math.max(-0.05, view.pitch + ((ly - e.clientY) * 2) / innerHeight),
    )
    lx = e.clientX
    ly = e.clientY
  }
  canvas.onlostpointercapture = () => (look = null)
  el('jump').onpointerdown = jump
  el('action').onpointerdown = action
  el('pause').onclick = () => {
    reset()
    menu.showModal()
  }
  el('resume').onclick = () => menu.close()
  el('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      el('full').hidden = true
    }
  }
  if (!document.fullscreenEnabled) el('full').style.display = 'none'
  window.onblur = reset
  window.onkeydown = (e) => {
    if (menu.open) return
    keys.add(e.code)
    if (e.repeat) return
    if (e.code === 'Space') {
      e.preventDefault()
      jump()
    }
    if (e.code === 'KeyE') action()
    if (e.code === 'KeyP') el('pause').click()
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.oncontextmenu = (e) => e.preventDefault()
}
export const paused = () => menu.open || innerHeight > innerWidth
