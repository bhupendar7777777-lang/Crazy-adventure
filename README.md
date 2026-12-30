# Crazy Island · Island Signal

A storm has taken down the island radio network. Join Kai and Mira to reconnect the coast in a 16-mission open-world adventure. The playable radius is about 370 world units, up from 90 in Coastal Edition. Four cities and three villages share a road network, with jungle, mountain ridges and a beach between them.

## Play

Open the game in landscape and tap Play. The first Play tap requests fullscreen where supported. The expand button toggles fullscreen. Embedded browsers may limit it.

- Push the stick a little to walk or farther to run. Swipe to look. Use the hand button to talk to Kai, mount the giant chicken or enter a parked car.
- Tap Map for the current story, objective and island overview. The arrow shows straight-line distance. Roads can be faster than following the arrow across a mountain.
- Tap the clock to skip to a different time. One in-game day lasts 12 minutes of active play at normal frame rates. The simulation pauses in the map, menus and portrait view.
- Drive with the stick and Go. Hold Brake to stop and reverse. Hold Boost while accelerating to reach up to 137 km/h. Swipe to look freely and tap ◎ to follow the car again. Exit parks the car.
- Try the Vela GT, Pulse EV and Ridge X. These are original fictional designs. The nine parked cars are driveable. Passing traffic and pedestrians are ambient scenery with simplified movement, without full collision physics.
- On desktop use WASD, Shift to run, Space to jump, E to interact, P to pause, M for the map, B for boost and C to center the driving camera. Use W/S for throttle and brake.

The game saves mission checkpoints and the coins collected at each checkpoint in local browser storage when available. Reloading restarts the current mission from its checkpoint. Cars return to their starting locations. Choose New Story on the menu to reset after confirming. Pausing and returning to the menu keeps the active session intact.

## Campaign

1. Find Kai and return five of the 20 coins.
2. Carry the radio from Sol Mar to the beach.
3. Complete the 12-gate circuit in 60 seconds.
4. Find the three mushrooms in the forest.
5. Climb to the first lookout on foot.
6. Meet Mira on the east sidewalk in Nova Bay.
7. Stop beside Mira in a car and take her to Coral Glen.
8. Pass the highway beacon at 85 km/h or faster.
9. Hold position at three Meridian consoles for two seconds each on foot.
10. Drive the Cedar Vale relay in 48 seconds.
11. Recover three transmitter cells in Emerald Jungle on foot.
12. Ride the giant chicken north to the ranger camp.
13. Jump by the mountain beacon to receive a transmission.
14. Inspect the Skyport runway lights at night.
15. Park at Cloudrest to collect the battery.
16. Complete the final relay to Sol Mar in 52 seconds.

Timed drives reset if you exit the car or run out of time. Follow the arrow back to the first gate. After the finale you can keep exploring.

## Graphics

Auto adjusts resolution based on measured frame rate. Performance reduces resolution, disables directional shadows and limits foliage and building distance. High uses a larger fixed drawing buffer and extends visibility. Return to the main menu from Pause to change modes. Actual performance varies by phone and browser.

## Hosting and source

Publish the root of main on GitHub Pages after merging. For local testing run `python3 -m http.server 8000` in this folder and open http://localhost:8000. The root index loads relative ES modules and local Three.js r160 under its MIT license. No build step, downloaded models or external asset services are required.

- `game.js` and `input.js` handle the simulation, camera, menu and controls.
- `geography.js`, `regions.js`, `roads.js`, `land.js`, `village.js` and `town.js` define the island, roads, settlements and vegetation.
- `actors.js`, `cars.js` and `life.js` handle the player, vehicles and ambient population.
- `tasks.js`, `campaign.js` and `atlas.js` manage checkpoints, missions and navigation.
- `shapes.js`, `surfaces.js`, `lights.js` and `day.js` handle geometry, materials and lighting.

All game modules are under `js/`.
