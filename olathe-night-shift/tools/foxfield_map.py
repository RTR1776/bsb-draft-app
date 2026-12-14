"""Olathe Northwest extension. Pass the two OSM XML files described in LOCATIONS.md."""
import math, sys, json
from xml.etree import ElementTree as ET
from pathlib import Path
root=Path(__file__).resolve().parents[1]
ways={}
for source in sys.argv[1:]:
    data=ET.parse(source)
    nodes={n.get('id'):[round((float(n.get('lon'))+94.8205)*111320*math.cos(math.radians(38.8815)),1),round((38.8815-float(n.get('lat')))*111320,1)] for n in data.iter('node')}
    for w in data.iter('way'):
        ways[int(w.get('id'))]=({t.get('k'):t.get('v') for t in w.findall('tag')},[nodes[p.get('ref')] for p in w.findall('nd')])
def join(*ids):
    result=[]
    for k in ids:
        pts=ways[abs(k)][1][::1 if k>0 else -1]
        if result and result[-1]==pts[0]:pts=pts[1:]
        result.extend(pts)
    return result
roads=[]
def street(key,ids,name='',w=7.6,pts=None,one=False,lot=False):
    name=name or ways[abs(ids[0])][0]['name']
    pts=pts or join(*ids)
    r=dict(key=key,name=name,points=pts,w=w,north=True,fox=True,kind='service' if lot else 'residential' if w<9 else 'secondary',ids=list(map(abs,ids)))
    if one:r.update(oneway=1,lanes=2)
    if lot:r['lot']=True
    roads.append(r)
street('lone119',[584475771],w=13.8,pts=join(584475771)[:9])
street('loneSouth',[13115618],w=12,pts=join(13115618)[9:])
street('lone',[1153389148,837490848,837490849,837490850,837490851,837490852,837490853],w=12.6)
street('entry',[956117958],w=6.9)
street('entryW',[956117956],w=6.9)
street('fox117',[237547056,13138113],w=8.4)
street('deer',[237547059],w=6.6)
street('deerUp',[959607173],w=6.6)
street('deerEnd',[237547053],w=7.6)
# The short street through the townhome complex is signed Terrace in Foxfield.
street('terrace',[237547069],'West 117th Terrace',8)
street('pool',[13125347],w=7.8)
street('court',[13134812])
street('garageA',[935436848],'Foxfield',6.3,lot=True)
street('garageB',[935436850],'Foxfield',6.3,lot=True)
street('rowWest',[],'Foxfield',6.1,[[-1108.7,-3730.7],[-1139,-3729],[-1144,-3734],[-1144,-3763],[-1138,-3770],[-1107.9,-3774.4]],lot=True)
# Motor courts are private drives. Trace their common stems, leaving the
# wide turning aprons to the modeled concrete pads around the garages.
for k,pts in enumerate([
    [[-1062.7,-3733],[-1062,-3710]],
    [[-968.8,-3701],[-968.7,-3686],[-992,-3686]],
    [[-1053,-3760],[-1078,-3760]],
    [[-1144,-3752],[-1173,-3752]],
    [[-1144,-3734],[-1153,-3711]],
    [[-1144,-3763],[-1155,-3793]]
]):
    street('court'+str(k),[],'Foxfield Driveway',6.8,pts,lot=True)
street('newRows',[],'Lone Elm Townhomes',7.6,[[-1215.5,-3564],[-1169,-3564],[-1169,-3519],[-1056,-3519],[-1056,-3652],[-1169,-3652],[-1169,-3564]],lot=True)
street('newMiddle',[],'Lone Elm Townhomes',7.6,[[-1169,-3564],[-1056,-3564]],lot=True)
street('newCourt',[],'Lone Elm Townhomes',7.6,[[-1169,-3608],[-1056,-3608]],lot=True)
for i in (230917101,230917098,230917086,230917087,230917103,1151117048,959607172,103854589,959607155,959607156,13125344,959607154,959607153,237548481):
    street('local'+str(i),[i])
street('elmN',[102381450,1454107185,1454107184],w=9.7,one=True)
street('elmS',[1454107186,1553541783,1454107187,102381419],w=9.7,one=True)
street('elmTop',[102381427],w=13.8)
street('collegeE',[567618403],w=10.7,pts=join(567618403)[:10],one=True)
street('collegeW',[740038579],w=10.7,pts=join(740038579)[9:],one=True)
street('collegeTurn',[],'College Boulevard',11,[[-1035.2,-5089],[-1029.6,-5106.4]])
street('w112',[237548511],w=10.7)
street('laverty',[237548473],w=10.5)
street('waterford',[237548491],w=11.8)
street('buddy',[956220915],"Buddy’s • Shell",8,lot=True)
street('buddyLink',[],"Buddy’s • Shell",9,[[-1220,-4806.7],[-1252.3,-4808.8]],lot=True)
street('plaza',[627946604],'Shops of Sunnybrook',9.2,lot=True)
street('lotA',[956244373],'Shops of Sunnybrook',7,lot=True)
street('lotB',[627946606],'Shops of Sunnybrook',7,lot=True)
street('driveway',[237548880],'Ravens Drive',10.8,lot=True)
street('campus',[237548886],'Olathe Northwest',10.7,lot=True)
street('bus',[237548885],'Ravens Drive',9.2,lot=True)
street('westLot',[],'West parking',7.2,[[-1029.8,-5114.2],[-1029.5,-5170],[-1143,-5171],[-1144.8,-5260.1]],lot=True)
street('eastLot',[],'East parking',7.2,[[-1029.5,-5170],[-879,-5170],[-878,-5267.7]],lot=True)
# Include true mapped envelopes south of 119th and along the northern residential blocks.
homes=[]
for i,(t,p) in ways.items():
    if t.get('building')!='house':continue
    (l,r),(a,b)=[(min(q),max(q)) for q in zip(*p)]
    x,z=(l+r)/2,(a+b)/2
    if (-1220<x<-815 and -3455<z<-3375) or (-1200<x<-1000 and -4880<z<-4005):
        homes.append([round(x,1),round(z,1),round(min(16,(r-l)*.86),1),round(min(16,(b-a)*.87),1),0])
# Original building footprints for aligning the commercial frontage.
outlines=[dict(id=i,points=p[:-1]) for i,(t,p) in ways.items() if t.get('building') and -1460<p[0][0]<-1230 and -5080<p[0][1]<-4770]
(root/'art/foxfield.json').write_text(json.dumps(dict(roads=roads,homes=homes,outlines=outlines),separators=(',',':'))+'\n')
print(len(roads),len(homes),len(outlines))
