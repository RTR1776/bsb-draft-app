"""Downtown Olathe library. Build with blender -b -t 2 -P art/library_scene.py.

World coordinates follow the game's east, up, south convention in metres.
Keep the editable Blender objects organized by trade, then evaluate and batch
their actual meshes into one small indexed stream per game material.
"""
import bpy, random, sys
from mathutils import Vector
from pathlib import Path
from collections import defaultdict
from math import pi, sin, cos, hypot, atan2
here = Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rng = random.Random(260)
origin = (242, 0, -270)
layers = {}
materials = {}
parts = defaultdict(lambda: ([], [], []))
walls, poles, jets, glows = [], [], [], []
section = '01  Massing'

def color(c):
    if c not in materials:
        m = bpy.data.materials.new('#%06x' % c)
        m.diffuse_color = [((c >> n & 255) / 255) ** 2.2 for n in (16,8,0)] + [1.]
        materials[c] = m
    return materials[c]

def xyz(p):
    x,y,z=p
    return (x-origin[0],origin[2]-z,y)

def add(kind,c,pts,faces):
    verts, polys, shades = parts[section,kind]
    base = len(verts)
    verts.extend(map(xyz,pts))
    for f in faces:
        polys.append(tuple(base+i for i in f))
        shades.append(c)

def panel(kind,c,*pts):
    add(kind,c,pts,[tuple(range(len(pts)))])

def box(kind,c,x,y,z,w,h,d,angle=0):
    co,si = cos(angle),sin(angle)
    pts = [(x+u*co-v*si,y+r,z+u*si+v*co)
           for v in (-d*.5,d*.5) for r in (-h*.5,h*.5) for u in (-w*.5,w*.5)]
    add(kind,c,pts,[(4,5,7,6),(1,0,2,3),(0,4,6,2),(5,1,3,7),(6,7,3,2),(0,1,5,4)])

def rod(kind,c,a,b,r,n=6,r2=None):
    start,end=Vector(a),Vector(b)
    axis=(end-start).normalized()
    side=axis.orthogonal().normalized()
    up=axis.cross(side)
    pts=[p+(side*cos(t*2*pi/n)+up*sin(t*2*pi/n))*rad
         for p,rad in ((start,r),(end,r if r2 is None else r2)) for t in range(n)]
    faces=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    if n>3:
        faces.extend([tuple(reversed(range(n))),tuple(range(n,2*n))])
    add(kind,c,pts,faces)

def edge(kind,c,p,q,y,h,d,offset=0):
    u,v=q[0]-p[0],q[1]-p[1]
    angle=atan2(v,u)
    box(kind,c,(p[0]+q[0])/2-sin(angle)*offset,y,(p[1]+q[1])/2+cos(angle)*offset,hypot(u,v),h,d,angle)

def slab(kind,c,poly,y,h):
    n=len(poly)
    pts=[(x,y+v,z) for v in (-h/2,h/2) for x,z in poly]
    faces=[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    faces.extend([tuple(range(n)),tuple(reversed(range(n,n*2)))])
    add(kind,c,pts,faces)

def post(x,z,r): poles.append((round(x,3),round(z,3),r))
def barrier(x,z,w,d): walls.append((x,z,w,d))

metal=0x273138
trim=0xb1bcbf
limestone=0xe0d9ca
oak=0xac7045
ink=0x192229
ivory=0xfff5d9

# Curtain wall with recessed pockets, transoms and pressure caps on the outside.
def glass(a,b,bottom,top,n,rails=(),frame=metal,pitch=.067):
    def at(i):
        return tuple(u+(v-u)*i/n for u,v in zip(a,b))
    for i in range(n):
        (x,z),(u,v)=at(i),at(i+1)
        panel('glass',rng.choice((0xc7dee0,0xbfd9d8,0xc3d8dc,0xc0d3d6)),
              (x,bottom,z),(u,bottom,v),(u,top,v),(x,top,z))
    for i in range(n+1):
        x,z=at(i)
        box('metal',frame,x,(top+bottom)/2,z,pitch,top-bottom,.146 if abs(a[0]-b[0])>2 else pitch)
    for y in (bottom,*rails,top):
        edge('metal',frame,a,b,y,.058,.11,.015)

def room(x,z,w,y,h=3.8):
    # Light coves, stacks with bands of book spines, projecting end panels.
    box('room',0xd1bba1,x,y+h*.5,z-5.5,w,h,.2)
    box('light',0xffdc95,x,y+h-.28,z-5.33,w-.42,.08,.16)
    for j in range(int(w/3.0)):
        t=x-w*.5+1.4+j*3.08
        for i in (-1,1):
            box('room',0x905632,t+i*1.06,y+1.06,z-4.46,.092,2.08,.64)
        for k in range(5):
            box('room',0xc3925f,t,y+.24+k*.39,z-4.45,2.12,.07,.66)
            box('books',0xffffff,t,y+.429+k*.39,z-4.47,2.02,.32,.43)
    for i in range(max(1,round(w/3.25))):
        xx=x-w/2+1.62+i*3.25
        for vz in (-1.3,-3.6):
            box('light',ivory,xx,y+h-.07,z+vz,.19,.05,.19)

# Library wings. Reducing the terrain fall east of the site keeps the existing
# ground-level play surface. The two street elevations remain asymmetrical.
for left,right,windows in [(209,242.23,[(211.7,1.13),(218.35,1.32),(221.62,1.21),
                                  (226,1.31),(229.4,2.35),(235.43,1.25),(240.2,1.12)]),
                           (256.82,274.88,[(260.1,2.32),(265.7,1.32),(269.3,1.34)])]:
    x=(right+left)/2
    width=right-left
    section='01  Masonry and coping'
    box('brick',0x645951,x,6.04,-295.4,width,12.1,12.3)
    box('metal',0x7f8583,x,11.91,-290.33,width-.3,.2,21.7)
    box('metal',ink,x,12.21,-290.28,width+.08,.15,22.58)
    box('metal',0xaeb0af,x,12.32,-290.28,width+.1,.077,22.6)
    box('metal',0x303234,x,4.27,-289.97,width,.29,20.92)
    for edgeX in (left+.21,right-.21):
        # Return the parapet down each side with deep punched windows.
        box('brick',0x786b64,edgeX,8.29,-290.34,.42,7.82,22.18)
        box('wall',0xaca7a1,edgeX,2.1,-293.95,.38,4.2,15.08)
        for z in (-284,-288,-295,-298.35):
            box('metal',0x222f34,edgeX,9.28,z,.452,5.66,1.41)
            box('glass',0x9aaeb7,edgeX,8.27,z,.49,3.48,1.17)
    box('brick',0x756963,x,5.43,-279.59,width,2.13,.85)
    cursor=left
    for center,w in windows+[(right,0)]:
        u=center-w*.5
        box('brick',0x786a61,(cursor+u)/2,9.34,-279.59,u-cursor,5.71,.85)
        cursor=u+w
        if not w:break
        box('metal',ink,center,11.1,-279.74,w,2.14,.17)
        # Dark vertical louvres over the vision lights.
        for i in range(1,int(w*6)):
            box('detail',0x464142,center-w*.5+i*.17,11.1,-279.58,.055,2.12,.2)
        glass((u,-279.68),(cursor,-279.68),6.51,10.04,2 if w>2 else 1,(8.9,))
        box('metal',0x7e7e77,center,6.5,-279.47,w,.08,.79)
    section='02  Reading rooms'
    box('room',0xede2cc,x,10.22,-284.86,width-.15,.14,9.7)
    box('room',0x998365,x,6.32,-284.84,width-.18,.22,9.72)
    room(x,-279.9,width-.3,6.43,3.71)
    box('room',0xede8dc,x,4.07,-284.83,width-.37,.14,10.13)
    box('room',0x866c52,x,.03,-284.87,width-.13,.15,10.39)
    room(x,-279.9,width-.38,.12)
    glass((left+.3,-279.68),(right-.3,-279.68),.17,4.12,round(width/1.65),(3.29,))
    if left<215:
        for j in range(6):
            xx=left+2.35+j*5.49
            box('wall',limestone,xx,2.03,-279.81,3.46,4.05,.77)
            box('metal',0x797677,xx,.25,-279.39,3.47,.26,.08)
    else:
        # Broad timber stair in the two-storey reading gallery.
        for j in range(16):
            box('room',0xc1834e,270.68-j*.49,.215+j*.21,-281,.51,.27,2.13)
        for v in (0,1.12):
            rod('detail',ink,(270.86,.34+v,-279.92),(263.2,3.61+v,-279.92),.041)
        for j in range(6):
            xx=270.68-j*1.47
            rod('detail',metal,(xx,.38+j*.63,-279.92),(xx,1.52+j*.63,-279.92),.031)
    for xx,sign in ((left+.12,1),(right-.12,-1)):
        glass((xx,-286.54),(xx,-279.55),.16,4.01,4,(3.3,))
    box('metal',metal,x,.14,-279.64,width,.2,.3)

# Four-storey glass prow, faceted in plan. The south face is off-axis.
section='03  Creative tower'
foot=[(241.85,-279.39),(245.91,-271.96),(256.76,-273.91),(257.05,-279.36),
      (255.1,-301.48),(254.91,-305.34),(239.4,-305.29)]
box('wall',0x8a9097,247.36,10.15,-298.16,15.36,20.3,14.25)
box('wall',0x7c8288,248.61,20.45,-289.78,13.15,1.57,24.4,-.116)
slab('metal',0x929b9d,foot,20.21,.39)
slab('room',0xe8dacf,foot,4.22,.4)
for j,(a,b) in enumerate(zip(foot,foot[1:])):
    if j>3:break
    n=[5,8,4,11][j]
    glass(a,b,4.56,20.12,n,(8.24,9.46,13.25,14.45,18.39),0x424e53,.085)
    for y in (8.97,13.96):
        edge('metal',0x526d70,a,b,y,.92,.1,-.084)
    for y,h in [(4.38,.81),(20.18,.32)]:
        edge('metal',trim,a,b,y,h,.22,.039)
        edge('metal',0x57646c,a,b,y-h/2,.048,.28,.039)
    for i in range(n+1):
        u=i/n
        x,z=[start+(end-start)*u for start,end in zip(a,b)]
        w=.246 if i in (0,n) else .038
        box('metal',0xd6dee1 if i in (0,n) else 0x899a9e,x,12.36,z+.087,w,15.96,w)
for y,h in ((4.64,3.94),(9.54,4.08),(14.5,5.32)):
    # Pale acoustic ceiling panels, a view through to the illuminated stacks.
    slab('room',0xf1ead9,foot,y-.175,.31)
    slab('room',0xf8efde,foot,y+h+.06,.11)
    room(250.6,-275.6,10.4,y,h)
    # Suspended battens with alternating diffuse ceiling strips. A pale blind
    # on the east return screens the service core behind the upper windows.
    box('room',0xd5ceba,256.13,y+h*.5,-280.22,.14,h,9.49)
    for i in range(7):
        box('room',0xe0cba2,246.71+i*1.37,y+h-.106,-276.04-i*.228,.063,.153,5.82,-.18)
        box('light',0xffedc5,246.6+i*1.37,y+h-.071,-276.33-i*.228,.055,.042,3.48,-.18)
    box('room',0xb78152,243.22,y+h/2,-285,1,h,10.55)
    for i in range(3):
        x=247.1+i*3.29
        for dz in (0,2.6):
            box('light',0xfff8dc,x,y+h-.063,-273.3-.59*i-dz,.21,.058,.21)
        box('room',0xbe8553,x,y+.87,-275.01-i*.59,2.23,.13,.86)
        for dx in (-.78,.78):
            box('room',0x454a4b,x+dx,y+.42,-275.01-i*.59,.07,.86,.55)
            box('room',0x3f505d,x+dx,y+.73,-274.4-i*.59,.58,.85,.14)
    for x,z in ((246.57,-273.77),(255.51,-275.21),(243.13,-279.45)):
        rod('room',0xcdc6b8,(x,y,z),(x,y+h,z),.205,10)

section='04  Entrance and cafe'
for x,z in ((246.42,-273.58),(255.36,-275.18)):
    rod('wall',limestone,(x,0,z),(x,4.21,z),.22,14)
    post(x,z,.24)
glass((246.49,-273.38),(255.48,-275.04),.15,4,6,(2.88,))
glass((255.48,-275.04),(256.85,-279.44),.1,4,3,(2.87,))
edge('wall',limestone,(242.2,-279.56),(246.5,-273.39),2.07,4.14,.47)
box('room',0xbf9067,249.7,1.98,-282.6,15.7,4,.43)
# The lobby beyond the entrance, a check-in desk and coloured baffles.
for j in range(13):
    x=243.9+j*.5
    box('room',(0x3c8795,0xd28146,0xd2a25b,0x885843,0x376b78)[j%5],x,2.3,-282.23,.41,2+sin(j*.7),.15)
box('room',oak,246.67,.62,-279.77,4.74,1.16,1.26)
box('room',limestone,246.67,1.26,-279.77,4.93,.13,1.32)
for x in (246.31,247.84):
    box('room',metal,x,1.61,-279.31,.67,.4,.09)
    box('room',metal,x,1.395,-279.31,.07,.22,.05)
    box('light',0xffebc8,x,3.84,-280.21,.16,.05,3.65)
for j in range(4):
    x,z=251.29+j*1.03,-275.9-.115*j
    rod('room',metal,(x,.1,z),(x,.82,z),.042,6)
    rod('room',ink,(x,.12,z),(x,.16,z),.24,7)
    rod('room',0xc48d55,(x,.82,z),(x,.91,z),.26,10)

box('room',0xa18b72,251,.069,-277.56,11,.14,6.72)
box('room',0xe6c994,253.92,1.9,-279.62,6.96,4.13,.19)
# Wood batten counter, pendant lamps, espresso bar and menu boards.
box('room',0x523b2d,253.22,.67,-277.41,4.81,1.24,.95)
box('room',0xe4d7bc,253.22,1.31,-277.38,4.94,.138,1.12)
for i in range(32):
    box('room',0xad7445,250.94+i*.147,.705,-276.916,.094,1.03,.087)
for i in range(3):
    x=251.61+i*1.29
    rod('detail',metal,(x,2.33,-277.24),(x,4,-277.24),.014)
    rod('room',0x9a6030,(x,2.42,-277.24),(x,2.69,-277.24),.232,10,.068)
    rod('light',0xffd17e,(x,2.39,-277.24),(x,2.414,-277.24),.205,10)
    box('room',0x243332,x,2.24,-279.44,1.16,1.24,.076)
    for j in range(6):
        box('detail',0xf3dfbf,x,2.58-j*.133,-279.38,.8-rng.random()*.31,.037,.024)
for x,z in [(247.22,-273.45),(248.72,-273.72),(250.22,-274)]:
    box('metal',ink,x,2.78,z,1.53,.119,.136,-.18)
    box('metal',ink,x,.26,z,1.53,.23,.136,-.18)
    box('metal',0x949e9b,x,1.086,z+.1,1.48,.058,.042,-.18)
    box('metal',0x949e9b,x,2.68,z+.1,1.48,.042,.042,-.18)
    for off in (-.59,.59):
        box('detail',trim,x+off,1.47,z+.17-off*.18,.034,1.14,.055)
for j in range(8):
    box('light',0xffefc7,245.55+j*1.43,3.973,-272.88-j*.257,.16,.06,.16)
for j in range(5):
    box('light',ivory,248+j*1.54,3.86,-275.6-j*.2,.99,.062,.093,-.18)
# Two recessed book drops along the masonry bay.
for x in (257.39,258.32):
    box('metal',0x3c5255,x,.75,-278.91,.89,1.42,.78)
    box('metal',0x9aa5a2,x,1.41,-278.92,.91,.16,.8)
    box('detail',ink,x,1.09,-278.508,.64,.2,.053)
    box('detail',trim,x,1.21,-278.49,.67,.052,.128)
barrier(257.85,-278.91,1.86,.85)


section='05  Plaza and reflecting pools'
# Gently angled basins separated by a pedestrian path. Export these same
# closed contours for game collision rather than using box approximations.
pools=[
 [(216,-255.2),(219,-253),(221,-249.2),(224,-247.7),(228,-247.2),(233,-247.47),
  (236.6,-248.46),(234.9,-259.35),(231.9,-258.6),(228.8,-258.7),(225.4,-259.5),(222,-259.23)],
 [(238.65,-258.79),(240.6,-248.47),(243.9,-248.31),(246.9,-247.4),(249.8,-246.26),
  (253.6,-245.98),(257.35,-246.52),(261.63,-248.65),(263.73,-251.44),(262.5,-255.45),
  (260.19,-257.79),(257.37,-258.82),(252,-259.38),(246.14,-258.9)]]
for poly in pools:
    slab('wall',0x8d857a,poly,.26,.44)
    panel('water',0xffffff,*[(x,.502,z) for x,z in poly])
    for a,b in zip(poly,poly[1:]+poly[:1]):
        edge('wall',0xe0d3bb,a,b,.532,.16,.45)
        edge('metal',0x695c50,a,b,.436,.052,.362)
        rod('wall',0xd4c9b1,(a[0],.45,a[1]),(a[0],.61,a[1]),.222,6)
for x,z,h in ((224.26,-253.35,1.96),(245.18,-253.28,1.32),(256.79,-252.53,1.65)):
    jets.append([x,z,h])
    rod('metal',0x758784,(x,.501,z),(x,.659,z),.225,8)
# Roof gardens and the reading terrace over the western wing.
for j in range(6):
    box('metal',0x635744,230.17+j*1.86,12.56,-283.41,1.78,.44,1.05)
    box('wall',0x556538,230.17+j*1.86,12.86,-283.41,1.59,.33,.94)
for y in (12.57,13.36):
    rod('detail',metal,(225.1,y,-279.56),(241.24,y,-279.56),.044)
for j in range(11):
    rod('detail',metal,(225.1+j*1.615,12.34,-279.56),(225.1+j*1.615,13.36,-279.56),.027)
for x in (230,239):
    for z in (-294,-287.57):
        box('metal',metal,x,13.91,z,.17,3.38,.17)
for x in range(230,240):
    box('metal',0x8c8c83,x,15.62,-290.5,.18,.28,8.25)

section='06  Park furniture'
# Arbors with slatted canopies, stone seats and warm edge lights.
for x,z,angle in ((222.17,-263.4,-.27),(256.8,-263.6,.33),(259,-243.96,-.28)):
    for dx in (-1.64,1.64):
        X,Z=x+dx*cos(angle),z+dx*sin(angle)
        box('wall',limestone,X,.49,Z,.47,.9,.95,angle)
        box('metal',0x684931,X,1.97,Z,.158,2.17,.158,angle)
        box('metal',metal,X,3,Z,.124,.18,2.23,angle)
        post(X,Z,.24)
    box('wall',limestone,x,.38,z,3.35,.62,.74,angle)
    box('metal',oak,x,.73,z,3.39,.1,.68,angle)
    barrier(x,z,3.5,.77)
    for j in range(9):
        d=j*.24-.96
        X,Z=x-d*sin(angle),z+d*cos(angle)
        box('metal',0xd1ccbd,X,3.15,Z,4.55,.142,.139,angle)
        if j==7:box('light',0xffd595,X,3.055,Z,3.29,.038,.073,angle)
    glows.append((x,2.99,z,1))
for x,z in ((216.15,-247.46),(230.32,-243.38),(265.8,-257.73),(214,-265.2)):
    for d in (-.87,.87):
        box('metal',ink,x+d,.42,z,.087,.69,.59)
    for j in range(4):
        box('detail',oak,x,.64,z-.22+j*.145,2.28,.078,.119)
    barrier(x,z,2.31,.63)
for x,z in ((212,-248.56),(219.13,-261.47),(233.72,-244.43),(251.15,-260.37),
            (267.26,-249.07),(235,-265.29),(265,-268.14),(213.29,-274.04)):
    post(x,z,.17)
    for bot,top,w,w2 in ((.07,.18,.24,.22),(.18,.8,.17,.12),(.79,4.48,.079,.061),
                         (4.46,4.54,.19,.19),(4.99,5.12,.341,.14),(5.11,5.29,.085,.02)):
        rod('metal',0x202729,(x,bot,z),(x,top,z),w,8,w2)
    rod('light',ivory,(x,4.53,z),(x,4.99,z),.145,6,.27)
    for j in range(4):
        dx,dz=cos(pi*j/2+.36),sin(pi*j/2+.36)
        rod('detail',ink,(x+.158*dx,4.55,z+.158*dz),(x+.271*dx,5,z+.271*dz),.023,4)
    glows.append((x,4.8,z,2))
for x,z in ((235.34,-260.15),(242.31,-246.56),(241.11,-263.64),(248.83,-267.83),
            (256.58,-269.3),(262.32,-261.94),(268.9,-246.9),(217.59,-256.77)):
    post(x,z,.128)
    box('metal',metal,x,.51,z,.185,.93,.19)
    box('light',0xffde95,x,.902,z,.201,.127,.198)
    glows.append((x,.93,z,.73))

section='07  Public art'
# Original formed stainless ribbons and a fan of coloured glass on a plinth.
for x,z in ((270.54,-253.3),(207.5,-255.2)):
    rod('wall',limestone,(x,.08,z),(x,.435,z),1.16,12)
    post(x,z,1.13)
    if x>260:
        for j in range(3):
            def flute(t):
                a=t*5+j*2*pi/3
                return (x+(.46+t*.34)*cos(a),.432+2.69*t,z+sin(a)*.42)
            for i in range(13):
                a,b=flute(i/13),flute((i+1)/13)
                panel('metal',0xe0e4e1,a,b,(b[0]+.28,b[1]+.06,b[2]-.14),(a[0]+.28,a[1]+.06,a[2]-.14))
    else:
        rod('wall',limestone,(x,.38,z),(x,3.83,z),.35,10,.25)
        for i in range(37):
            t=i/37
            a=i*2.4
            d=.11+1.15*t
            rod('metal',(0xe53120,0xff8731,0x173a95,0x185482)[i//10],
                (x,3.56,z),(x+d*cos(a),6.08-1.51*t,z+d*sin(a)),.133,4,.027)

# Editable objects. Use the evaluated meshes for triangulation, shading and
# export, including any authored modifiers. No Blender file is sent to WebGL.
for (name,kind),(verts,faces,colors) in parts.items():
    mesh=bpy.data.meshes.new(name+' | '+kind)
    mesh.from_pydata(verts,[],faces)
    mesh.validate()
    mesh.update()
    obj=bpy.data.objects.new(name+' | '+kind,mesh)
    if name not in layers:
        layers[name]=bpy.data.collections.new(name)
        scene.collection.children.link(layers[name])
    layers[name].objects.link(obj)
    obj['pass']=kind
    slots=list(dict.fromkeys(colors))
    for c in slots:mesh.materials.append(color(c))
    for f,c in zip(mesh.polygons,colors):
        f.material_index=slots.index(c)
    if kind=='glass':
        obj.show_transparent=True
        for m in mesh.materials:m.diffuse_color[3]=.36
    if name.startswith('06') and kind=='wall':
        mod=obj.modifiers.new('Stone arris','BEVEL')
        mod.width=.038
        mod.segments=2

sys.path.insert(0,str(here.resolve()))
from export_library import export
export(dict(walls=walls,poles=poles,pools=pools,jets=jets,glows=glows))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'Downtown-Library.blend'),compress=True)
