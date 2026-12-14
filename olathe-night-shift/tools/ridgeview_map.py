"""Build the 119th retail addition from one OpenStreetMap API v0.6 XML extract.

Map bounds W,S,E,N = -94.804,38.906,-94.788,38.918. Coordinates follow the
Mill Creek projection. © OpenStreetMap contributors, ODbL 1.0.
"""
import json
from math import radians, cos, hypot
from pathlib import Path
import sys
from xml.etree import ElementTree

root=ElementTree.parse(sys.argv[1])
out=Path(__file__).resolve().parents[1]/'art'
nodes={n.get('id'):[round((float(n.get('lon'))+94.8205)*111320*cos(radians(38.8815)),1),
                    round((38.8815-float(n.get('lat')))*111320,1)] for n in root.iter('node')}
p={int(w.get('id')):[nodes[k.get('ref')] for k in w.findall('nd')] for w in root.iter('way')}

def join(*ids):
    result=[]
    for i in ids:
        path=p[abs(i)][::1 if i>0 else -1]
        if result and result[-1]==path[0]:path=path[1:]
        result.extend(path)
    return result

roads=[]
def route(key,name,points,width=8,oneway=False,lot=False):
    r=dict(key=key,name=name,points=points,w=width,north=True,kind='service' if lot else 'secondary',ridge=True)
    if oneway:r.update(oneway=1,lanes=2)
    if lot:r['lot']=True
    roads.append(r)

# First vertices overlap the end of the original bridge roads exactly.
route('marketE','West 119th Street',join(13138126,1418059882,1418059883,1008262307,1008262308)[1:-1],9.7,True)
route('marketW','West 119th Street',[[2650.4,-3488.2]]+join(1008262302,1008262303,1008262304,1008294745,1008294746,1008294747,1008294748,28084384,1418059880)[:-1],9.7,True)
route('ridgeS','Ridgeview Road',join(38836591,1418059881,27827506)[-17:-3],9.3,True)
route('ridgeN','Ridgeview Road',join(108222629,1008294749,1008662320,1008662321,1008662322,1008662323)[5:],9.3,True)
route('sunset','South Sunset Drive',p[13131721],9.1)
route('oakview','North Oakview Street',p[1509601714])
route('lennox','Lennox Street',join(13124148,1008262306,208500700,1008689146),10.4)
route('ambassador','South Ambassador Street',p[190941658],8.7)
route('fellows','South Fellows Street',p[190941655])
route('terrace','West 118th Terrace',join(306197310,1008257554),7.7)
route('village','East 120th Street',p[13126742],9.3)
route('millcreek','Millcreek Center',p[208500701],7.84,False,True)
route('legacy','Legacy entrance',p[625119626],6.45,False,True)
route('inlet','Hy-Vee entrance',p[502799399],6.9,False,True)
route('outlet','119th Street exit',p[502799400],6.4,False,True)
route('store','Hy-Vee • Ridgeview',p[502799398],9,False,True)
route('service','Hy-Vee Center',p[502799401],7.4,False,True)
# Simplify tiny offsets on the larger residential outlines.
def clean(pts,e):
    a,b=pts[0],pts[-1]
    if len(pts)<3:return pts
    x,z=b[0]-a[0],b[1]-a[1]
    def dist(q):
        u,v=q[0]-a[0],q[1]-a[1]
        f=max(0,min(1,(x*u+z*v)/(x*x+z*z or 1)))
        return hypot(u-f*x,v-f*z)
    d,i=max((dist(pts[i]),i) for i in range(1,len(pts)-1))
    if d<e:return [a,b]
    return clean(pts[:i+1],e)[:-1]+clean(pts[i:],e)

campus={599450784:12.5,208500691:7.9,208500692:8.2,242669332:15.4}
apartments={480322504:12.4,1009593483:15.1,1009593485:11.2,1009593484:11.2,
            1009593475:12.2,1009593481:12.2,503132130:13.7}
for i in [503311164,503311163,503311161,503311158,503311160,503311159,
          503311156,503311154,503311155,503311152,503120008,503120004]:
    apartments[i]=9.46
retail=[242669317,242669314,242669308,502799410,480322502,480322503,
 1008406811,1008406810,1008406809,1008406808,1008406807,1008406806,
 1008406805,1008406804,230917084,230917093,1008278144,230917108,480322499,
 480322500,480322501,237818337,230917109,150946848]
buildings=[]
for i,h in {**campus,**apartments,**dict.fromkeys(retail,7.1)}.items():
    role='campus' if i in campus else 'housing' if i in apartments else 'shop'
    pts=clean(p[i],1.55 if role=='housing' else .54 if role=='campus' else .08)
    if i==150946848:h=12.7
    buildings.append(dict(points=pts[:-1],osm=i,west=True,height=h,role=role))
json.dump(dict(roads=roads,buildings=buildings),open(out/'ridgeview.json','w'),separators=(',',':'))
