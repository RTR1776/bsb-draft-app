# Olathe Night Shift

The North Cherry edition of an original browser driving game set in downtown Olathe, Kansas.

This directory is the root of the Olathe Night Shift Vercel project. The surrounding baseball application is independent. North Cherry is the default game. Choose **Classic · Taxi & pursuit** on the home screen for the [original game](CLASSIC.md), preserved at `classic.html`. Both editions use the original browser save key. When changing cached assets, bump the version in `sw.js`.

Open `index.html` in a WebGL browser or serve the folder with `python3 -m http.server 8000` and visit http://localhost:8000. The game is self-contained. Scores and best laps use browser storage.

Use WASD or arrow keys to drive, Space to slide, M for the map, J for jobs, T for weather, C for camera, E to enter or exit and R to recover or restart a race. Touch controls are included.

See [Graphics roadmap](Graphics-Roadmap.md) for the proposed upgrade and validation plan.

Map data © OpenStreetMap contributors, ODbL 1.0. See [copyright and licensing](https://www.openstreetmap.org/copyright). Map credits and data export are available in the game. Includes Three.js under the MIT license.

## North Cherry and East Park

Choose **Downtown tour** to see County Square Commons, Cherry Place and the Park-Cherry tower. Drag **Viewpoint** to move around the first eight stops. Use the arrows to move between places. Select the clock for rain, daylight and night. **Drive here** begins driving near the current stop. **Free drive** starts on East Park Street facing west. The race still begins on Santa Fe.

Pedestrians use articulated arm and leg movement. Running lights and lamp halos follow moving cars. Street lamp reflections follow the height of each fixture.

The corner model has a layered slate roof, arched windows, limestone details, awnings, lanterns, brick paving and evening lights. Street frontage positions are approximate. A browser without WebGL uses the district map fallback.

## Graphics settings

Start a circuit to drive east along Santa Fe. Visit the library from Downtown tour. Use the clock to try rain at night. In WebGL mode use Pause → Graphics to switch between High (planar reflections, headlight shadows) and Balanced (skyline cubemap, reduced rendering resolution and draw distance). Touch devices default to Balanced.

See [location notes](LOCATIONS.md) for public address sources and the limits of the modeling. Use Map & Credits on the title screen for the seventeen-stop directory. The skyline cubemap is generated. The road and storefront reflection passes in High use the current scene.

The game remains a single offline HTML document. Search for cityWorld, groundShader, afterglow, mirrorSetup and renderDistrict to locate the rendering code. No build step is needed.

## Blender

Open **art/North-Cherry.blend** in Blender 4.3 or later. Press F12 to render the scene. The five numbered cameras show North Cherry, the intersection, yarn shop, gallery and bakery. Select another camera in the Outliner and use Ctrl + Numpad 0 to switch. The geometry is grouped by location in the Outliner. Game geometry and the Blender scene share a metre scale. Camera framing, road material, background vegetation and lighting differ in the offline Cycles render.

An earlier bakery study is in `art/Olathe-Park-Street.blend`. Use Material Preview for the leaf cutouts and F12 for a Cycles render. The camera, signs, sidewalk, tables, tree meshes and branches are editable. Textures are packed. This is a street study assembled from the game meshes with Blender lighting and materials. Edits to that scene do not automatically change the game.

`art/Trees.blend` contains the three tree variants. Edit vertices in Edit Mode while keeping the existing UVs, vertex order and object names. To bake edited trees into the game, run from the project root with Blender and Python 3 available.

    blender -b art/Trees.blend -P art/export_trees.py
    python3 art/pack.py

The generator files are provided separately. Running `node sprig.js` inside art creates a new leaf texture. Running `blender -b --factory-startup -P art/grove.py` regenerates the original Trees.blend, geometry and distant bakes, overwriting tree edits. Use a copy for experiments. The game loads all trees from data embedded by pack.py, and uses instancing and distance-based switching in forest.js.

### Rebuild the block

The source for the new geometry is `art/park-cherry.js`. Edit it and run the commands below from the repository root. Packing updates index.html. The Node exporter reads the packed game, writes an intermediate mesh and material set to build/corner, and leaves the game unchanged. The final command replaces the generated North-Cherry.blend and renders an image. Save any hand edits to a separate copy first.

    python3 art/pack.py
    node art/export_corner.js
    blender -b art/Trees.blend -P art/create_corner.py

Use Node 20 or newer with @napi-rs/canvas installed. The game itself runs offline without these development dependencies.

### Regression checks

Run from the project root with Node.js and @napi-rs/canvas installed.

    node tests/check.js
    node tests/check.js 393 851
    node tests/check.js 851 393

These use a simulated DOM and 2D fallback. Reflection checks verify pass selection and matrices via a test renderer. Check for the final PASS line. Real browser performance, touchscreen feel and composite WebGL visuals require separate device testing. The graphics roadmap includes future work, including renderer modernization and field checks.
