// Split the standalone release into a small game page and cacheable image files.
// This build uses only Node built-ins. Vercel runs it inside olathe-night-shift.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const classic = [
  'classic.html', 'style.css', 'three.min.js', 'vehicles.js', 'fleet.js',
  'atmosphere.js', 'audio.js', 'world.js', 'network.js', 'game.js',
  'map.json', 'map-credits.txt', 'app.webmanifest', 'icon-192.png',
  'icon-512.png', 'three-LICENSE.txt'
];
mkdirSync('public/media', { recursive: true });
for (const file of classic) copyFileSync(file, 'public/' + file);
const bundles = JSON.parse(readFileSync('bundles/manifest.json', 'utf8'));
for (const file of ['West-Santa-Fe.blend', 'Olathe-Play.zip']) {
  const {parts, sha256} = bundles[file];
  const data = Buffer.concat(parts.map(name => readFileSync('bundles/' + name)));
  assert.equal(createHash('sha256').update(data).digest('hex'), sha256, 'Incomplete download ' + file);
  writeFileSync('public/' + file, data);
}

const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,16);
const source = readFileSync('index.html', 'utf8');
const core = new Set();
let page = source.replace(/data:image\/(png|webp);base64,([A-Za-z0-9+/=]+)/g, (_,type,data) => {
  const bytes = Buffer.from(data, 'base64');
  assert.equal(bytes.toString('base64'), data);
  const url = './media/' + hash(bytes) + '.' + type;
  writeFileSync('public/' + url, bytes);
  if (type === 'png') core.add(url);
  return url;
});
function replace(before, after) {
  assert(page.includes(before), 'Check the HTML build marker ' + before);
  page = page.replace(before, () => after);
}
const cover = page.match(/<img id="cover" alt="" src="([^"]+)"/)[1];
core.add(cover);
replace('<title>', '<meta property="og:title" content="Olathe Night Shift · 119th &amp; Lone Elm"><meta property="og:image" content="https://olathe-night-shift.vercel.app/drive-onw.jpg"><meta property="og:description" content="Drive the Trail 4×4 from Hy-Vee through Foxfield and Sunnybrook to Olathe Northwest."><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="./icon-192.png"><link rel="apple-touch-icon" href="./icon-192.png"><link rel="manifest" href="./app.webmanifest"><title>');
replace('if(!window.OLATHE_DISTRICT && \'serviceWorker\' in navigator', "if(typeof navigator!=='undefined' && 'serviceWorker' in navigator");
replace('if(groupRender)groupRender.src=', 'const groupPhotoUrl=');
replace('if(i===2){groupRender=housePhoto;', 'if(i===2){if(!housePhoto.src)housePhoto.src=groupPhotoUrl;groupRender=housePhoto;');
replace('<img id="impactFrame" alt="" src=', '<img id="impactFrame" alt="" loading="lazy" src=');
const footer = page.match(/<footer><span>[^<]+<\/span>/)[0];
replace(footer, '<footer><a href="./classic.html" id="classic">Classic · Taxi &amp; pursuit</a>');
replace('</style></head>', `
#classic{pointer-events:auto;color:#ffda93;background:#111d29dd;border:1px solid #ffda9366;border-radius:6px;text-decoration:none;padding:.68rem .85rem;font-size:.8rem;line-height:1.3;font-weight:650;letter-spacing:.01em}
#classic:hover,#classic:focus-visible{color:#182032;background:#ffda93}
@media(max-width:870px){#home footer{gap:.35rem}#classic{font-size:.72rem;max-width:8rem;padding:.48rem}}
@media(max-width:610px){#home footer{flex-direction:column-reverse;bottom:max(1.6vh,env(safe-area-inset-bottom))}#classic{max-width:none;padding:.23rem .7rem;border-color:transparent;background:none}#home .intro{height:70vh}}
@media(max-height:490px){#home footer{flex-direction:row;bottom:1.5vh}#home footer>div{width:auto;gap:.18rem}#home footer button,#classic{font-size:.67rem;padding:.48rem .42rem}#classic{max-width:8rem}}
</style></head>`);
const sw = readFileSync('sw.js','utf8');
const revision = hash(page + sw + classic.map(file => hash(readFileSync(file))).join(''));
const header = 'const revision=' + JSON.stringify(revision) + ', core=' + JSON.stringify(['./',...core]) +
               ', classic=' + JSON.stringify(classic) + ';\n';
writeFileSync('public/sw.js', header + sw);
writeFileSync('public/index.html', page);
assert(!page.includes('data:image/webp;base64,'));
console.log('West Santa Fe', revision, 'HTML bytes', Buffer.byteLength(source), '→', Buffer.byteLength(page));

// The review page is separate from the game and its offline precache.
for (const name of ['drive.html','drive-onw.jpg','drive-terrace.jpg','drive-austins.jpg','drive-buddys.jpg','drive-foxfield.jpg',
                    'library.html', 'library-before.jpg', 'library-after.jpg',
                    'library-coffee-before.jpg', 'library-coffee-after.jpg',
                    'court.html', 'court-before.jpg', 'court-after.jpg',
                    'court-day-before.jpg', 'court-day-after.jpg',
                    'ridgeview.html', 'ridgeview-before.jpg', 'ridgeview-after.jpg',
                    'pickup-before.jpg', 'pickup-after.jpg', 'hyvee-before.jpg', 'hyvee-after.jpg']) {
  copyFileSync('comparison/' + name, 'public/' + name);
}
