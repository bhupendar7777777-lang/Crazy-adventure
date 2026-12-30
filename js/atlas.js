import { places, routes, peaks, district } from './geography.js'
import { story } from './campaign.js'
import { el } from './input.js'

export function atlas(p, missions, cars, bird) {
  const canvas = el('chart'),
    g = canvas.getContext('2d')
  function draw() {
    const step = missions.stage
    el('chapter').textContent = story[step][0]
    el('brief').textContent = story[step][1]
    el('region').textContent = district(p.x, p.z)
    g.setTransform(1, 0, 0, 1, 380, 660)
    function dot(x, z, r, c) {
      g.fillStyle = c
      g.beginPath()
      g.arc(x, z, r, 0, Math.PI * 2)
      g.fill()
    }
    dot(0, -280, 370, '#eec884')
    dot(0, -280, 358, '#52866f')
    dot(-118, -246, 71, '#146553')
    for (const [x, z, h] of peaks) {
      dot(x, z, h, '#75837c')
      dot(x, z, h * 0.47, '#c8d6c5')
    }
    g.strokeStyle = '#eeddb7'
    g.lineWidth = 6
    for (const [x, z, a, b] of routes) {
      g.beginPath()
      g.moveTo(x, z)
      g.lineTo(a, b)
      g.stroke()
    }
    g.beginPath()
    g.arc(0, 0, 45, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(0, 72)
    g.stroke()
    g.textAlign = 'center'
    g.font = 'bold 25px system-ui'
    g.lineWidth = 7
    g.strokeStyle = '#1c3742'
    for (const [name, x, z] of places) {
      dot(x, z, 13, '#293541')
      g.strokeText(name, x, z - 26)
      g.fillStyle = 'white'
      g.fillText(name, x, z - 26)
    }
    for (const car of cars) dot(car.position.x, car.position.z, 9, '#5cffff')
    dot(bird.x, bird.z, 10, '#ff8cc8')
    if (missions.goal) {
      dot(...missions.goal, 18, '#ffbb27')
      dot(...missions.goal, 8, '#533616')
    }
    dot(p.x, p.z, 12, '#132439')
    dot(p.x, p.z, 8, 'white')
  }
  el('atlas').addEventListener('click', draw)
  el('closeMap').onclick = () => el('mapDialog').close()
}
