export const cities = [
  ['Sol Mar', 0, 0],
  ['Nova Bay', 192, -160],
  ['Meridian', 0, -320],
  ['Skyport', -192, -480],
]
export const villages = [
  ['Cedar Vale', -192, -160],
  ['Coral Glen', 192, -320],
  ['Cloudrest', 0, -480],
]
export const places = [...cities, ...villages]
export const routes = [
  [-192, 0, 192, 0],
  ...[-160, -320, -480].map((z) => [-240, z, 240, z]),
  ...[-192, 0, 192].map((x) => [x, 0, x, -524]),
]
export function district(x, z) {
  let name = 'Highlands',
    best = 75
  for (const [label, a, b] of places) {
    const d = Math.hypot(x - a, z - b)
    if (d < best) {
      best = d
      name = label
    }
  }
  if (z > 65) return 'Sunset Beach'
  if (x < -45 && z < -185 && z > -305) return 'Emerald Jungle'
  return name
}
export const jungleSites = [
  [-138, -218],
  [-103, -250],
  [-150, -277],
]
export const peaks = [
  [90, -400, 44, 1160],
  [-95, -375, 28, 850],
  [288, -275, 38, 1350],
  [-277, -325, 50, 1630],
  [68, -565, 52, 1250],
  [-100, -557, 36, 950],
  [85, -94, 19, 420],
]
export function highway(x, z) {
  const dx = Math.min(Math.abs(x), Math.abs(Math.abs(x) - 192))
  const dz = Math.min(
    Math.abs(z),
    Math.abs(z + 160),
    Math.abs(z + 320),
    Math.abs(z + 480),
  )
  return Math.min(
    z <= 0 && z >= -530 ? dx : Infinity,
    Math.abs(x) < 245 ? dz : Infinity,
  )
}
