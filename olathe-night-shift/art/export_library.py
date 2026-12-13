"""Run in Blender against Downtown-Library.blend to export geometry edits.
Retain the collision, spray and lamp anchors authored by library_scene.py.
"""
import bpy, bmesh, json, base64, struct
from collections import defaultdict
from math import sqrt, sin, cos
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path

here=Path(__file__).resolve().parent

def export(layout,asset='library',scale=512,required=('brick','wall','glass','room','water')):
    scene=bpy.context.scene
    bpy.context.view_layer.update()
    graph=bpy.context.evaluated_depsgraph_get()
    pool=defaultdict(list)
    occluders=[]
    solids={'brick','metal','wall','room','stone','fin','pier','bench','paving'}
    for obj in list(scene.objects):
        if obj.type!='MESH' or 'pass' not in obj:continue
        k=obj['pass']
        item=obj.evaluated_get(graph)
        src=item.data
        bm=bmesh.new()
        bm.from_mesh(src)
        bm.transform(item.matrix_world)
        bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
        bm.normal_update()
        bm.verts.ensure_lookup_table()
        pool[k].append((bm,[sum(round(max(0.,min(1.,v))**(1/2.2)*255)<<shift
                             for v,shift in zip(m.diffuse_color,(16,8,0))) for m in src.materials]))
        if k in solids:
            occluders.append(bm)
    env=bmesh.new()
    for b in occluders:
        temp=bpy.data.meshes.new('Caster')
        b.to_mesh(temp)
        env.from_mesh(temp)
        bpy.data.meshes.remove(temp)
    tracer=BVHTree.FromBMesh(env)
    # Short-range ray occlusion at real geometry corners. One byte per vertex.
    rays=[]
    for i in range(20):
        z=(i+.5)/10-1
        t=i*2.399963
        rays.append(Vector((cos(t)*sqrt(1-z*z),sin(t)*sqrt(1-z*z),z)))

    def exposure(v):
        pos=v.co+v.normal*.021
        blocked=0.
        for ray in rays:
            if v.normal.dot(ray)<.08:continue
            distance=tracer.ray_cast(pos,ray,1.35)[3]
            if distance is not None:blocked+=1-distance/1.35
        return round(255*max(.60,1-blocked*.055))

    def enc(buf):return base64.b64encode(buf).decode()
    result={}
    for k,batch in pool.items():
        vertices,faces=bytearray(),bytearray()
        palette=[]
        for bm,colors in batch:
            base=len(vertices)//7
            bm.verts.index_update()
            for v in bm.verts:
                x,y,z=v.co
                ao=exposure(v) if k in solids else 255
                vertices.extend(struct.pack('<hhhB',round(x*scale),round(z*scale),round(-y*scale),ao))
            for face in bm.faces:
                c=colors[face.material_index]
                if c not in palette:palette.append(c)
                n=len(face.verts)
                assert n in (3,4) and len(palette)<128
                faces.extend(struct.pack('<B'+'H'*n,palette.index(c)+(n==4)*128,
                                         *[base+v.index for v in face.verts]))
            bm.free()
        result[k]=[enc(vertices),enc(faces),palette]
        print(k,len(vertices)//7,'verts',len(faces),'face bytes')
    env.free()
    if not set(required)<=result.keys():
        raise ValueError('Open the matching Blender scene before exporting '+asset)
    bundle=dict(meshes=result,**layout)
    (here/(asset+'.json')).write_text(json.dumps(bundle,separators=(',',':'))+'\n')

if __name__=='__main__':
    layout=json.loads((here/'library.json').read_text())
    layout.pop('meshes')
    export(layout)
