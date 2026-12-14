# Olathe Night Shift

[Preview the Lone Elm drive](https://olathe-night-shift.vercel.app/drive.html) · [Play from Hy-Vee](https://olathe-night-shift.vercel.app/#foxfield) · [Download](https://olathe-night-shift.vercel.app/Olathe-Play.zip)

Select **119th St rides**. Follow the westbound lanes through Northgate, cross Mill Creek and turn north at Lone Elm. At 117th Terrace, **Aerial** shows the shared motor courts. **Continue to ONW** runs through Sunnybrook and ends at the high school. You can steer, walk or take the guided ride. See [location notes](LOCATIONS.md) for sources and artistic choices.

[Play 119th Street to Hy-Vee](https://olathe-night-shift.vercel.app/#ridgeview) · [Developer handoff](HANDOFF.md)

[Cross the 119th Street bridge](https://olathe-night-shift.vercel.app/#119th) · [Both roundabouts](https://olathe-night-shift.vercel.app/#nelson) · [Drive the roundabout](https://olathe-night-shift.vercel.app/#roundabout) · [Follow Prairie Rail](https://olathe-night-shift.vercel.app/#train) · [Start on Kansas Avenue](https://olathe-night-shift.vercel.app/#north)

![Trail 4×4 and southbound freight over Mill Creek](art/screens/119th.jpg)

## 119th to Hy-Vee

Choose **119th St** and then **119th to Hy-Vee**. The 4×4 crosses Mill Creek, rounds Northgate and heads east through Ridgeview. It turns into the store drive and stops by the crosswalks. The guided trip covers about 1.03 miles in 2 minutes 15 seconds of game time.

| Start on the live site | What to try |
| --- | --- |
| `/#ridgeview` | Ride from the bridge. Switch to **Aerial**, or steer, brake or accelerate to take the wheel. Use **Resume tour** near the route. |
| `/#shops` | Start near Millcreek Center and pass the stores on both sides of 119th. |
| `/#hyvee` | Use **Walk to doors** and hold **Walk** or **W**. **Back to car** walks back and gets in. Press **Go** or **W** to drive away. The store is an exterior. |
| `/ridgeview.html` | Compare the previous road end, parking lot approach and storefront using matched in-game views. |

![Trail 4×4 at the Ridgeview store entrance](comparison/hyvee-after.jpg)

The comparison uses 1408 × 792 WebGL frames with controls hidden. The baseline is the courthouse preview at `18dc494`. Both builds use identical vehicle transforms, camera positions, fields of view, times and weather. The old map stopped near Sonic. We placed the camera and vehicle beyond the old playable area for the two Hy-Vee comparisons. The images stay out of the gameplay download and precache.

### Rebuilding Ridgeview

The grocery exterior uses a 239,037-byte mesh kit with baked vertex occlusion. The in-game renderer supplies lettering, glass reflections and time-dependent lighting. The shelves disappear at distance. Nearby buildings share material batches and the parked vehicles share two meshes. The 47 map outlines and 17 road sections are in `art/ridgeview.json`. See [location and source notes](LOCATIONS.md). The map compiler takes an OpenStreetMap API v0.6 XML extract with the bounds in `tools/ridgeview_map.py`.

Open `art/Ridgeview-Hy-Vee.blend` in Blender 4.3, retaining the origin, scale and object passes. Export edits from the game directory with the following commands.

    blender -b art/Ridgeview-Hy-Vee.blend -t 2 --python-exit-code 1 -P art/hyvee_scene.py -- export
    python art/pack.py
    node build-web.mjs
    node tests/web.mjs
    node tests/check.js
    python -m http.server 8080 -d public

Running the Blender script without `-- export` recreates the base model and anchor data. Keep a separate copy of manual edits before regenerating. Run `python art/release.py` before the web build when refreshing the offline ZIP.

## Johnson County Courthouse preview

Open `/#court` on the preview host to start in the car on West Santa Fe at 6:44 PM. Hold **Go** or **W** to drive west. Choose **Walk to entrance** and hold **Walk** to climb the stairs. The glass doors mark the end of the playable exterior. Use `/#steps` to start on the plaza, `/#courthouse` for the viewpoint slider, or `/#library` to return to the library.

| Before this pass | Courthouse preview |
| --- | --- |
| ![Original courthouse](comparison/court-before.jpg) | ![Curved screen and lobby](comparison/court-after.jpg) |
| ![Driving on Santa Fe](art/screens/court-drive.jpg) | ![Courthouse plaza on foot](art/screens/court-walk.jpg) |

Drag the divider on `/court.html` at dusk or in the afternoon. The two builds use the same camera at (84, 4, −196) looking toward (44, 14, −278), a 58° vertical field of view, clear skies and 1408 × 792 WebGL frames. The baseline is the Downtown Library preview at `af8c82a`. Comparison images stay outside the game download and offline cache.

### Editing the courthouse

Open `art/County-Courthouse.blend` in Blender 4.3. Keep the object pass names, metre scale and origin. To export mesh edits with the existing lamp and collision anchors, run these commands from the game directory.

    blender -b art/County-Courthouse.blend -t 2 --python-exit-code 1 -P art/courthouse_scene.py -- export
    python art/pack.py
    node build-web.mjs
    node tests/web.mjs
    python -m http.server 8080 -d public

For layout changes, edit `art/courthouse_scene.py` and run `blender -b -t 2 --python-exit-code 1 -P art/courthouse_scene.py` instead of the first line. This regenerates both the model and the anchors and **overwrites the Blender file**. Use `python art/release.py` before the web build to refresh the offline ZIP when preparing a release.

The library and courthouse share a packed mesh reader and Blender exporter with per-vertex occlusion. The courthouse uses a 2.5 mm position grid. Its group has 20,562 mesh triangles with detail enabled. The measured change across Santa Fe at dusk was 13 additional draws and 7,602 additional triangles for the full scene. Both counts depend on the camera and graphics setting. The glass uses a sky approximation. Close details and then the full model switch off with distance. Weather, time and the visibility of the on-foot player follow the game simulation.

## Downtown Library preview

Open `/#library` on the preview host at 6:49 PM in the game. Drag **Viewpoint** to look along the frontage, then choose **Drive here**. Accelerate to drive west on Santa Fe or use **Walk the plaza** to stand between the two pools. The car stays at the curb. The direct starts are `/#plaza` on foot and `/#coffee` at the café window. The library is an exterior stop. The reading rooms and café are visible through glass.

For the interactive comparison open `/library.html`. These are 1440 × 810 WebGL frames captured in the game with the HUD hidden, clear weather and identical cameras. The baseline is the 119th Street release at `60d1c4d`. The main camera is at (232, 3.7, −229), aimed at (242, 6.35, −277), with a 58° vertical field of view. The game does not download the comparison images.

| Shipped 119th Street release | Library preview |
| --- | --- |
| ![Santa Fe before](comparison/library-before.jpg) | ![Santa Fe with the new library](comparison/library-after.jpg) |
| ![Café before](comparison/library-coffee-before.jpg) | ![New entrance and café](comparison/library-coffee-after.jpg) |

| Drive here | Walk the plaza |
| --- | --- |
| ![Library curb](art/screens/library-curb.jpg) | ![Walking between the pools](art/screens/library-plaza.jpg) |

### Edit the library together

Open `art/Downtown-Library.blend` in Blender 4.3. The seven collections separate the exterior, reading rooms, tower, entrance, plaza, furniture and art. Edit a mesh or its viewport material colour and save. Keep the game pass property on the mesh object. From the game folder run

    blender -b art/Downtown-Library.blend --python-exit-code 1 -P art/export_library.py
    python3 art/pack.py
    node build-web.mjs
    node tests/web.mjs
    python3 -m http.server 8080 --directory public

Open [the local game](http://localhost:8080/#library). The exporter bakes corner occlusion and packs indexed triangles and quads with 1/512-metre precision. The nine Blender batches share the existing lighting and fog. The plaza adds paths, signs, reflections, planting and animated fountain spray in `art/library.js`. The block uses 24,886 mesh triangles at close range with separate points and lines for the fountains. Distant views omit the small details.

Geometry-only exports reuse the collision boundaries and fountain anchors in `art/library.json`. To move a pool, fixture or other solid, update the anchors and geometry in `art/library_scene.py` together. Running that generator replaces the editable scene and its geometry kit, so keep any hand edits first. Run `python3 art/release.py` to refresh the offline archive after restoring the large Blender sources.

## Northgate and 119th

Choose **119th St** on the home screen. The guided ride follows North Kansas Avenue to Northgate, curves through the two-lane roundabout and crosses the twin spans. It returns south on Iowa Street. The full drive covers 4.61 miles. Use Nelson Road, East 120th, Woodland or Harold to explore beyond the route.

Steer, accelerate, brake or tap **Take wheel** to drive the Trail 4×4. When stopped, use E or **Get out**. Tap **Resume tour** near the route to continue, or use **Routes** to switch starts. The middle control cycles through the chase, aerial and locomotive cameras. Enable **Sound** to hear the passing train. Its two engines and 30 cars follow the rail alignment independently of the truck.

| At Northgate | Prairie Rail |
| --- | --- |
| ![Roundabout](art/screens/roundabout.jpg) | ![Freight](art/screens/freight.jpg) |

### Mill Creek art

The pairs below use the same game camera, route position, time of day and resolution. The gameplay renderer uses the Blender meshes directly, with a separate water shader. The geometry kit uses five shared meshes and one 256 × 256 texture. Most materials, including the train and 4×4 paint, use vertex colours.

| First playable pass | Creek vegetation and cast concrete |
| --- | --- |
| ![Early creek](art/screens/creek-before.jpg) | ![Detailed creek](art/screens/creek-after.jpg) |

Open `art/Mill-Creek.blend` in Blender 4.3. The collections hold four-metre parapet sections, limestone, sedge and prairie grass. Edit vertices in local space. Export the scene, then repack the game with the following commands.

    blender -b art/Mill-Creek.blend -P art/mill_creek.py -- export
    python art/pack.py

Running the Blender script without the export argument regenerates the source scene and texture. The procedural road, bridge, sky and rolling stock are built in `art/north.js`, `art/north-map.js` and `art/rail-run.js`. The mapped linework and approximate building envelopes come from `art/north.json`. See [location notes](LOCATIONS.md).

[Start outside Mike’s](https://olathe-night-shift.vercel.app/#barber) · [Try on a look](https://olathe-night-shift.vercel.app/#chair-1211) · [Play the arcade](https://olathe-night-shift.vercel.app/#arcade)

![Walking into Mike’s Barber Shop](art/screens/mikes.jpg)

## A walk on Kansas Avenue

Choose **Barber shop**. Press E or tap the highlighted action to leave the car, walk inside and sit in the middle chair. Drag to turn, use C to zoom and press 1–4 or tap a row to cycle hair, facial hair, eyewear and jacket. The four cuts, three facial hair styles, three eyewear options and five jackets give you 180 combinations.

**Keep look** or E saves the current outfit in this browser. **Cancel** or Escape restores the previous outfit. **Copy look link** lets a friend try your current combination. They choose whether to keep it. Full character previews and reflections need WebGL. The overhead fallback supports the walk and the outfit controls.

Choose **Walk out** and **To arcade** to head down the same sidewalk to the laundromat. Choose **Walk inside**, then **Play Neon Comet**. Win points in a 30-second round to unlock **Copy challenge link**. The recipient can play against that score and send one back. These friendly challenges encode a target in the link and have no server or shared leaderboard. Exit the laundry and use **To barber** to return to your car.

| In the barber chair | Live mirrors |
| --- | --- |
| ![Outfit preview](art/screens/chair.jpg) | ![Interior](art/screens/mirrors.jpg) |

## After Hours

[Start at the laundromat](https://olathe-night-shift.vercel.app/#walk) · [Full sunset drive](https://olathe-night-shift.vercel.app/#sunset) · [Beyond Parker](https://olathe-night-shift.vercel.app/#hedge) · [Neon Comet](https://olathe-night-shift.vercel.app/#arcade)

![Parking at the laundromat](art/screens/curbside.jpg)

**First visit.** Press E or tap **Get out**, then **Walk inside**. Follow the aisle to the cabinet. Steer to take over the guided walk, drag to look around or press C for first person. At the cabinet, choose **Play Neon Comet**. Click or tap the stars for 30 seconds. Q switches between the Pulse and Prism light guns. The wider Prism burst can clear several stars. Pulse scores double. The cabinet keeps the best result in this browser. Select **Exit**, **Walk out**, then **Get in** to drive away.

The fictional arcade only works in the cabinet. Xtreme Suds & Spin and Mike’s Barber Shop are the two walk-in interiors. The gameplay cameras follow the same 3D character outside and inside. The overhead fallback runs if WebGL is unavailable.

| Inside the laundry | Sunset on Santa Fe |
| --- | --- |
| ![After Hours](art/screens/after-hours.jpg) | ![Olathe View Road](art/screens/olathe-view.jpg) |

These images show the Three.js game scene with the interface hidden. They were captured using software-rendered OpenGL ES. The Blender studies are separate downloads.

[Play on Vercel](https://olathe-night-shift.vercel.app/) · [Impact test](https://olathe-night-shift.vercel.app/#impact) · [Police pursuit](https://olathe-night-shift.vercel.app/#pursuit) · [Classic](https://olathe-night-shift.vercel.app/classic.html)

This folder is the root of the Olathe Night Shift Vercel project. It runs independently of the baseball app at the repository root. The web build includes the original [Classic taxi and pursuit game](CLASSIC.md) and the installable web app.

Open `index.html` in a WebGL browser or serve the folder with `python3 -m http.server 8000` and visit http://localhost:8000. The game is self-contained. Scores and best laps use browser storage.

Use WASD or arrow keys to drive, Space to slide, M for the map, J for jobs, T for weather, C for camera, E to enter or exit and R to recover or restart a race. Touch controls are included.

See [Graphics roadmap](Graphics-Roadmap.md) for the proposed upgrade and validation plan.

Map data © OpenStreetMap contributors, ODbL 1.0. See [copyright and licensing](https://www.openstreetmap.org/copyright). Map credits and data export are available in the game. Includes Three.js under the MIT license.

## Vercel build

Run these commands from `olathe-night-shift`. The web build only needs Node.js. The simulation tests also need @napi-rs/canvas.

    node build-web.mjs
    GAME_FILE=public/index.html node tests/check.js
    python3 -m http.server 8000 --directory public

To work on the two largest Blender scenes after cloning, run `python3 art/bundles.py` once. It joins the pieces in `bundles/`, validates each SHA-256 and restores the editable projects to `art/`. The Vercel build automatically produces the complete scene and offline ZIP for players.

The build extracts the packed images into content-addressed files. The page loads tour stills on demand. The service worker saves the main game, tree textures, cover, Classic mode and viewed stills for offline use. The ZIP and Blender files are separate user-initiated downloads. The portable edition keeps the images embedded. Use `python3 art/release.py` to refresh the standalone HTML and downloads when game content changes, then rebuild the web edition.

## West Santa Fe

Choose **Drive west** for the full sunset route to Persimmon Drive, a start at Parker, or the original marked route to Parker. Choose **Police pursuit** for the timed run to Parker. The pursuit starts in evening rain with two patrol cars and oncoming traffic. Accelerate to start the timer. The game records the quickest successful run in browser storage. The chase ends after 85 seconds or 3.5 seconds at low speed with a unit nearby. Use **Sound** for the sirens. The rear camera is available on wider WebGL displays.

**Impact test** puts the car on South Kansas Avenue. Hold W or Go. Contact will pause the scene for inspection. Drag the camera slider in 3D and choose **Retry** to try a different angle. Use **Repair all** for a fresh car and city. You can also inspect with I while driving. Wall marks, broken windows, debris, vehicle dents, steering pull and speed loss reflect impact location and speed. The structural walls remain solid. Damage resets on a fresh event or return to the title screen.

**Build together** includes the local license plate editor, a downloadable Blender study and an offline game kit. The title illustration, selected 2D tour views and the 2D impact study are Cycles renders of exported geometry. 3D driving uses Three.js. See [the starter guide](Start-here.txt) for a two-person challenge.

Direct links include `#west`, `#pursuit`, `#impact`, `#build`, `#laundry`, `#homes`, `#park` and `#parker`.

## South Kansas Avenue, North Cherry and East Park

Choose **City tour** to see Olathe Group AA at 222 S Kansas Avenue, County Square Commons, Cherry Place and the Park-Cherry tower. Drag **Viewpoint** to move around the first 23 stops and the 11 West Santa Fe stops. Use the arrows to move between places. Select the clock for rain, daylight and night. **Drive here** begins driving near the current stop. **Free drive** starts on East Park Street facing west. The race still begins on Santa Fe.

Pedestrians use articulated arm and leg movement. Running lights and lamp halos follow moving cars. Street lamp reflections follow the height of each fixture.

The corner model has a layered slate roof, arched windows, limestone details, awnings, lanterns, brick paving and evening lights. Street frontage positions are approximate. Open the game with `#olathe-group` to go directly to the house. Browsers without WebGL show Blender views at the 15 Kansas Avenue and square stops. Driving and the other stops use the district map in that mode.

## From 222 to Johnson County Square

At the house, choose **Drive to JOCO**. Follow Kansas Avenue past Loula Street and Park Street to the art garden. Stop in the amber marker. **Walk to JOCO** moves the player from the street to the letters and leaves the car on Kansas Avenue. You can also start on foot with **Walk here** from any of the three square stops.

Direct links include `#olathe-group`, `#kansas-avenue` (the barber shop), `#square` (the performance lawn), and `#joco` (the letters). The street changes from South Kansas Avenue to North Kansas Avenue at Park. There is no through road across the green.

## Graphics settings

Start a circuit to drive east along Santa Fe. Visit the library from City tour. Use the clock to try rain at night. In WebGL mode use Pause → Graphics to switch between High (planar reflections, headlight shadows) and Balanced (skyline cubemap, reduced rendering resolution and draw distance). Touch devices default to Balanced.

See [location notes](LOCATIONS.md) for public address sources and the limits of the modeling. Use Map & Credits on the title screen for the 41-stop directory. The skyline cubemap is generated. The road and storefront reflection passes in High use the current scene.

The game remains a single offline HTML document. Search for cityWorld, groundShader, afterglow, mirrorSetup and renderDistrict to locate the rendering code. No build step is needed.

## Blender

The West Santa Fe scene contains metric geometry and numbered cameras for the houses, businesses, park and intersection. Edit `art/west-map.json`, `art/west.js`, `art/laundry.js` and `art/driving.js` to update the game. Use the following commands from the repository root with Node.js, @napi-rs/canvas, Blender 4.3 and ImageMagick available.

    python3 art/pack.py
    node art/export_corner.js --west
    SAMPLES=20 blender -b art/Trees.blend -P art/create_corner.py
    for n in 18 {30..40}; do convert build/corner/west$n.png -quality 86 art/ave$n.webp; done
    convert build/corner/west88.png -quality 90 art/west-cover.webp
    node art/export_corner.js --impact
    SHOTS=85 SAMPLES=23 blender -b art/Trees.blend -P art/create_corner.py
    convert build/corner/west85.png -quality 90 art/impact.webp
    python3 art/release.py

The release script re-packs the single HTML file, copies the West Santa Fe assets into dist and verifies the offline ZIP. The impact export runs the simulation through a glass collision. It renders from a separate scratch scene. Regenerate the West Santa Fe shots after updating the older Kansas Avenue views to keep the new laundry image.

**art/Kansas-Avenue.blend** opens at the JOCO letters. The other cameras cover the storefronts, stage, History Plaza and aerial view. These are Cycles studies of the game meshes, with separate lighting and background planting. Edit `art/kansas-avenue.js` to change the game. To regenerate the avenue and its fallback views, run the following commands from the project root.

    python3 art/pack.py
    node art/export_corner.js --avenue
    blender -b art/Trees.blend -P art/create_corner.py
    for n in 1 {17..29}; do convert build/corner/ave$n.png -quality 85 art/ave$n.webp; done
    python3 art/pack.py
    cp index.html dist/index.html
    cp art/Kansas-Avenue.blend dist/
    cp art/ave27.webp dist/JOCO.webp

You can select a subset of camera numbers with the environment variable `SHOTS=27,28` and set `SAMPLES=22` for a longer render. The front-end reads only the packed HTML.

Open **art/Olathe-Group-AA.blend** to inspect the house from the avenue, porch or front elevation. The editable game model lives in `art/olathe-group.js`. To refresh the house and map-mode still, run these commands from the project root. Use a copy to preserve any manual edits to the generated scene.

    python3 art/pack.py
    node art/export_corner.js --house
    blender -b art/Trees.blend -P art/create_corner.py
    convert build/corner/Olathe-Group-AA.png -quality 90 art/olathe-group.webp
    python3 art/pack.py
    cp index.html dist/index.html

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

### Kansas Avenue source

The shop architecture is in `art/barber.js`. Walking, chair controls, grooming and arcade challenges live in `art/walk.js`, `art/salon.js`, `art/grooming.js` and `art/comet.js`. Run `python3 art/bundles.py` once after cloning. Use `python3 art/pack.py` during development, then `python3 art/release.py` and `node build-web.mjs` together before releasing.

### Regression checks

Run from the project root with Node.js and @napi-rs/canvas installed.

    node tests/check.js
    node tests/check.js 393 851
    node tests/check.js 851 393

These use a simulated DOM and 2D fallback. Reflection checks verify pass selection and matrices via a test renderer. Check for the final PASS line. Real browser performance, touchscreen feel and composite WebGL visuals require separate device testing. The graphics roadmap includes future work, including renderer modernization and field checks.
