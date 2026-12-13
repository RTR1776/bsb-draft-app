"""Blender mesh construction in Olathe world metres (east, up, south)."""
import bpy
from collections import defaultdict
from math import pi, sin, cos, hypot, atan2
from mathutils import Vector


class Block:
    def __init__(self, origin):
        self.origin=origin
        self.layers={}
        self.materials={}
        self.parts=defaultdict(lambda: ([], [], []))
        self.walls=[]
        self.poles=[]
        self.section='Massing'

    def color(self,c):
        if c not in self.materials:
            m = bpy.data.materials.new('#%06x' % c)
            m.diffuse_color = [((c >> n & 255) / 255) ** 2.2 for n in (16,8,0)] + [1.]
            self.materials[c] = m
        return self.materials[c]

    def xyz(self,p):
        x,y,z=p
        return (x-self.origin[0],self.origin[2]-z,y)

    def add(self,kind,c,pts,faces):
        verts, polys, shades = self.parts[self.section,kind]
        base = len(verts)
        verts.extend(map(self.xyz,pts))
        for f in faces:
            polys.append(tuple(base+i for i in f))
            shades.append(c)

    def panel(self,kind,c,*pts):
        self.add(kind,c,pts,[tuple(range(len(pts)))])

    def box(self,kind,c,x,y,z,w,h,d,angle=0):
        co,si = cos(angle),sin(angle)
        pts = [(x+u*co-v*si,y+r,z+u*si+v*co)
               for v in (-d*.5,d*.5) for r in (-h*.5,h*.5) for u in (-w*.5,w*.5)]
        self.add(kind,c,pts,[(4,5,7,6),(1,0,2,3),(0,4,6,2),(5,1,3,7),(6,7,3,2),(0,1,5,4)])

    def rod(self,kind,c,a,b,r,n=6,r2=None):
        start,end=Vector(a),Vector(b)
        axis=(end-start).normalized()
        side=axis.orthogonal().normalized()
        up=axis.cross(side)
        pts=[p+(side*cos(t*2*pi/n)+up*sin(t*2*pi/n))*rad
             for p,rad in ((start,r),(end,r if r2 is None else r2)) for t in range(n)]
        faces=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
        if n>3:
            faces.extend([tuple(reversed(range(n))),tuple(range(n,2*n))])
        self.add(kind,c,pts,faces)

    def edge(self,kind,c,p,q,y,h,d,offset=0):
        u,v=q[0]-p[0],q[1]-p[1]
        angle=atan2(v,u)
        self.box(kind,c,(p[0]+q[0])/2-sin(angle)*offset,y,(p[1]+q[1])/2+cos(angle)*offset,hypot(u,v),h,d,angle)

    def slab(self,kind,c,poly,y,h):
        n=len(poly)
        pts=[(x,y+v,z) for v in (-h/2,h/2) for x,z in poly]
        faces=[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
        faces.extend([tuple(range(n)),tuple(reversed(range(n,n*2)))])
        self.add(kind,c,pts,faces)

    def post(self,x,z,r): self.poles.append((round(x,3),round(z,3),r))
    def barrier(self,x,z,w,d): self.walls.append((x,z,w,d))

    def build(self):
        # Editable objects. Use the evaluated meshes for triangulation, shading and
        # export, including any authored modifiers. No Blender file is sent to WebGL.
        for (name,kind),(verts,faces,colors) in self.parts.items():
            mesh=bpy.data.meshes.new(name+' | '+kind)
            mesh.from_pydata(verts,[],faces)
            mesh.validate()
            mesh.update()
            obj=bpy.data.objects.new(name+' | '+kind,mesh)
            if name not in self.layers:
                self.layers[name]=bpy.data.collections.new(name)
                bpy.context.scene.collection.children.link(self.layers[name])
            self.layers[name].objects.link(obj)
            obj['pass']=kind
            slots=list(dict.fromkeys(colors))
            for c in slots:mesh.materials.append(self.color(c))
            for f,c in zip(mesh.polygons,colors):
                f.material_index=slots.index(c)
            if kind=='glass':
                obj.show_transparent=True
                for m in mesh.materials:m.diffuse_color[3]=.36
            if (name.startswith('06') and kind=='wall') or kind=='bench':
                mod=obj.modifiers.new('Stone arris','BEVEL')
                mod.width=.038
                mod.segments=2
