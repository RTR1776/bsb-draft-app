import bpy,bmesh,json,math,os
from pathlib import Path
from mathutils import Vector as V
root=Path(__file__).resolve().parent.parent
data=json.loads((root/'build/corner/street.json').read_text())
s=bpy.context.scene
s.name='North Cherry • Olathe'
trees=list(s.collection.children)
def collection(name):
 col=bpy.data.collections.new(name);s.collection.children.link(col)
 return col
garden=collection('08  •  Street trees')
for i,t in enumerate(data['grove']):
 pivot=bpy.data.objects.new('Tree %d'%(i+1),None)
 garden.objects.link(pivot);pivot.location=(t['x']-119.35,-t['z']-47.94,.106)
 pivot.rotation_euler.z=t['angle'];pivot.scale=[t['h']/9]*3
 for o in trees[t['kind']].objects:
  ob=o.copy();ob.location=(0,0,0);ob.parent=pivot;garden.objects.link(ob)
# Distant canopies close off the horizon in the limited street study.
for j,(x,z) in enumerate([(87,-171),(99,-168),(106,-171),(86,-180),(162,-62),(171,-66),(172,-53),(160,-52),(83,-100)]):
 for o in trees[j%3].objects:
  ob=o.copy();ob.location=(x-119.35,-z-47.94,0);ob.scale=[1.16+(j%4)*.13]*3;ob.rotation_euler.z=j*3.9;garden.objects.link(ob)
for c in trees:
 for ob in list(c.objects):bpy.data.objects.remove(ob,do_unlink=True)
 bpy.data.collections.remove(c)
def point(o,to):o.rotation_euler=(V(to)-o.location).to_track_quat('-Z','Y').to_euler()
def convert(h):return tuple((int(h[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
def mat(name,hex,tex=None,lit=False,opacity=1):
 m=bpy.data.materials.new(name);m.use_nodes=True
 nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF'];rgb=convert(hex)
 m.diffuse_color=rgb;b.inputs['Base Color'].default_value=rgb;b.inputs['Alpha'].default_value=opacity if opacity==1 else opacity*.46
 b.inputs['Roughness'].default_value=.61
 if tex:
  p=root/('art' if tex=='sprig.png' else 'build/corner')/tex
  im=bpy.data.images.load(str(p),check_existing=True)
  if not im.packed_file:im.pack()
  node=n.new('ShaderNodeTexImage');node.image=im;node.location=(-770,0)
  l.new(node.outputs['Color'],b.inputs['Base Color']);l.new(node.outputs['Alpha'],b.inputs['Alpha'])
  if im.size[0]==512 and im.size[1]==512 and tex!='sprig.png':
   bump=n.new('ShaderNodeBump');bump.location=(-380,-305);bump.inputs['Strength'].default_value=.54;bump.inputs['Distance'].default_value=.011
   l.new(node.outputs['Color'],bump.inputs['Height']);l.new(bump.outputs['Normal'],b.inputs['Normal']);m.name='Running bond brick'
  if lit:
   l.new(node.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.24
 elif lit:
  b.inputs['Emission Color'].default_value=rgb;b.inputs['Emission Strength'].default_value=2.1
 if hex in ('4b6063','385052','41535a','43545a','526368','486470','486168','4a5d63','374954','50606a','627782') or opacity<1:
  b.inputs['Metallic'].default_value=.29;b.inputs['Roughness'].default_value=.163
 if hex in ('644d3c','b88855','bc854b','916846','e3ba7a'):
  b.inputs['Metallic'].default_value=.72;b.inputs['Roughness'].default_value=.32
 if hex in ('263132','353c40','343c3e','313a40'):
  b.inputs['Metallic'].default_value=.64;b.inputs['Roughness'].default_value=.32
 return m
mats={k:mat('Finish • '+v['color'],v['color'],v.get('tex'),v.get('lit',False),v['opacity']) for k,v in data['mat'].items()}
automotive={}
def auto_paint(k):
 if k in automotive:return automotive[k]
 m=mats[k].copy();m.name='Fastback • '+data['mat'][k]['color']
 b=m.node_tree.nodes['Principled BSDF']
 b.inputs['Metallic'].default_value=.42;b.inputs['Roughness'].default_value=.29
 b.inputs['Coat Weight'].default_value=.74;b.inputs['Coat Roughness'].default_value=.135
 automotive[k]=m
 return m
for key,g in data['groups'].items():
 col=collection(key);me=bpy.data.meshes.new(key)
 me.from_pydata(g['p'],[],[(j,j+1,j+2) for j in range(0,len(g['p']),3)]);me.update()
 uv=me.uv_layers.new(name='Game UV')
 for l in me.loops:uv.data[l.index].uv=g['uv'][l.vertex_index]
 lookup={}
 for f,k in zip(me.polygons,g['m']):
  if k not in lookup:lookup[k]=len(lookup);me.materials.append(auto_paint(k) if key.startswith('09') else mats[k])
  f.material_index=lookup[k]
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0001)
 bm.to_mesh(me);bm.free();me.update()
 obj=bpy.data.objects.new(key,me);col.objects.link(obj)
 if not key.startswith(('05','06','07','09')):
  bevel=obj.modifiers.new('Edge highlights','BEVEL');bevel.width=.003;bevel.segments=2;bevel.limit_method='ANGLE'
def slab(label,coords,scale,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=coords)
 ob=bpy.context.object;ob.name=label;ob.dimensions=scale;ob.data.materials.append(m)
road=mat('Wet aggregate','4c4b4c')
n=road.node_tree.nodes;b=n['Principled BSDF'];l=road.node_tree.links
tc=n.new('ShaderNodeTexCoord');tc.location=(-1260,-80)
def noise(scale,sy):
 tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=scale;tex.inputs['Detail'].default_value=5.3
 tex.location=(-1040,sy)
 l.new(tc.outputs['Generated'],tex.inputs['Vector']);return tex.outputs['Fac']
coarse=noise(63,270);fine=noise(12966,-174)
def gradient(source,colors,y):
 ramp=n.new('ShaderNodeValToRGB');ramp.location=(-710,y)
 for pt,(p,col) in zip(ramp.color_ramp.elements,colors):
  pt.position=p;pt.color=col
 l.new(source,ramp.inputs['Fac'])
 return ramp.outputs[0]
l.new(gradient(fine,[(.21,(.016,.021,.026,1)),(.78,(.134,.129,.12,1))],-165),b.inputs['Base Color'])
l.new(gradient(coarse,[(.417,(.078,.078,.078,1)),(.641,(.552,.552,.552,1))],305),b.inputs['Roughness'])
bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.32;bump.inputs['Distance'].default_value=.0093;bump.location=(-375,-261)
l.new(fine,bump.inputs['Height']);l.new(bump.outputs['Normal'],b.inputs['Normal'])
slab('Park Street • roadbed',(-6,12,-.05),(172,265,.216),road)
# Three bookmarked cameras, all in the same metre-scale scene.
def local(x,y,z):return (x-119.35,-z-47.94,y)
def setup(cam,label,lens,eye,aim):
 cam.name=label;cam.data.type='PERSP';cam.data.lens=lens;cam.location=local(*eye);point(cam,local(*aim))
 return cam
cam=setup(s.camera,'01  •  North Cherry',27,(78.38,2.28,-119.2),(101.2,4.19,-130.98))
for k,(label,lens,eye,aim) in enumerate([
 ('05  •  Park and Cherry',29,(84.74,2.26,-51.12),(105.56,6.16,-69.81)),
 ('02  •  Lucky Rooster Yarns',34,(104.58,1.8,-58.78),(109.12,2.49,-67.16)),
 ('03  •  The Olathe Art Gallery',35,(125.52,1.73,-57.4),(124.95,2.41,-67.11)),
 ('04  •  Park Street Pastry',31,(113.45,1.71,-64.49),(119.59,3.39,-47.96))]):
 alt=cam.copy();alt.data=cam.data.copy();s.collection.objects.link(alt);setup(alt,label,lens,eye,aim)
sun=next(o for o in s.objects if o.type=='LIGHT')
sun.location=(-8,-4.8,3.96);point(sun,(0,0,0));sun.data.energy=5.87;sun.data.angle=.081;sun.data.color=(1,.737,.477)
nt=s.world.node_tree;n=nt.nodes;l=nt.links;bg=n['Background'];bg.inputs['Strength'].default_value=.68
sky=n.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_elevation=.149;sky.sun_rotation=2.54;sky.sun_disc=False;sky.location=(-470,241)
sky.air_density=1.35;sky.dust_density=.63
ray=n.new('ShaderNodeLightPath');ray.location=(-765,50);mix=n.new('ShaderNodeMixRGB');mix.location=(-320,220);mix.inputs[1].default_value=(.57,.68,.94,1)
l.new(ray.outputs['Is Camera Ray'],mix.inputs[0]);haze=n.new('ShaderNodeMixRGB');haze.blend_type='MULTIPLY';haze.location=(-552,505);haze.inputs[0].default_value=1;haze.inputs[2].default_value=(.32,.435,.654,1);l.new(sky.outputs['Color'],haze.inputs[1]);l.new(haze.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],bg.inputs[0])
s.render.film_transparent=False;s.cycles.samples=16;s.cycles.sample_clamp_indirect=2;s.render.resolution_x=1440;s.render.resolution_y=810;s.render.resolution_percentage=100
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.13
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
for scr in bpy.data.screens:
 for a in scr.areas:
  if a.type=='VIEW_3D':
   sp=a.spaces.active;view=sp.region_3d;view.view_location=local(101,4,-130);view.view_distance=29;view.view_rotation=cam.rotation_euler.to_quaternion();view.view_perspective='CAMERA'
   sp.shading.type='MATERIAL';sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True;sp.shading.show_object_outline=False;sp.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=cam
txt=bpy.data.texts.new('About this scene')
txt.write('Olathe Night Shift | Park and Cherry. Press F12 to render. Select a numbered camera and use Ctrl + Numpad 0 to switch views. The building outlines are mapped. The details are artistic interpretations. This scene contains game geometry with Blender lighting and materials, plus extra background trees. Map data © OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright')
bpy.context.preferences.filepaths.save_version=0
s.render.filepath='//North-Cherry.png'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/North-Cherry.blend'),compress=True)
if os.getenv('DRAFT'):
 s.render.resolution_percentage=42;s.cycles.samples=4
s.render.filepath=str(root/'build/corner/North-Cherry.png')
bpy.ops.render.render(write_still=True)
