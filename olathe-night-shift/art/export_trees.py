"""Bake the three tree collections from an edited Trees.blend without saving over it."""
import bpy, struct, base64, json
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
s=bpy.context.scene
def encode(obj):
 mesh=obj.data
 mesh.calc_loop_triangles()
 position=[]
 for v in mesh.vertices:
  x,y,z=v.co
  position.extend([round(1000*x),round(1000*z),round(-1000*y)])
 indices=[i for t in mesh.loop_triangles for i in t.vertices]
 def pack(fmt,values):
  return base64.b64encode(struct.pack('<'+str(len(values))+fmt,*values)).decode()
 return [pack('h',position),pack('H',indices)]
collections=[bpy.data.collections[name] for name in ('Broad crown','Upright crown','Spreading crown')]
cam=s.camera
cam.location=(0,-19,4.7)
cam.rotation_euler=(Vector((0,0,4.7))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=10
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.resolution_x=s.render.resolution_y=576
s.render.resolution_percentage=100
trees=[]
for k,col in enumerate(collections):
 for other in collections:other.hide_render=other!=col
 wood=next(o for o in col.objects if 'trunk and branches' in o.name)
 leaf=next(o for o in col.objects if 'leaf sprays' in o.name)
 if len(leaf.data.vertices)%6:raise ValueError('The game expects six vertices per leaf spray')
 for obj in (wood,leaf):obj.location=(0,0,0)
 trees.append(dict(wood=encode(wood),leaves=encode(leaf)))
 s.render.filepath=str(root/('canopy%d.png'%k))
 bpy.ops.render.render(write_still=True)
(root/'geometry.json').write_text(json.dumps(trees,separators=(',',':')))
