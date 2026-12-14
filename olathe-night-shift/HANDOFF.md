# Olathe Night Shift

## Lone Elm and College Boulevard

The current westbound drive runs from the Hy-Vee curb to Foxfield. A linked drive goes from Foxfield through the Shops of Sunnybrook to Olathe Northwest. [Preview the five starts](https://olathe-night-shift.vercel.app/drive.html). Production builds from the game folder in the publishing repository. Run the commands below from the folder containing this file.

The game includes two new source modules in the offline page. Edit the shared courts, school, commercial façades, parking and scenery in `art/foxfield.js`. Edit the guided paths, camera cues and stop labels in `art/fox-ride.js`. Integrations are in `art/north.js`, `art/north-map.js`, `art/rail-run.js`, `art/ridgeview.js` and the unpacked sections of `index.html`. Run `python3 art/pack.py` after source edits. Run `python3 art/release.py` to refresh the downloadable build. The new geometry is procedural and is included in the game HTML.

## Previous Ridgeview release

- **Play (no sign-in):** [119th Street to Hy-Vee](https://olathe-night-shift.vercel.app/#ridgeview). Also try [Downtown Library](https://olathe-night-shift.vercel.app/#library), [Courthouse](https://olathe-night-shift.vercel.app/#court), and [the storefront](https://olathe-night-shift.vercel.app/#hyvee).
- **Released game source:** [9fe1570](https://github.com/RTR1776/bsb-draft-app/tree/9fe1570efba6b8410558744c0f0e0ba04314ee44/olathe-night-shift). The original source came from the [olathe-ridgeview-preview branch](https://github.com/RTR1776/bsb-draft-app/tree/olathe-ridgeview-preview/olathe-night-shift) at 640310b. The local copy has the same game files at its root.
- **Offline:** Download [Olathe-Play.zip](https://olathe-night-shift.vercel.app/Olathe-Play.zip), unzip, and open `Olathe-Night-Shift.html` locally. In either version, choose **Pause → Graphics → High** for the highest detail in WebGL. Touch devices default to Balanced.

## Start here

Run these commands from the repository root with Node 20 or newer and Python 3. The first command restores the two large Blender files and the offline ZIP from checked bundles.

```sh
python3 art/bundles.py
node build-web.mjs
node tests/web.mjs
python3 -m http.server 8080 -d public
```

Open `http://localhost:8080/#ridgeview`. The guided drive starts at the bridge. **Aerial** changes the camera; steering, braking or accelerating takes over. **Resume tour** restores the guide near its route. At Hy-Vee, **Walk to doors** and **Back to car** check the pedestrian and vehicle transitions. Keyboard driving uses WASD; phones have on-screen controls. Use a fresh browser profile to rule out stale service-worker caches.

The committed `index.html` is the standalone release. `art/pack.py` packs authored assets into it, and `build-web.mjs` creates the Vercel `public/` output and verifies the bundled game/archive checksums. Don't edit generated `public/` or `dist/` files by hand. Use `python3 art/release.py` when updating the offline package, then rebuild the web output.

## Maps and art

- **Ridgeview layout:** `art/ridgeview.json`; the compiler is `tools/ridgeview_map.py`. Keep [source and attribution notes](LOCATIONS.md) current when changing the map.
- **Editable Blender 4.3 scenes:** `art/Ridgeview-Hy-Vee.blend`, `art/County-Courthouse.blend` and [the library scene and commands](README.md#downtown-library-preview). Keep meter scale, origin and object pass names. Export from a copy before regenerating any scene: the generator can overwrite hand edits. The [README](README.md#rebuilding-ridgeview) has the export, pack and release commands.
- **Visual comparisons:** [Ridgeview](https://olathe-night-shift.vercel.app/ridgeview.html), [Courthouse](https://olathe-night-shift.vercel.app/court.html) and [Library](https://olathe-night-shift.vercel.app/library.html). Keep comparison frames outside the gameplay precache.

## Release checks and limits

With `@napi-rs/canvas` available, run `node tests/check.js`, `node tests/check.js 393 851` and `node tests/check.js 851 393`. These simulated views complement, not replace, real-browser tests. In a fresh desktop and phone-sized browser, check all three landmark links, guide/takeover, aerial camera and walk-to-doors; also check that the offline ZIP opens. Confirm any Vercel release is built from this game directory using `vercel.json`.

The storefronts and landmark dimensions are artistic reconstructions. Interiors behind glass are decorative; Hy-Vee is exterior-only. Physical-phone performance and touch feel still need verification. Next useful pass: check lower-powered physical phones along Ridgeview, then decide whether to add a walkable entrance or improve exterior detail based on frame time.
