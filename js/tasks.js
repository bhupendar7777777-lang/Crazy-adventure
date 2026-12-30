import { chapter, story } from './campaign.js'
import { group, part, bake } from './shapes.js'
import { ground } from './land.js'
import { el, view } from './input.js'
const forest = [
  [-57, 12],
  [-67, 0],
  [-58, -15],
]
const pickup = [-5, 12],
  beach = [5, 72],
  summit = [-17, -65]
const track = Array.from({ length: 13 }, (_, i) => [
  45 * Math.cos((i * Math.PI) / 6),
  -45 * Math.sin((i * Math.PI) / 6),
])
export function tasks(scene, say, n, coins, cars, bird, saved) {
  const campaign = chapter(scene, bird)
  let checkpoint = null
  let stage = saved?.stage || 0,
    progress = 0,
    deadline = 0,
    goal = null,
    label = ''
  const parcel = group(scene, ...at(pickup))
  part(parcel, 'box', 0xb86320, 0, 0.55, 0, 1.15, 1, 1.15)
  part(parcel, 'box', 0xffd14a, 0, 0.55, 0, 0.23, 1.04, 1.17)
  bake(parcel)
  const mushrooms = forest.map((pos) => {
    const m = group(scene, ...at(pos))
    part(m, 'tube', 0xffe7cc, 0, 0.5, 0, 0.47, 1, 0.47)
    part(m, 'ball', 0xff4038, 0, 1, 0, 1.75, 1.1, 1.75)
    for (let i = -1; i <= 1; i++)
      part(
        m,
        'ball',
        0xffffff,
        i * 0.4,
        1.42 - 0.14 * Math.abs(i),
        0.1,
        0.29,
        0.18,
        0.29,
      )
    return bake(m)
  })
  for (const pos of [beach, summit]) {
    const pole = group(scene, ...at(pos))
    part(pole, 'tube', 0x674336, 0, 2, 0, 0.14, 4, 0.14)
    part(pole, 'box', 0xff5425, 1, 3.45, 0, 2, 1, 0.09)
    bake(pole)
  }
  const gate = group(scene)
  for (const s of [-1, 1])
    part(gate, 'tube', 0xffb000, s * 4, 2, 0, 0.21, 4, 0.21)
  for (let i = 0; i < 16; i++)
    part(
      gate,
      'box',
      i % 2 ? 0xffffff : 0x20304b,
      i * 0.5 - 3.75,
      4,
      0,
      0.5,
      0.48,
      0.3,
    )
  bake(gate)
  gate.visible = false
  if (stage > 2) parcel.visible = false
  if (stage > 4) mushrooms.forEach((m) => (m.visible = false))
  function at([x, z]) {
    return [x, ground(x, z), z]
  }
  function next(message) {
    stage++
    progress = 0
    say(story[stage]?.[1] || message)
    checkpoint = stage
  }
  function talk(total) {
    if (!stage) next('Find five gold coins and bring them back.')
    else if (stage === 1 && total >= 5)
      next('Coins returned! Pick up the package in town.')
    else
      say(
        stage === 1
          ? 'I need five coins. Follow the arrow!'
          : 'Thanks for helping out!',
      )
  }
  function update(p, total, vehicle, riding, time, jumping, night) {
    const distance = ([x, z]) => Math.hypot(p.x - x, p.z - z)
    const pair = (v) => [v.x, v.z]
    const nearest = (list) =>
      list
        .map((m) => pair(m.position))
        .sort((a, b) => distance(a) - distance(b))[0]
    const guide = (text, pos) => {
      label = text
      goal = pos
    }
    if (checkpoint !== null) {
      try {
        localStorage.setItem(
          'island.signal',
          JSON.stringify({
            stage: checkpoint,
            x: p.x,
            z: p.z,
            coins: coins.map((m) => !m.visible),
          }),
        )
      } catch {}
      checkpoint = null
    }
    gate.visible = false
    campaign({
      stage,
      progress,
      p,
      vehicle,
      riding,
      time,
      jumping,
      night,
      guide,
      next,
      say,
      distance,
      deadline,
      advance: () => progress++,
      reset: () => (progress = 0),
      start: (d) => (deadline = d),
    })
    if (stage === 0 || (stage === 1 && total >= 5)) {
      guide(
        vehicle || riding
          ? 'Get out and talk'
          : stage
            ? 'Return to Kai'
            : 'Talk to Kai',
        pair(n),
      )
    } else if (stage === 1) {
      guide(
        'Collect coins · ' + total + '/5',
        nearest(coins.filter((m) => m.visible)),
      )
    } else if (stage === 2) {
      guide(
        progress ? 'Deliver to beach' : 'Pick up parcel',
        progress ? beach : pickup,
      )
      if (distance(goal) < 3) {
        if (!progress) {
          progress = 1
          parcel.visible = false
          say('Take the parcel to the beach flag.')
        } else next('Delivered! Take a car to the race gate.')
      }
    } else if (stage === 3) {
      if (progress && (!vehicle || time >= deadline)) {
        progress = 0
        say('Race reset. Drive through the start gate to retry.')
      }
      if (!vehicle)
        guide(riding ? 'Get off and find a car' : 'Enter a car', nearest(cars))
      else {
        const pos = track[progress]
        gate.visible = true
        gate.position.set(...at(pos))
        gate.rotation.y = (progress * Math.PI) / 6
        guide(
          progress
            ? 'Gate ' + progress + '/12 · ' + Math.ceil(deadline - time) + 's'
            : 'Drive to race start',
          pos,
        )
        if (distance(pos) < 4.4) {
          if (progress === 0) {
            deadline = time + 60
            say('Beat 60 seconds! Follow the gates.')
          }
          if (++progress === track.length) {
            next('Race won! Find three forest mushrooms.')
            gate.visible = false
          }
        }
      }
    } else if (stage === 4) {
      guide('Find mushrooms · ' + progress + '/3', forest[progress])
      if (distance(goal) < 2.4) {
        mushrooms[progress++].visible = false
        if (progress === 3)
          next('Forest search complete! Reach the summit on foot.')
      }
    } else if (stage === 5) {
      guide(vehicle || riding ? 'Climb on foot' : 'Reach summit flag', summit)
      if (!vehicle && !riding && distance(summit) < 2.5)
        next('All five tasks complete! Keep exploring.')
    } else if (stage > 16) guide('All tasks complete', null)
    const text =
      stage > 16
        ? '16/16 · All tasks complete'
        : Math.max(1, stage) + '/16 · ' + label
    if (el('quest').textContent !== text) el('quest').textContent = text
    el('nav').hidden = !goal
    if (goal) {
      const angle = Math.atan2(goal[0] - p.x, p.z - goal[1]) + view.yaw
      el('arrow').style.transform = 'rotate(' + angle + 'rad)'
      const meters = Math.round(distance(goal)) + ' m'
      if (el('meters').textContent !== meters) el('meters').textContent = meters
    }
  }
  return {
    talk,
    update,
    get goal() {
      return goal
    },
    get stage() {
      return stage
    },
  }
}
