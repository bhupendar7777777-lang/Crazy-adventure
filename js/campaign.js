import { jungleSites } from './geography.js'
import { group, part, bake } from './shapes.js'
import { ground } from './land.js'
import { person } from './actors.js'

export const story = [
  [
    'The Blackout',
    'A storm cut the north coast off from Sol Mar. Find Kai at the crossing.',
  ],
  [
    'Spare Change',
    'Kai needs five coins to buy a replacement radio. Return them to him.',
  ],
  [
    'Special Delivery',
    'The radio is packed. Carry the parcel from town to the beach outpost.',
  ],
  [
    'The Qualifier',
    'Win a spot on the rescue team. Drive the ring in under 60 seconds.',
  ],
  [
    'Living Light',
    'The radio needs a signal booster. Find three glowing mushrooms in the forest.',
  ],
  [
    'First Contact',
    'Climb to the flag on foot. Listen for a transmission from the north.',
  ],
  [
    'The Engineer',
    'Mira is waiting on the east sidewalk in Nova Bay. Stop beside her on foot.',
  ],
  [
    'Last Cab',
    'Mira needs a lift to Coral Glen. Pick her up in a car and park at the depot.',
  ],
  [
    'Power Surge',
    'The bypass is clear. Reach 85 km/h on the westbound highway to charge the relay.',
  ],
  [
    'Silent Towers',
    'Restore the three towers in Meridian. Stand at each console on foot for two seconds.',
  ],
  [
    'Lost Signal',
    'Cedar Vale has gone quiet. Drive through the six relay gates before the signal fades.',
  ],
  [
    'Under the Canopy',
    'Search the jungle for three lost transmitter cells. Leave your car at the trailhead.',
  ],
  [
    'Feather Express',
    'A giant chicken is waiting by the trail. Ride it to the northern ranger camp.',
  ],
  [
    'Peak Frequency',
    'Climb the eastern ridge on foot and jump at the beacon to catch the signal.',
  ],
  [
    'Night Watch',
    'Skyport is still dark. Switch to night or wait for sunset, then inspect the runway lights.',
  ],
  [
    'Emergency Landing',
    'Follow the runway to Cloudrest and stop your car at the beacon to collect the last battery.',
  ],
  [
    'Light the Coast',
    'Drive south through the final relay chain. Return power to Sol Mar before the battery runs out.',
  ],
  [
    'Back on Air',
    'The coast is connected again. All sixteen missions are complete. Keep exploring!',
  ],
]
const routes = [
  [[201, -177]],
  [
    [201, -177],
    [192, -304],
  ],
  [[108, -320]],
  [
    [8, -300],
    [-8, -337],
    [22, -320],
  ],
  [
    [0, -320],
    [-94, -320],
    [-192, -320],
    [-192, -240],
    [-192, -160],
    [-160, -160],
  ],
  jungleSites,
  [
    [-157, -280],
    [-192, -448],
  ],
  [[90, -400]],
  [
    [-192, -480],
    [-150, -480],
    [-108, -480],
  ],
  [[0, -500]],
  [
    [0, -480],
    [0, -320],
    [0, -160],
    [0, -48],
    [0, 0],
  ],
]
export function chapter(scene, bird) {
  const mira = person(scene, true, 0xff6b46)
  mira.root.position.set(201, 1.4, -177)
  const beacon = group(scene)
  part(beacon, 'tube', 0x253144, 0, 0.79, 0, 0.28, 1.55, 0.28)
  part(beacon, 'orb', 0xffc52e, 0, 1.68, 0, 0.75, 0.75, 0.75)
  part(beacon, 'rim', 0x18efe8, 0, 0.18, 0, 3, 3, 0.4).rotation.x = Math.PI / 2
  bake(beacon)
  beacon.visible = false
  let held = 0,
    started = false
  return ({
    stage,
    progress,
    p,
    vehicle,
    riding,
    jumping,
    time,
    night,
    guide,
    next,
    say,
    advance,
    reset,
    deadline,
    start,
    distance,
  }) => {
    beacon.visible = false
    mira.root.visible = stage < 7 || (stage === 7 && !progress)
    if (stage < 6 || stage > 16) return
    const path = routes[stage - 6],
      point = path[progress]
    let goal = point,
      ok = distance(point) < 3.6
    const parked = vehicle && Math.abs(vehicle.speed) < 1
    const timed = stage === 10 || stage === 16
    if (timed && progress && (!vehicle || time >= deadline)) {
      reset()
      say('Signal lost. Drive back to the first gate.')
      return
    }
    let text = story[stage][0]
    switch (stage) {
      case 6:
        text = 'Meet Mira on foot'
        ok = ok && !vehicle && !riding
        break
      case 7:
        text = progress ? 'Park at Coral Glen' : 'Pick up Mira · stop car'
        ok = ok && parked
        break
      case 8:
        text = '85 km/h at the beacon'
        ok = distance(goal) < 10 && vehicle?.speed >= 85 / 3.6
        break
      case 9:
        held = ok && !vehicle && !riding ? held || time : 0
        text = held ? 'Calibrating…' : 'Stand by tower ' + (progress + 1)
        ok = held && time - held > 2
        if (ok) held = 0
        break
      case 10:
      case 16:
        text = progress
          ? 'Gate ' +
            progress +
            '/' +
            (path.length - 1) +
            ' · ' +
            Math.ceil(deadline - time) +
            's'
          : 'Drive to first gate'
        ok = vehicle && distance(goal) < 8
        if (ok && !progress) start(time + (stage === 10 ? 48 : 52))
        break
      case 11:
        text = 'Find cell on foot · ' + (progress + 1) + '/3'
        ok = ok && !vehicle && !riding
        break
      case 12:
        if (!started && !riding) {
          bird.set(-157, ground(-157, -280), -280)
          started = true
        }
        if (!riding) {
          goal = [bird.x, bird.z]
          text = 'Ride the chicken'
          ok = false
        } else if (!progress) {
          advance()
          return
        } else text = 'Ride to ranger camp'
        break
      case 13:
        text = 'Jump at the summit'
        ok = ok && jumping && !vehicle && !riding
        break
      case 14:
        text = night
          ? 'Check light ' + (progress + 1) + '/3'
          : 'Tap clock for night'
        ok = ok && night
        break
      case 15:
        text = 'Park at Cloudrest'
        ok = ok && parked
        break
    }
    guide(text, goal)
    beacon.position.set(goal[0], ground(...goal), goal[1])
    beacon.visible = true
    if (ok) {
      if (progress + 1 < path.length) advance()
      else {
        beacon.visible = false
        next(story[stage + 1][1])
      }
    }
  }
}
