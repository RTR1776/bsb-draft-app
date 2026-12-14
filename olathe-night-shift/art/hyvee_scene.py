"""Author the Ridgeview grocery exterior. Local +u is right when facing the store.
blender -b -t 2 --python-exit-code 1 -P art/hyvee_scene.py
Pass -- export with the saved .blend to publish mesh edits without rebuilding.
"""
from pathlib import Path
import sys, json, random
import bpy
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from landmark_model import Block
from export_library import export

def pack(layout):
    export(layout,asset="hyvee",scale=460,required=('brick','wall','glass','metal','room','light'))

if 'export' in sys.argv:
    layout=json.loads((here/'hyvee.json').read_text())
    layout.pop('meshes')
    pack(layout)
    sys.exit(0)

bpy.ops.wm.read_factory_settings(use_empty=True)
m=Block((2195,0,-3290))
rng=random.Random(18101)
def pt(u,y,v):return (2194.5-u,y,-3322.5-v+.011*u)
def box(kind,color,u,y,v,w,h,d):
    m.box(kind,color,*pt(u,y,v),w,h,d,-.011)
def rod(kind,color,a,b,r,n=6):
    m.rod(kind,color,pt(*a),pt(*b),r,n)
def panel(kind,color,*points):
    m.panel(kind,color,*(pt(*p) for p in points))
def wall(kind,col,l,r,b,t,v):
    panel(kind,col,(l,b,v),(r,b,v),(r,t,v),(l,t,v))
def flat(kind,col,l,r,y,a,b):
    panel(kind,col,(l,y,a),(r,y,a),(r,y,b),(l,y,b))
def post(u,v,r):
    x,_,z=pt(u,0,v)
    m.post(x,z,r)
signs=[]
def lettering(name,u,y,v,w,h,tint):
    signs.append([name,*pt(u,y,v),w,h,tint])
cream=0xe2d7bc
stone=0xbbad94
brick=0x985843
trim=0xeee5cf
green=0x195348
rail=0x212d30
steel=0x949a9b
gold=0xffedc1
red=0xff182c
m.section='01  Grocery shell'
footprint=next(b['points'] for b in json.loads((here/'ridgeview.json').read_text())['buildings'] if b['osm']==150946848)
# Preserve the stepped loading docks and service returns from the footprint.
m.slab('wall',0x9c9489,footprint,7.32,.21)
for i in range(3,12):
    a,b=footprint[i],footprint[i+1]
    m.edge('brick',brick,a,b,3.65,7.3,.18)
    m.edge('wall',stone,a,b,6.85,1.42,.22)
    m.edge('metal',rail,a,b,7.62,.17,.29)
for i in range(13):
    u,v=rng.uniform(-36,36),rng.uniform(-58,-14)
    box('metal',0x747978,u,7.73,v,4.12,.75,2.53)
    box('metal',0xb9bcba,u,8.16,v,4.26,.15,2.67)
    for x in (u-.98,u+.98):rod('metal',0x394343,(x,8.26,v),(x,8.32,v),.71,9)
for v in (-19,-43,-59):
    box('metal',0x5b5c59,-47.89,1.74,v,.16,3.4,4.2)
    box('wall',cream,-48.14,3.55,v,.82,.16,4.7)

m.section='02  Stepped brick piers and projecting crown'
# Three levels of relief above the transom. Base, cap and shadow joint are
# separate surfaces so they retain their silhouettes at the player's eye.
for l,r,d,h,col in [(-47.6,-34,.87,8.48,brick),(-34,-25,-1.7,7.81,cream),
                     (-25,-17,-.94,8.79,cream),(-17,-10,1.12,12.63,brick),
                     (-10,10,.15,11.85,cream),(10,17,1.12,12.63,brick),
                     (17,25,-.94,8.79,cream),(25,34,-1.7,7.81,cream),
                     (34,42.77,3.64,9.01,brick)]:
    u=(l+r)/2
    box('brick' if col==brick else 'wall',col,u,(6.25+h)/2,d-4.3,r-l,h-6.25,8.6)
    for y,dy,v,c in [(h-.48,.088,.09,stone),(h-.23,.25,.17,trim),(h,.18,.23,rail)]:
        box('metal' if c==rail else 'wall',c,u,y,d+v*.5,r-l+.12,dy,v+.06)
    box('metal',0x384440,u,6.27,d+.01,r-l,.14,.33)
    if abs(u)==13.5:
        for j in range(-2,3):
            box('wall',stone,u+j*1.08,10.21,d+.044,.109,2.03,.12)
        box('wall',cream,u,8.92,d+.134,5.85,.18,.31)
for u,v,w in [(-46.9,1,1.42),(-34.1,.84,1.28),(-25.1,-.52,.9),(-16.52,1.2,1.01),
               (-10.36,1.24,.96),(10.36,1.24,.96),(16.52,1.2,1.01),(25.1,-.52,.9),(34.15,3.74,1.13),(42.15,3.74,1.16)]:
    box('brick',brick,u,3.27,v-1.68,w,6.54,3.39)
    box('wall',stone,u,.43,v-1.64,w+.16,.71,3.55)
    box('wall',cream,u,4.14,v-1.66,w+.12,.23,3.58)
    box('wall',cream,u,6.21,v-1.66,w+.21,.23,3.6)
# Lettering is drawn in one atlas at run time.
lettering('Hy-Vee',0,9.24,.34,12.93,3.54,red)
box('metal',0x3c3835,0,4.249,.09,20.1,1.16,.48)
for text,u,w,c in [('FOOD',-7.2,3.08,red),('CommunityAmerica',0,6.06,0x87c7ff),('PHARMACY',6.83,5.17,red)]:
    lettering(text,u,4.28,.398,w,.665,c)
box('brick',brick,0,1.923,-.211,9.27,3.72,.78)
for u in [-3.85,3.85]:
    box('metal',rail,u,3.39,.4,.4,.19,.49)
    box('light',gold,u,3.278,.4,.28,.038,.29)
lettering('MARKET GRILLE',-40.86,7.15,1.01,10.57,.914,trim)
lettering('DRIVE THRU',38.7,7.23,3.81,6.96,.91,trim)

m.section='03  Clerestory and automatic doors'
def glazing(l,r,b,t,v,count,doors=False):
    for j in range(count):
        a=l+(r-l)*j/count
        c=l+(r-l)*(j+1)/count
        wall('glass',rng.choice([0xcbd9e5,0xbecfd3,0xcbd4d5]),a,c,b,t,v)
    for i in range(count+1):
        u=l+(r-l)*i/count
        box('metal',rail,u,(t+b)/2,v,.087,t-b,.163)
    for y in (b,t):box('metal',rail,(l+r)/2,y,v,r-l,.118,.168)
    if doors:
        for y in [.33,2.86,3.64]:box('metal',rail,(l+r)/2,y,v,r-l,.122,.18)
        for j in [-1,1]:
            u=(l+r)/2+j*.72
            box('metal',steel,u,1.01,v+.087,1.3,.06,.045)
            box('metal',0xf6c450,u,1.58,v+.095,.318,.217,.03)
        box('metal',rail,(l+r)/2,3.02,v+.11,3.28,.32,.19)
        lettering('ENTRANCE',(l+r)/2,3.02,v+.225,2.34,.195,trim)
for s in [-1,1]:
    l,r=sorted([s*4.6,s*9.92])
    glazing(l,r,.68,3.74,-.13,3)
    box('brick',brick,(l+r)/2,.345,-.17,r-l,.69,.36)
    l,r=sorted([s*10.88,s*16])
    glazing(l,r,.14,5.98,.59,4,True)
    box('metal',0x55585b,(l+r)/2,.119,1.89,r-l,.037,2.32)
    for j in range(3):
        x=s*(11.35+2.08*j)
        rod('metal',0xc4c6ba,(x,.09,3.38),(x,1.06,3.38),.105,9)
        rod('metal',0xe4ad47,(x,.83,3.38),(x,.969,3.38),.11,9)
        post(x,3.38,.12)
for l,r,v in [(-46.15,-34.64,.392),(-33.48,-25.5,-1.88),(-24.57,-17.03,-1.22),
              (17.03,24.57,-1.22),(25.5,33.48,-1.88),(34.72,41.62,3.17)]:
    glazing(l,r,.82,4.09,v,round((r-l)/1.87))
    box('brick',brick,(l+r)/2,.444,v,r-l,.82,.42)
    box('wall',cream,(l+r)/2,.857,v,r-l+.12,.14,.62)
    box('wall',cream,(l+r)/2,5.22,v-.06,r-l,2.08,.36)
glazing(-9.91,9.91,4.84,6.21,.04,12)
m.section='04  Folded standing seam awnings'
for l,r,v,depth,y in [(-46.6,-34,.74,1.94,4.53),(-33.7,-17,-1.05,2.41,4.43),
                    (-17,-9.97,1.26,2.88,5.16),(9.97,17,1.26,2.88,5.16),
                    (17,33.7,-1.05,2.41,4.43),(34.5,41.96,3.64,2.42,4.86)]:
    u=(l+r)/2
    panel('metal',green,(l,y,v+depth),(r,y,v+depth),(r,y+1.33,v),(l,y+1.33,v))
    box('metal',green,u,y-.113,v+depth,r-l,.22,.22)
    box('metal',0x9caca5,u,y-.243,v+depth,r-l,.038,.13)
    for a in [l,r]:
        panel('metal',green,(a,y,v+depth),(a,y+1.33,v),(a,y,v))
    for j in range(round((r-l)/.55)+1):
        x=l+j*(r-l)/round((r-l)/.55)
        rod('metal',0x357264,(x,y+.027,v+depth),(x,y+1.36,v),.025,4)
    for j in range(int((r-l)/2.2)):
        x=l+1.31+j*2.2
        box('light',gold,x,y-.16,v+depth-.15,.26,.064,.22)

m.section='05  Lit aisles and vestibules'
wall('room',0xbcac94,-48,43,.1,7,-10.25)
flat('room',0x878678,-48,43,.081,-10,2.93)
flat('room',0xe1e0cf,-48,43,6.34,-10.7,.18)
for x in range(-45,43,4):
    box('light',0xfff3d5,x,6.155,-5.02,3.8,.077,.28)
    box('light',0xfff3d5,x,5.994,-2.72,3.8,.073,.23)
    if abs(abs(x)-13)<2:continue
    box('room',0x6e6d65,x,1.19,-6.07,3.89,2.18,.58)
    for i in range(4):
        for j in range(7):
            box('stock',rng.choice([0xe0b667,0xb65d43,0xdbd1a1,0x996f50,0x63888b,0x94a455]),x+j*.549-1.63,.43+i*.53,-5.62,.507,.42,.31)
        box('room',0xf0dbbb,x,.191+i*.53,-5.6,3.93,.071,.48)
for u in (-13.36,13.36):
    glazing(u-2.7,u+2.7,.12,3.8,-4.09,4)
    for d in (-2.67,2.67):box('room',0xc4baab,u+d,1.99,-1.7,.17,3.81,4.77)
m.section='06  Sidewalk and cart bays'
box('paving',0xc9c0b1,-2.21,.025,1.54,94.25,.142,8.34)
for u in (-29,-20.6,21.1,29):
    for x in (u-1.38,u+1.38):
        for v in (.52,3.32):
            rod('metal',steel,(x,.104,v),(x,1.06,v),.042)
            post(x,v,.064)
        rod('metal',steel,(x,1.05,.52),(x,1.05,3.32),.05)
    for j in range(5):
        v=1+j*.412
        for x in (u-.61,u+.62):
            box('metal',0x8e9997,x,.74,v,.814,.52,.558)
            rod('metal',0xa71325,(x-.42,1.118,v+.44),(x+.42,1.118,v+.44),.041)
            for k in (-.33,.33):rod('metal',rail,(x+k,.18,v),(x+k,.55,v),.081,5)
    x,y,z=pt(u,.5,1.95)
    m.barrier(x,z,2.52,2.81)
m.build()
pack(dict(poles=m.poles,walls=m.walls,signs=signs))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'Ridgeview-Hy-Vee.blend'),compress=True)
