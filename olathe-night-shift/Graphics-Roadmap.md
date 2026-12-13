# Olathe Night Shift | Graphics roadmap

## After Hours live renderer

The game now uses a local reflection cube for the car, sampled contact shading where depth textures are available, a reduced-resolution bloom pass and colour grading. A lower chase camera frames the rear fascia and street. The moving reflection uses simplified buildings, trees and light posts. Wet pavement and the downtown shop glass still use the separate high-quality reflection passes. The renderer culls static geometry by district and caps the number of pixels it shades per frame.

The next improvements toward the Cycles reference are light maps for stationary interiors, higher-detail material textures for visible storefronts and measured frame times on a real phone and a laptop. Match the camera position and sun angle for every comparison. Always capture the playable scene separately from the title artwork.

## Original milestones

**First milestone** — Drive east on Santa Fe from Cherry past the library to Water at dusk, then repeat in rain after dark. The driver should recognize the block without a map label, see the car reflected in shop glass and read the turn before reaching it. Preserve the six gates, original jobs and touch controls.

## Park and Cherry progress

The updated block now includes the two-story historic corner building, a layered turret roof, retail displays, a new office listing, pavers, lighting and a camera slider. Four new stops bring the tour to fifteen. The race and delivery routes retain their previous stops. The next priorities are to verify the exact shop entrance order, profile frame times on a physical phone, and extend the model north along Cherry. The offline Blender render is useful for checking geometry and shadows. Browser measurements still need to use the playable build.

## Canopy progress

The initial street, car and reflection upgrades are in the game. Three Blender trees now replace solid canopy shapes. Detailed meshes appear nearby and baked silhouettes take over at distance. The downtown tour now has eleven address sources and an editable Park Street study. General buildings still share window patterns. Next, compare the Park Street block with current street-level references, improve neighboring storefronts from those references and profile both graphics settings on real hardware.

## Original Santa Fe Circuit baseline

The Santa Fe Circuit HTML embeds Three.js r128, its map and game logic. Most buildings reuse seven painted window patterns. Road surfaces are flat strips. Rain changes pavement color, headlight beams are translucent planes, and trees use a handful of geometric shapes. The scene batches some objects across the entire district with frustum culling disabled. These are source findings. Full browser frame rates and visual comparisons still need to be measured.

## Work in this order

| Pass | Change | Acceptance check |
| --- | --- | --- |
| 0 · Establish a baseline | Save fixed camera positions at Cherry looking east, the library looking west, Water facing south, and the Park Street Pastry storefront. Fix random seeds, traffic, exposure and time for comparisons. Record a full lap. | Capture the same shots at noon, sunset and rainy night. Collect frame times, draw calls and triangle counts. Flag the 2D fallback separately. |
| 1 · Build one convincing block | Keep the mapped road centerlines. Model curb height, drainage, sloped entrances, sidewalk seams, crosswalk wear and asphalt repairs. Rebuild the library frontage, plaza, entrances and neighboring street walls with recessed windows and visible interiors. | Side-by-side stills from the chase camera and sidewalk show distinct storefronts, plausible scale and no floating signs or surface flicker. Check against cleared street references. |
| 2 · Make light interact with surfaces | Set up consistent color management, filmic tone mapping and an environment reflection map. Give asphalt, glass, metal and brick separate roughness and normal maps. Project headlights onto geometry, limit shadows to nearby lights and fade lamp pools into ambient lighting. | Headlights stop at walls. A wet lane catches streetlight reflections while adjacent dry concrete stays matte. Night signs, lane edges and the next gate remain readable. |
| 3 · Upgrade the car and street life | Build a detailed original fastback with separate wheels, tire sidewalls, brake lights, clear-coat paint and reflective glass. Animate front steering, wheel speed and suspension. Add varied tree silhouettes, benches and moving pedestrians with believable walking cycles. | Inspect a slow turn and hard stop in chase and street cameras. Tires meet pavement, wheels rotate in the correct direction and pedestrians stay clear of props. |
| 4 · Expand selectively | Extend the approved treatment along Water, Loula and Cherry, then Park Street and the courthouse. Use shared modular assets away from landmarks and progressively simpler models at distance. | Repeat the camera comparisons and finish a clean lap in dry and wet conditions. Confirm saved ghosts, route prompts, collisions and paint unlocks still work. |

## Implementation choices

- Keep the browser version and a downloadable offline build. Preserve the original HTML as a baseline. Extract renderer, map, vehicles and gameplay into modules before modifying the renderer. Upgrade Three.js in a separate change and retest the custom window shader, color handling and instancing.
- Work in roughly 100-meter blocks. Cull hidden blocks and instance repeated fixtures within each block. Load detailed models near the driver. Use compressed glTF meshes and texture atlases with mipmaps. Track asset author, license, source and attribution. Keep OpenStreetMap credits and mark inferred details.
- Use original or licensed street photography as reference. Verify facade widths, rooflines, window counts, materials, sign placement and curb offsets before modeling. Track missing references explicitly.
- Prioritize the road, architecture and fastback before adding bloom. Keep motion blur and depth of field off during driving. Use restrained glow only on bright sources. Cut reflection resolution, shadow distance and far vegetation first on mobile.

## Release targets

Proposed budgets, pending device measurements. Test the same 90-second route three times after warm-up on a named desktop GPU at 1080p and a physical Android phone in landscape. Record device, browser, resolution, median and 95th-percentile frame times. Run a ten-minute phone session to catch heat-related slowdowns.

| Target | Desktop high | Android balanced |
| --- | --- | --- |
| Typical frame rate | 60 fps | 30 fps |
| 95th-percentile frame time | ≤ 22 ms | ≤ 40 ms |
| Reflections | Local environment probes plus selective wet-road reflections | Prefiltered probes and inexpensive light streaks |
| Shadow quality | Nearby dynamic shadows | Short-range shadows and baked contact shading |

**Decision point** — Review the 12 paired views, two short driving clips and measured frame times before expanding the upgraded area. If the block still feels generic, correct its geometry, materials and lighting first. If it misses the frame budget, profile the slowest pass before reducing detail.
