"""Pack the Blender trees and the Park-Cherry block into the offline game."""
from pathlib import Path
import json,base64
here=Path(__file__).resolve().parent
def png(file):return 'data:image/png;base64,'+base64.b64encode((here/file).read_bytes()).decode()
def pack(s):
 data=dict(models=json.loads((here/'geometry.json').read_text()),sprig=png('sprig.png'),cards=[png('canopy%d.png'%k) for k in range(3)])
 forestCode=(here/'forest.js').read_text().replace('__GROVE__',json.dumps(data,separators=(',',':')))
 start,end='// BEGIN PARK CHERRY','// END PARK CHERRY'
 s=s[:s.index(start)+len(start)]+'\n'+(here/'park-cherry.js').read_text()+' '+s[s.index(end):]
 start,end='// BEGIN OLATHE GROUP','// END OLATHE GROUP'
 s=s[:s.index(start)+len(start)]+'\n'+(here/'olathe-group.js').read_text()+' '+s[s.index(end):]
 start="if(groupRender)groupRender.src='"
 pos=s.index(start)+len(start)
 s=s[:pos]+'data:image/webp;base64,'+base64.b64encode((here/'olathe-group.webp').read_bytes()).decode()+s[s.index("';",pos):]
 start,end='// BEGIN KANSAS AVENUE','// END KANSAS AVENUE'
 code=(here/'kansas-avenue.js').read_text().replace('  // INSERT NORTH',(here/'north.js').read_text().replace('__CREEK__',(here/'creek.json').read_text().strip()).replace('__GRAIN__',png('creek-grain.png'))).replace('  // INSERT WEST',(here/'west.js').read_text()).replace('  // INSERT HEDGE',(here/'hedge.js').read_text()).replace('  // INSERT BARBER',(here/'barber.js').read_text()).replace('  // INSERT LAUNDRY',(here/'laundry.js').read_text())
 s=s[:s.index(start)+len(start)]+'\n'+code+' '+s[s.index(end):]
 for marker,filename in [('RIDGEVIEW STORES','ridgeview.js'),('LANDMARK MESH','landmark.js'),('COUNTY COURTHOUSE','courthouse.js'),('SANTA FE LIBRARY','library.js'),('WEST MAP','west-map.js'),('ROAD AI','driving.js'),('REALTIME LIGHTING','realism.js'),('FASTBACK','fastback.js'),('PEOPLE','people.js'),('WALK','walk.js'),('COMET','comet.js'),('NEIGHBORHOOD','neighborhood.js')]:
  start,end='// BEGIN '+marker,'// END '+marker
  code=(here/filename).read_text().replace('__WEST__',(here/'west-map.json').read_text().strip())
  if marker=='RIDGEVIEW STORES':code=code.replace('  // INSERT FOXFIELD',(here/'foxfield.js').read_text()).replace('__HYVEE_KIT__',(here/'hyvee.json').read_text().strip())
  if marker=='COUNTY COURTHOUSE':code=code.replace('__COURTHOUSE__',(here/'courthouse.json').read_text().strip())
  if marker=='SANTA FE LIBRARY':code=code.replace('__LIBRARY_KIT__',(here/'library.json').read_text().strip())
  if marker=='WEST MAP':code=code.replace('__HEDGE__',(here/'hedge.json').read_text().strip())
  if marker=='WEST MAP':code+='\n'+(here/'north-map.js').read_text().replace('__FOX__',(here/'foxfield.json').read_text().strip()).replace('__NORTH__',(here/'north.json').read_text().strip()).replace('__RIDGEVIEW_MAP__',(here/'ridgeview.json').read_text().strip())
  if marker=='COMET':code+='\n'+(here/'fox-ride.js').read_text()+'\n'+(here/'rail-run.js').read_text()
  if marker=='PEOPLE':code=code.replace('__PORTRAIT__',(here/'portrait.json').read_text().strip())
  if marker=='PEOPLE':code+='\n'+(here/'grooming.js').read_text()
  if marker=='WALK':code+='\n'+(here/'salon.js').read_text()
  s=s[:s.index(start)+len(start)]+'\n'+code+' '+s[s.index(end):]
 for image,file in [('cover','west-cover.webp'),('impactFrame','impact.webp')]:
  if not (here/file).exists():continue
  key='<img id="'+image+'" alt="" src="'
  pos=s.index(key)+len(key)
  s=s[:pos]+'data:image/webp;base64,'+base64.b64encode((here/file).read_bytes()).decode()+s[s.index('"',pos):]
 views={f.stem[3:]:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted(here.glob('ave[0-9]*.webp')) if f.stem!='ave0'}
 key='const housePhoto=groupRender,streetViews='
 pos=s.index(key)+len(key)
 s=s[:pos]+json.dumps(views,separators=(',',':'))+s[s.index(',frameCache=',pos):]
 a,b='// BEGIN TREE ASSETS','// END TREE ASSETS'
 return s[:s.index(a)+len(a)]+'\n'+forestCode+' '+s[s.index(b):]
if __name__=='__main__':
 path=here.parent/'index.html'
 path.write_text(pack(path.read_text()))
