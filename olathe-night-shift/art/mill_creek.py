"""Blender 4.3. Run blender -b -t 2 -P art/mill_creek.py to build the game kit.

The source .blend remains editable. Re-export edits by opening it in Blender and
running this script with -- export to skip the procedural authoring stage.
"""
import bpy, bmesh, math, random, struct, json, base64, sys
from mathutils import Vector, noise
from pathlib import Path
root = Path(__file__).resolve().parent
rng = random.Random(119)
U = rng.uniform
sin,cos,pi = math.sin,math.cos,math.pi
materials={}
scene=bpy.context.scene

def add(name, color, verts, faces, bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj=bpy.data.objects.new(name, mesh)
    kit.objects.link(obj)
    if color not in materials:
        m=bpy.data.materials.new('Mill Creek '+color)
        rgb=[int(color[i:i+2],16)/255 for i in (0,2,4)]
        m.diffuse_color=(*[v**2.2 for v in rgb],1)
        m.roughness=.78
        materials[color]=m
    mesh.materials.append(materials[color])
    if bevel:
        mod=obj.modifiers.new('Rolled edge','BEVEL')
        mod.width=bevel
        mod.segments=1
        mod.angle_limit=.27
    return obj
def part(name,col,a,b,section,bevel=.008):
    v=[(x,y,z) for x in (a,b) for y,z in section]
    n=len(section)
    f=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    add(name,col,v,f+[list(reversed(range(n))),list(range(n,2*n))],bevel)
def block(name,col,x,y,z,w,d,h,bevel=0):
    part(name,col,x-w/2,x+w/2,[(y-d/2,z-h/2),(y+d/2,z-h/2),(y+d/2,z+h/2),(y-d/2,z+h/2)],bevel)
def barrier(outside):
    section=[(-.224,-.034),(.224,-.034),(.224,.939),(.172,.995),(-.111,.995),(-.139,.934),(-.15,.48),(-.224,.244)]
    part('Slipformed barrier','c9c2b4',-1.989,1.989,section,.014)
    part('Rustication','a69986',-2,2,[(.224,.016),(.245,.02),(.245,.211),(.224,.235)],0)
    block('Expansion joint','665f54',1.989,.02,.442,.021,.301,.96)
    block('Cast coping','e0d9cb',0,.04,.987,3.974,.369,.061,.009)
    block('Rubber mounting pad','554c41',0,-.156,.81,.215,.029,.123,.004)
    block('Delineator','ffe3aa' if outside else 'f8ac2b',0,-.181,.81,.167,.041,.08,.004)
    if not outside: return
    block('Galvanized flange','52615f',0,.042,1.027,.321,.243,.042,.006)
    block('HSS upright','465454',0,.062,1.368,.124,.112,.692,.009)
    for z in [1.171,1.414,1.676]:
        block('Brushed rail','667577',0,-.016,z,4,.092,.083,.012)
    for x in [-.117,.117]:
        for y in [-.038,.12]: block('Anchor','8e9490',x,y,1.059,.031,.031,.028,.005)
def stone():
    for i in range(8):
        bm=bmesh.new()
        bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
        verts=[]
        x,y=U(-1.11,1.11),U(-.51,.51)
        for k,v in enumerate(bm.verts):
            v.index=k
            q=v.co
            scale=U(.87,1.11)
            verts.append((x+q.x*scale*.48,y+q.y*scale*.38,max(-.17,min(.34,q.z*scale*.38+.097+q.y*.124))))
        add('Limestone riprap',rng.choice(['96917d','7e7967','ada58d','6e6b59','978f78']),verts,[[v.index for v in f.verts]for f in bm.faces])
        bm.free()
def grasses(wet):
    for i in range(7):
        verts,faces=[],[]
        for k in range(19 if wet else 14):
            a=U(0,pi*2)
            x,y=U(-1.27,1.27),U(-.74,.74)
            l=U(.44,1.23)*(1.35 if wet else .84)
            w=U(.024,.066)
            stem=k%4==0
            sway=U(.14,.32) if stem else U(.38,.83)
            j=len(verts)
            for u,b in [(0,1),(.49,.88),(.83,.54),(1,.027)]:
                for side in [-1,1]:
                    r=sway*u*u
                    verts.append((x+cos(a)*r+side*sin(a)*w*b,y+sin(a)*r-side*cos(a)*w*b,l*(u-.14*r*r)-.02))
            for q in (j,j+2,j+4):faces.append([q,q+1,q+3,q+2])
            if stem:
                X,Y,Z=verts[-1]
                R=.024 if wet else .031
                L=.169 if wet else .109
                m=len(verts)
                verts.extend([(X-R,Y,Z-.11),(X+R,Y,Z-.11),(X+R*.6+.036,Y,Z+L),(X-R*.6+.036,Y,Z+L)])
                faces.append([m,m+1,m+2,m+3])
        add('River oats' if wet else 'Big bluestem',(['60652c','9c9b48','7b802b','bba55a','b49f52','666729','a0a252'] if wet else ['8c8c47','c6a14d','948643','a79e58','e2ba71','797d35','ab954f'])[i],verts,faces)
def atlas():
    noise.seed_set(46)
    size=256
    img=bpy.data.images.new('Silt, aggregate and runoff',size,size,alpha=False)
    img.colorspace_settings.name='Non-Color'
    pixels=[]
    for j in range(size):
        for i in range(size):
            x,y=i/size,j/size
            def n(a,b):
                return noise.noise(Vector((x*a,y*b,.73)))
            t=.84+.08*n(14,7)+.049*n(53,5)+.095*n(105,105)+U(-.061,.061)
            t-=max(0,.24-n(39,1))**2*.16*(1-y)
            if rng.random()<.012:t*=.63
            pixels.extend((t,t*.996,t*.981,1))
    img.pixels=pixels
    img.filepath_raw=str(root/'creek-grain.png')
    img.file_format='PNG'
    img.save()
    img.pack()
    for mat in materials.values():
        mat.use_nodes=True
        bs=mat.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Roughness'].default_value=.78
        tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image=img
        tex.location=(-700,120)
        mod=mat.node_tree.nodes.new('ShaderNodeMixRGB')
        mod.blend_type='MULTIPLY'
        mod.inputs[0].default_value=1
        mod.inputs[2].default_value=mat.diffuse_color
        mod.location=(-360,120)
        mat.node_tree.links.new(tex.outputs[0],mod.inputs[1])
        mat.node_tree.links.new(mod.outputs[0],bs.inputs[0])

def build():
    global kit
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name,make in [('Outer',lambda:barrier(True)),('Inner',lambda:barrier(False)),('Shale',stone),('Sedge',lambda:grasses(True)),('Prairie',lambda:grasses(False))]:
        kit=bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(kit)
        for_obj=len(bpy.data.collections)
        make()
        for obj in kit.objects:
            obj.location.y=for_obj*3
            uv=obj.data.uv_layers.new()
            for loop in obj.data.loops:
                x,y,z=obj.data.vertices[loop.vertex_index].co
                uv.data[loop.index].uv=((x+2)/4,z*.6+y*.25)
    atlas()
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Mill-Creek.blend'),compress=True)

def export():
    models={}
    graph=bpy.context.evaluated_depsgraph_get()
    for kit in bpy.context.scene.collection.children:
        records,ids,seen=[],[],{}
        for raw in kit.objects:
            mesh=raw.evaluated_get(graph).data
            mesh.calc_loop_triangles()
            rgb=mesh.materials[0].diffuse_color
            for tri in mesh.loop_triangles:
                for idx in tri.vertices:
                    x,y,z=mesh.vertices[idx].co
                    cavity=.71+.29*min(1,max(0,z*1.45)) if kit.name in ['Sedge','Prairie','Shale'] else .85+.15*min(1,max(0,z*3))
                    record=tuple([round(1000*v) for v in (x,z,-y)]+[min(255,round(278*v**(1/2.2)*cavity)) for v in rgb[:3]])
                    if record not in seen:
                        seen[record]=len(records)
                        records.append(struct.pack('<hhhBBB',*record))
                    ids.append(seen[record])
        enc=lambda b:base64.b64encode(b).decode()
        models[kit.name]=[enc(b''.join(records)),enc(struct.pack('<%dH'%len(ids),*ids))]
        print(kit.name,len(records),'vertices',len(ids)//3,'triangles')
    (root/'creek.json').write_text(json.dumps(models,separators=(',',':'))+'\n')
if 'export' not in sys.argv:build()
export()
