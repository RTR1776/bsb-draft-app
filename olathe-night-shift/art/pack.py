"""Pack the Blender trees and the Park-Cherry block into the offline game."""
from pathlib import Path
import json,base64
here=Path(__file__).resolve().parent
def png(file):return 'data:image/png;base64,'+base64.b64encode((here/file).read_bytes()).decode()
def pack(s):
 data=dict(models=json.loads((here/'geometry.json').read_text()),sprig=png('sprig.png'),cards=[png('canopy%d.png'%k) for k in range(3)])
 code=(here/'forest.js').read_text().replace('__GROVE__',json.dumps(data,separators=(',',':')))
 start,end='// BEGIN PARK CHERRY','// END PARK CHERRY'
 s=s[:s.index(start)+len(start)]+'\n'+(here/'park-cherry.js').read_text()+' '+s[s.index(end):]
 a,b='// BEGIN TREE ASSETS','// END TREE ASSETS'
 return s[:s.index(a)+len(a)]+'\n'+code+' '+s[s.index(b):]
if __name__=='__main__':
 path=here.parent/'index.html'
 path.write_text(pack(path.read_text()))
