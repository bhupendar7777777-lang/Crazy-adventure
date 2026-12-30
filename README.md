# Crazy Island

A small third-person adventure for landscape Android browsers with WebGL. Explore the hills, talk to the villager, find 20 coins and ride the giant chicken. The villager needs five coins. Coins picked up before meeting the villager count, and completing the quest keeps your total intact.

## Play

Push the left stick a little to walk or farther to run. Swipe the world to rotate the camera. Tap Jump to clear fences. Tap Action near the villager or chicken to talk or ride. Get off before talking to the villager. Pause with the top-right button. Reloading starts a fresh session.

On desktop use WASD or the arrows, Shift to run, Space to jump, E to interact, P to pause and drag to look.

## Hosting

Publish the repository root on GitHub Pages. After merging, choose **Settings → Pages → Deploy from a branch → main → / (root)** and save. All URLs are relative. There is no build step or external asset host.

For local development, run `python3 -m http.server 8000` in this directory and open http://localhost:8000. Use HTTP because the browser loads ES modules.

## Files

- `js/game.js` runs the simulation, quest, HUD and camera.
- `js/input.js` handles touch, mouse and keyboard input.
- `js/land.js` creates the island, ocean and sky.
- `js/village.js` places houses, vegetation and coins.
- `js/actors.js` builds the people, chicken and coins.
- `js/shapes.js` shares primitive geometry and batches rigid meshes.
- `vendor/` contains Three.js r160 and its MIT license.

The renderer caps the pixel count and uses baked ground shading. Performance varies by GPU and browser. Test on a physical phone before release.
