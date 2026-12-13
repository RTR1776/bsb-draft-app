"""Johnson County Courthouse. Run blender -b -t 2 -P art/courthouse_scene.py.

Use the game map for the footprint and the PCI profile for the top datum.
Panel rhythm, east arc, lobby depth and planting interpret the architect's
exterior photographs. The plaza is traversable, the glass defines its limit.
"""
import bpy, json, random, sys
from math import cos, sin, sqrt, pi, hypot, atan2
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from landmark_model import Block
from export_library import export

def pack(anchors):
    export(anchors,asset='courthouse',scale=400,
           required=('stone','glass','pier','metal','paving','room','fin'))

if 'export' in sys.argv:
    data=json.loads((here/'courthouse.json').read_text())
    data.pop('meshes')
    pack(data)
    sys.exit(0)

bpy.ops.wm.read_factory_settings(use_empty=True)
m=Block((43,0,-308))
box,rod,edge,slab,panel=m.box,m.rod,m.edge,m.slab,m.panel
rng=random.Random(150)
footprint=next(b['points'] for b in json.loads((here.parent/'map.json').read_text())['buildings']
               if b['name']=='Johnson County Courthouse')[:-1]
height=140*.3048
ink=0x1c2732
steel=0x515961
cap=0x9e9fa1
buff=0xdcc9aa
slate=0x514f4c
bronze=0x4b4139
pale=0xe3dfce
gold=0xffdfaa
plinth=.60
levels=[plinth,7.23,12.83,18.43,24.03,29.63,35.23,41.72]
lights=[]
trees=[(8.25,-245.31,7.8),(69.11,-242.38,6.8)]

def lerp(a,b,t):
    return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)

def step(a,b,dist):
    x,z=b[0]-a[0],b[1]-a[1]
    length=hypot(x,z)
    return -z*dist/length,x*dist/length

def offset(a,b,d):
    x,z=step(a,b,d)
    return (a[0]+x,a[1]+z),(b[0]+x,b[1]+z)

def face(kind,color,a,b,lo,hi,off=0):
    if off:a,b=offset(a,b,off)
    panel(kind,color,(a[0],lo,a[1]),(b[0],lo,b[1]),(b[0],hi,b[1]),(a[0],hi,a[1]))

def cornice(a,b,lo,hi,d,col,kind='metal'):
    # A thin folded sheet. Only the visible front and the soffit are needed.
    face(kind,col,a,b,lo,hi,d)
    p,q=offset(a,b,d)
    panel(kind,col,(a[0],lo,a[1]),(b[0],lo,b[1]),(q[0],lo,q[1]),(p[0],lo,p[1]))

def wallpath(s):
    # Circular arc fitted through the three long east elevations on the map.
    z=-257.2-s
    return (-114.6+sqrt(193.4**2-(z+336.9)**2),z)

def tower(s):
    return (36+.071*s+.00199*s*s,-255.7-s)

def glass_front(a,b,low,high,count,rails=(),deep=False):
    for i in range(count):
        p,q=lerp(a,b,i/count),lerp(a,b,(i+1)/count)
        face('glass',rng.choice([0xb1c9ce,0xb2c6cc,0xb5cbd5,0xb2c9d4]),p,q,low,high)
    dx,dz=step(a,b,.034)
    yaw=atan2(b[1]-a[1],b[0]-a[0])
    for j in range(count+1):
        x,z=lerp(a,b,j/count)
        box('metal',ink,x+dx,(low+high)/2,z+dz,.092,high-low,.248 if deep else .13,yaw)
        if deep:
            # Blue glass fins at the face of the tower catch low sunlight.
            box('fin',0x617681,x+dx*6,(low+high)/2,z+dz*6,.047,high-low,.31,yaw)
    for y in rails:
        edge('metal',ink,a,b,y,.093,.16,.013)

m.section='01  Buffalo limestone and precast'
# West side and north returns preserve the original stepped county outline.
end=tower(106.6)
outline=[end,*footprint[28:],footprint[0],footprint[2],(21.2,-255.72),(36,-255.72)]
outline.extend(tower(i*106.6/16) for i in range(1,16))
slab('pier',0x82827f,outline,41.63,.37)
for a,b in zip(outline[:22],outline[1:23]):
    length=hypot(b[0]-a[0],b[1]-a[1])
    if length<.01:continue
    face('pier',buff,a,b,.01,41.89)
    face('pier',0x816952,a,b,.025,3.23,.033)
    edge('metal',cap,a,b,41.93,.18,.24)
    if length<3.4:continue
    # Tall punched pairs recessed into panel joints on the western curve.
    bays=max(1,round(length/5.1))
    for j in range(bays):
        for i,y in enumerate(levels[:-1]):
            if i==0 and j%3==0:continue
            for u in (.37,.72):
                p,q=[lerp(a,b,(j+u+k)/bays) for k in (-.113,.113)]
                face('metal',ink,p,q,y+1.01,y+3.75,.058)
                face('fin',0x405363 if (i+j)%5 else 0x68777b,p,q,y+1.16,y+3.6,.072)
                face('pier',0xe1cdad,p,q,y+1.01,y+1.13,.15)

# The full-height blade on the southwest corner is uninterrupted buff stone.
box('pier',0xe1cfb8,17.09,21.336,-264.12,8.24,height,12.69)
box('pier',0xcaba9e,20.94,21.135,-256.57,.48,42.27,2.98)
box('pier',0xb9ac9b,17.24,.365,-256.56,7.85,.73,2.54)

m.section='02  Seven storeys of glass'
# A continuous concave east screen with light shelves and opaque spandrels.
front=((21.2,-255.68),tower(0))
stations=[tower(j*106.6/15) for j in range(16)]
for index,(a,b) in enumerate([front,*zip(stations,stations[1:])]):
    count=8 if index==0 else 4
    bottom=plinth if index<3 else 13.02
    glass_front(a,b,bottom,41.57,count,deep=True)
    cornice(a,b,41.59,42.08,1.18,ink)
    face('light',0xffe1ad,a,b,41.29,41.59,1.11)
    # The cornice also throws a thin line of light down the upper glazing.
    top_a,top_b=offset(a,b,-.82)
    face('light',0xcaa575,top_a,top_b,40.89,41.32)
    for i,(floor,top) in enumerate(zip(levels,levels[1:])):
        if top<bottom:continue
        if i:
            face('metal',0x293948,a,b,floor-1.07,floor,-.042)
            face('metal',0x51626b,a,b,floor-.077,floor,.11)
        face('metal',0x33404e,a,b,top-1.99,top-1.91,.064)
        # Deep window bays with visible slab soffits, fins and shadow lines.
        p,q=offset(a,b,-4.8)
        face('room',rng.choice([0xb9ac98,0xafa999,0xd4c6a9,0x948a77]),p,q,floor,top)
        for y,col in ((floor+.015,0x6d7476),(top-1.11,0xe6e2d9)):
            panel('room',col,(a[0],y,a[1]),(b[0],y,b[1]),(q[0],y,q[1]),(p[0],y,p[1]))
        if index<5 or (i+index)%3:
            c,d=offset(a,b,-2.02)
            face('light',0xffecc8 if (index+i)%4 else 0xd6ddd8,lerp(c,d,.15),lerp(c,d,.83),top-1.275,top-1.195)
    if index<6:
        x,z=lerp(a,b,.62)
        dx,dz=step(a,b,-1.07)
        rod('room',0xe9e1d1,(x+dx,bottom,z+dz),(x+dx,40.82,z+dz),.21,8)
        if index==0:
            for x in (23.38,33.24):
                rod('room',0xd3d0c2,(x,bottom,z+dz),(x,40.82,z+dz),.236,8)

# Return over the low concourse and roof terrace.
deck=[tower(13),tower(30),tower(56),tower(80),end]
deck+= [wallpath(s) for s in (105,87,65,48,32,18,9)]
slab('metal',0x687375,deck,12.84,.38)
m.section='03  Suspended limestone veil'
low,high=6.58,29.87
# Slanted leading edge in section. Fan the curved stone skin back from
# its projecting tip. Windows below are actual voids with four deep reveals.
def skin(s,y,d=0):
    x,z=wallpath(s)
    return (x+d*.923,y,z+d*(z+336.9)/193.4)

def band(a,b,lo,hi):
    for off,col in ((.34,0xe0ccb1),(-.61,0xbcae96)):
        panel('stone',col,skin(a,lo,off),skin(b,lo,off),skin(b,hi,off),skin(a,hi,off))

def reveal(a,b,lo,hi,colour=0xccbfa8,kind='stone'):
    panel(kind,colour,skin(a,lo,.34),skin(b,hi,.34),skin(b,hi,-.61),skin(a,lo,-.61))

for d in (.34,-.61):
    panel('stone',0xdac6ad,skin(2.2,low,d),skin(3.2,low,d),skin(3.2,high,d),skin(-10.8,high,d))
reveal(2.2,-10.8,low,high)
reveal(-10.8,3.2,high,high)
reveal(2.2,3.2,low,low)
# Staggered square recesses reference the pattern in the east elevation.
cells=[(4.9,23.3),(8.64,15.3),(11.57,24.6),(16.2,15.73),(18.45,23.47),
       (22.57,24.02),(24.95,14.43),(28.47,21.84),(31.13,12.55),(34.4,22.4),
       (37.24,15.46),(41.9,13.38),(44,24.52),(46.7,14.45),(50.53,22.57),
       (53.25,13.34),(56.12,23.05),(59.72,14.9),(63.45,21.33),(66.74,11.2),
       (69.46,16.12),(71.7,24.04),(74.53,13.55),(77.05,22.31),(79.15,10.48),
       (81.25,16.31),(83.67,22.57),(85.74,14.66),(88.41,10.91),(90.95,18.81),
       (93.6,24.22),(96.36,11.37),(99.61,21.43),(103,14.28)]
cursor=3.2
for i,(s,y) in enumerate(cells):
    a,b=s-.94,s+.94
    u,v=y-1.17,y+1.17
    band(cursor,a,low,high)
    band(a,b,low,u)
    band(a,b,v,high)
    for l,r,h,k in ((a,b,u,u),(b,a,v,v),(a,a,u,v),(b,b,v,u)):
        reveal(l,r,h,k,kind='reveal')
    # Set the glazing back inside the shell. Let individual rooms dim down.
    panel('recess',(0xffebb6,0xd2b184,0x80898e,0xb1a18a,0xe4c388)[i%5],
          skin(a,u,-.51),skin(b,u,-.51),skin(b,v,-.51),skin(a,v,-.51))
    for j,k in ((cursor,a),(a,b)):
        reveal(j,k,low,low,0xb9a486);reveal(k,j,high,high)
    cursor=b
band(cursor,106,low,high)
reveal(cursor,106,low,low);reveal(cursor,106,high,high);reveal(106,106,low,high)

m.section='04  Steel forks and ground gallery'
for j in range(8):
    s=7.1+j*12.86
    p=skin(s,.24,-.12)
    rod('metal',steel,p,skin(s,6.74,-.12),.315,10)
    for direction in (-1,1):
        rod('metal',0x495057,p,skin(s+direction*4.63,6.76,-.16),.515,4,.548)
    rod('pier',0x897e70,skin(s,0,-.12),skin(s,.52,-.12),.81,10)
for j in range(12):
    s=4+j*8.5
    a,b=wallpath(s),wallpath(s+8.5)
    a,b=offset(a,b,-2.63)
    glass_front(a,b,.24,12.79,5,(4.72,6.22,10.33))
    c,d=offset(a,b,-3.8)
    face('room',0xa69a89,c,d,.16,10)
    face('room',0xe3c286,c,d,3.7,4.13)
    panel('room',0xccc9bc,(a[0],5.42,a[1]),(b[0],5.42,b[1]),(d[0],5.42,d[1]),(c[0],5.42,c[1]))
    face('light',0xffe3ad,*offset(a,b,-1.48),5.29,5.395)
    dx,dz=step(a,b,-.92)
    rod('room',0xbeb5a9,(a[0]+dx,.26,a[1]+dz),(a[0]+dx,5.42,a[1]+dz),.25)


m.section='05  Entrance and atrium'
# Recessed vestibule meets the triangular return from the gallery.
entry_a,entry_b=(36,-257.8),(45.47,-257.8)
glass_front(entry_a,entry_b,.59,12.5,6,(3.37,4.73,8.38,11.82))
glass_front(entry_b,(45.61,-265.97),.59,12.51,5,(3.37,5.16,9.58))
glass_front((45.61,-265.97),(61.66,-257.26),.46,12.55,10,(3.58,5.18,9.91))
glass_front((61.66,-257.26),(61.34,-261.9),.46,12.55,3,(3.57,5.19))
atrium=[(36,-255.8),(45.52,-255.8),(60.53,-258.12),(62.61,-270.83),(36.56,-271.71)]
slab('metal',0x272f37,atrium,12.97,.73)
slab('room',0x90795f,atrium,12.54,.13)
slab('room',0x917e69,atrium,.49,.17)
box('room',0xbba68b,47.86,6.5,-271.14,23.7,12.24,.16)
box('room',0xc1b7a8,37.68,6.5,-266,1.07,12.25,9.96)
box('room',0x936145,46.96,2.69,-269.05,17.07,4.24,.26)
for x in (38.42,42.71,47.04,51.44,55.8):
    rod('room',0xcfcbc1,(x,.58,-268.44),(x,12.54,-268.44),.22,8)
    box('light',0xf2d697,x,5.06,-268.72,4.16,.08,.13)
    for z in (-267.68,-264.52):
        box('light',gold,x,12.34,z,2.93,.087,.16)
for j in range(3):
    x=38.37+j*2.41
    for side in (-1,1):
        x0=x+side*.59
        for off in (-.561,.561):
            box('metal',0x3d454a,x0+off,1.88,-257.63,.059,2.54,.135)
        box('metal',ink,x0,.715,-257.6,1.19,.21,.14)
        box('metal',steel,x0,3.17,-257.59,1.19,.084,.14)
        rod('fin',0xe7d3a0,(x0-.448*side,1.53,-257.51),(x0-.448*side,2.4,-257.51),.026,6)
    box('room',0xd8cec1,x,1.02,-265.4,2.24,.81,1.39)
# An original suspended mobile behind the angled glass, with warm pin spots.
for i in range(28):
    t=2*pi*i/28
    x,z=52.87+sin(t)*2.14,-264.95+cos(t)*1.73
    y=3.27+.96*sin(t*2)+.7*sin(t*3)
    rod('detail',(0x9c5939,0xcb9551,0xc7553d,0x8f7562,0x607f7f)[i%5],
        (x*.057+49.84,y,z),(x,11.8,z),.085,4,.049)
for j in range(16):
    p,q=[(52.87+2.29*sin(t*pi/8),11.89,-264.95+1.98*cos(t*pi/8)) for t in (j,j+1)]
    rod('light',gold,p,q,.059,4)
for x,z in [(45.29,-257.26),(58.65,-259.61)]:
    rod('metal',0x30363b,(x,.61,z),(x,12.72,z),.285,14)
    m.post(x,z,.29)
# Roof fascia, underside and supporting members.
canopy=[(35.9,-254.15),(58.93,-254.15),(61.36,-258.43),(36.1,-260.01)]
slab('metal',0x303841,canopy,13.13,.89)
slab('metal',0x89795d,canopy,12.636,.112)
for j in range(15):
    x=36.79+j*1.47
    box('metal',bronze,x,12.556,-255.92,.047,.08,3.44)
    if j%2==0:
        rod('light',gold,(x+.28,12.508,-254.98),(x+.28,12.59,-254.98),.119,7)
        lights.append([x+.28,12.447,-254.98])

m.section='06  Santa Fe forecourt'
# Four broad treads behind the pedestrian through-route.
box('paving',0xc4b9aa,38.3,.032,-246.69,74.29,.088,22.37)
box('paving',0xcbbfb1,39.23,.044,-248.22,33.17,.09,18.99)
box('paving',0xbcb4a9,41.76,.313,-258.4,30.4,.56,15.42)
for i in range(4):
    z=-249.12-i*.46
    box('paving',0xbab0a4,41.76,.149+i*.126,z,30.41,.142,.47)
    box('metal',0x726858,41.76,.215+i*.126,z+.21,30.42,.023,.054)
for x in (29.45,34.61,48.85,55.2):
    for z,h,base in [(-248.58,1.12,.09),(-251.24,1.59,.59)]:
        rod('metal',cap,(x,base,z),(x,h,z),.035,7)
        m.post(x,z,.072)
    rod('metal',0xaeb5b5,(x,1.12,-248.58),(x,1.59,-251.24),.039,8)
    m.barrier(x,-249.91,.1,2.66)
m.barrier(26.59,-253.5,.32,7)
m.barrier(56.91,-255.0,.32,10)
# Split stone plinth with inset sign and a return at the left of the stairs.
box('bench',0xd5c6ab,26.75,.81,-248.86,8.83,1.47,.7)
box('metal',0x343538,26.75,2.216,-248.96,8.8,1.49,.432)
box('bench',0xd1c3aa,22.48,1.46,-248.94,.33,2.81,.64)
box('bench',0xd7ccb6,30.96,.85,-248.97,.39,1.51,.9)
m.barrier(26.7,-248.9,9,.82)
for x in [14.2,17.4,20.6,23.8,27.05,30.36,33.68,37.06,40.47,43.83,47.29,50.66,54.08,57.53,60.92]:
    z=-238.21
    rod('metal',0x777f81,(x,.09,z),(x,1.04,z),.119,9)
    rod('metal',cap,(x,1.04,z),(x,1.1,z),.124,9)
    rod('metal',0x3c4344,(x,.08,z),(x,.164,z),.152,9)
    m.post(x,z,.139)
# Slabs of dark granite with a thin water sheet on top, facing Cherry Street.
for x,z,w,d in [(63.67,-248.39,7.94,1.19),(70.12,-254.07,1.23,10.3),
                 (74.43,-265.92,1.19,9.91)]:
    box('bench',0x3f4448,x,.518,z,w,.91,d)
    box('metal',0x77716b,x,.994,z,w+.03,.073,d+.03)
    box('water',0x536e79,x,1.041,z,w-.176,.038,d-.16)
    m.barrier(x,z,w,d)
box('paving',0xbbb6ac,73.53,.026,-280.2,16.39,.088,78.52)
for x,z,a in [(14,-244.18,0),(63.42,-244.78,-.16),(70.71,-250.1,.47),(73.83,-255.3,.32),
              (76.71,-261.78,1.61),(78.92,-269.5,1.51)]:
    box('bench',0xe8dfcc,x,.43,z,2.93,.44,.82,a)
    box('metal',slate,x,.154,z,2.44,.19,.58,a)
    for j in (-1,0,1):
        m.barrier(x+j*.94*cos(a),z+j*.94*sin(a),.91,.84)
for x,z in [(19.13,-242.41),(57.76,-244.83),(69.43,-248.45),(73.22,-260.26),(77.28,-273.07)]:
    rod('metal',ink,(x,.12,z),(x,4.66,z),.095,8)
    rod('light',0xf1e3c7,(x,4.67,z),(x,5.66,z),.094,8)
    rod('metal',ink,(x,5.66,z),(x,5.74,z),.098,8)
    lights.append([x,5.12,z])
    m.post(x,z,.093)
# Pole outside the veil. The cloth uses a tiny deformable grid in game.
pole=(63.46,-252.81)
rod('metal',0x555f69,(pole[0],.13,pole[1]),(pole[0],20.81,pole[1]),.143,12,.07)
rod('metal',0xa99472,(pole[0],20.79,pole[1]),(pole[0],21.03,pole[1]),.154,10,.069)
m.post(*pole,.153)

m.section='07  Border beds'
beds=[(8.25,-245.3,11.2,4.78),(15.1,-252.45,17.78,3.44),(69.11,-242.38,6.6,2.83),
      (64.04,-254.63,4.9,2.58),(68.69,-265.96,4.07,6.66),(72.11,-276.05,3.51,8.18),
      (75.31,-285.19,3.76,8.37)]
for x,z,w,d in beds:
    box('bench',0x988e7f,x,.269,z,w,.431,d)
    box('paving',0x555537,x,.495,z,w-.33,.055,d-.33)
    m.barrier(x,z,w,d)
for j in range(6):
    z=-245.06-1.93*j
    box('paving',0x9a9081,40.82,.095,z,23.09,.013,.075)
m.build()
pack(dict(walls=m.walls,poles=m.poles,trees=trees,beds=beds,lights=lights,
          pole=pole,height=round(height,3),apertures=len(cells)))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'County-Courthouse.blend'),compress=True)
