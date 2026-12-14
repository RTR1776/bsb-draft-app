// Run after node build-web.mjs from the game root.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8'), web=readFileSync('public/index.html','utf8');
assert(web.includes('href="./classic.html"') && web.includes('href="./app.webmanifest"'));
assert(web.includes('id="impactTest"') && web.includes('id="pursuit"'));
assert(web.length < source.length*.3);
for(const hash of ['#foxfield','#terrace','#northwest','#onw','#lone-elm','#sunnybrook','#buddys','#austins','#ridgeview','#shops','#hyvee','#court','#courthouse','#steps','#library','#coffee','#plaza','#119th','#nelson','#north','#train','#roundabout','#barber','#chair','#comet-','#walk','#arcade','#hedge','#sunset'])assert(web.includes(hash),hash);
for(const name of ['northStart','railCam','takeWheel','rideAgain','barberStart','saveCut','cancelCut','copyLook','challenge','afterHours','interact','turnBack','cometCanvas','cometGun','cometExit'])assert(web.includes('id="'+name+'"'),name);
assert(!/__(?:FOX|HEDGE|WEST|PORTRAIT|GROVE|NORTH|GRAIN|CREEK|LIBRARY_KIT|HYVEE_KIT|RIDGEVIEW_MAP|COURTHOUSE)__/.test(web));
let images=0;
for(const [,format,encoded] of source.matchAll(/data:image\/(png|webp);base64,([A-Za-z0-9+/=]+)/g)){
  const bytes=Buffer.from(encoded,'base64');
  const name='media/'+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.'+format;
  assert(web.includes(name),name);assert.deepEqual(bytes,readFileSync('public/'+name));images++;
}
assert(images>=30);
for(const file of ['West-Santa-Fe.blend','Olathe-Play.zip']){
  assert(web.includes(file));
  const expected=JSON.parse(readFileSync('bundles/manifest.json','utf8'))[file];
  assert.equal(createHash('sha256').update(readFileSync('public/'+file)).digest('hex'),expected.sha256);
}
const events={};
const sw=readFileSync('public/sw.js','utf8');
const files=vm.runInNewContext(sw+'\n[...core,...classic]',{self:{addEventListener:(event,handler)=>events[event]=handler}});
for(const file of files) assert(statSync('public/'+(file==='./'?'index.html':file)).isFile(),file);
assert(events.install && events.fetch && events.activate);
console.log('Verified',images,'original media references, both downloads and',files.length,'precache URLs');
const comparison=readFileSync('public/library.html','utf8');
for(const name of ['library-before','library-after','library-coffee-before','library-coffee-after']){
  assert(statSync('public/'+name+'.jpg').size>10000);
  assert(!web.includes(name+'.jpg')&&!sw.includes(name+'.jpg'),'comparison should stay off the play path');
}
assert(comparison.includes('./#library')&&comparison.includes('./#plaza'));
assert(statSync('art/library.json').size<320*1024);

const courtCompare=readFileSync('public/court.html','utf8');
for(const link of ['#court','#steps','#courthouse','#library'])assert(courtCompare.includes('href="./'+link+'"'));
for(const name of ['court-before','court-after','court-day-before','court-day-after']){
  assert(statSync('public/'+name+'.jpg').size>10000);
  assert(!web.includes(name+'.jpg')&&!sw.includes(name+'.jpg'),'comparison should stay off the play path');
}
assert(statSync('art/courthouse.json').size<340*1024);
assert(statSync('art/hyvee.json').size<280*1024);
console.log('Verified library and courthouse comparisons and landmark size budgets');

const driveCompare=readFileSync('public/ridgeview.html','utf8');
for(const link of ['#ridgeview','#shops','#hyvee'])assert(driveCompare.includes('href="./'+link+'"'));
for(const view of ['ridgeview','pickup','hyvee']){
  assert(driveCompare.includes('data-view="'+view+'"'));
  for(const suffix of ['-before.jpg','-after.jpg']){
    const file=view+suffix;
    assert(statSync('public/'+file).size>10000);
    assert(!web.includes(file)&&!sw.includes(file),'route captures should stay off the play path');
  }
}
console.log('Verified 119th route links and six comparison captures');

const drive=readFileSync('public/drive.html','utf8');
for(const route of ['onw','buddys','austins','foxfield','terrace']){
 assert(drive.includes("['"+route+"'")&&web.includes("'#"+route+"'"));
 assert(statSync('public/drive-'+route+'.jpg').size>100000);
 assert(!sw.includes('drive-'+route+'.jpg'));
}
console.log('Verified the drive gallery and five playable starts');
