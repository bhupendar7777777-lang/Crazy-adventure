# Crazy Island · Coastal Edition

Explore an island on foot, by car or on a giant chicken. This Three.js game runs in a landscape phone browser with WebGL. The playable radius is about 90 world units, up from 40 in V1.

## Play

Turn your phone sideways and tap Play. Use How to Play for controls. Pause and choose Main Menu to change graphics and resume without losing progress. Reloading starts a new game.

The Graphics button cycles through three presets.

- **Auto** adjusts rendering resolution with the measured frame rate.
- **Performance** disables the directional shadow map and reduces resolution and foliage distance.
- **High** uses a larger fixed drawing buffer and draws foliage farther away.

The game requests fullscreen on the first Play tap on supported browsers. Use the top-right expand button to toggle it. Browser or embedded-view restrictions may keep the address bar visible.

Push the left stick a little to walk or farther to run. Swipe right to look right and left to look left. Tap Jump to jump. The hand button changes as you approach the villager, chicken or one of three cars.

Tap Drive beside a car. Hold Go with your right thumb and steer with your left. Hold Brake to slow down and then reverse. Tap Exit to park and get out. The camera follows the car when moving and gives you time to look around after a swipe.

On desktop use WASD or arrows, Shift to run, Space to jump, E to interact, P to pause and drag to look. In a car use W/S to drive or reverse and A/D to steer.

## Follow the gold arrow

The arrow shows the direction and straight-line distance to your next goal. Go around buildings and trees as needed.

1. Talk to the villager, collect five coins and return. Previously collected coins count. There are 20 across the island.
2. Pick up the parcel in town and take it to the beach flag. Approach both markers on foot or in a vehicle.
3. Drive to the checkered line on the east side of the ring road. Head north through the first gate and pass all 12 in order within 60 seconds. Return to the start if time expires or you exit the car.
4. Find three red mushrooms in the western forest.
5. Reach the snowy summit flag on foot.

You can keep exploring after the last task.

## Hosting

Publish the repository root on GitHub Pages. Use **Settings → Pages → Deploy from a branch → main → / (root)**. All URLs are relative. There is no build step or external asset host.

For local development run `python3 -m http.server 8000` here and open http://localhost:8000. Use HTTP because the browser loads ES modules.

## Source

- `js/game.js` handles movement, interactions, collisions, camera and rendering.
- `js/input.js` handles pointers, keys, fullscreen and pause.
- `js/tasks.js` controls progression, checkpoints and navigation.
- `js/cars.js` builds the cars and simulates driving.
- `js/land.js`, `js/roads.js` and `js/village.js` build the terrain, streets, buildings and vegetation.
- `js/actors.js` builds the people, chicken and coins.
- `js/town.js` builds the storefronts and palms.
- `js/surfaces.js` creates texture tiles, the sky and cached sunlight shadows.
- `js/shapes.js` shares primitive geometry and batches rigid meshes.
- `vendor/` contains Three.js r160 and its MIT license.

The renderer uses adaptive resolution, shared terrain vertices, batched scenery and baked ground shading. Actual frame rate depends on the device and browser.
