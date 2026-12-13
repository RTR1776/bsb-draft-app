import bpy,bmesh,json,math,os
from pathlib import Path
from mathutils import Vector as V
root=Path(__file__).resolve().parent.parent
data=json.loads((root/'build/corner/street.json').read_text())
s=bpy.context.scene
house=data.get('house',False)
avenue=data.get('avenue',False)
west=data.get('west',False)
impact=data.get('impact',False)
title='Impact' if impact else 'West-Santa-Fe' if west else 'Kansas-Avenue' if avenue else 'Olathe-Group-AA' if house else 'North-Cherry'
cx,cz=(-619,-226) if west else (-17.6,77) if avenue else (4.09,192.25) if house else (119.35,-47.94)
s.name=title.replace('-',' ')+' • Olathe'
trees=list(s.collection.children)
def collection(name):
 col=bpy.data.collections.new(name);s.collection.children.link(col)
 return col
garden=collection('08  •  Street trees')
for i,t in enumerate(data['grove']):
 pivot=bpy.data.objects.new('Tree %d'%(i+1),None)
 garden.objects.link(pivot);pivot.location=(t['x']-cx,-t['z']+cz,.106)
 pivot.rotation_euler.z=t['angle'];pivot.scale=[t['h']/9]*3
 for o in trees[t['kind']].objects:
  ob=o.copy();ob.location=(0,0,0);ob.parent=pivot;garden.objects.link(ob)
# Distant canopies close off the horizon in the limited street study.
for j,(x,z) in enumerate(([(x,-306-13*math.sin(x)) for x in range(-820,-200,19)] + [(-76,201),(-68,205),(-70,212),(-57,219),(-52,200),(-41,197),(-43,226),(-49,231),(-60,228),(-63,234),(-25,241),(-17,235),(-6,235),(-8,237)] if west else [(-50,228),(-44,226),(-36,224),(-30,226),(-18,229),(-9,230),(-2,229),(5,226),(11,227),(19,226),(24,223),(-56,146),(-42,152),(-61,151),(-51,205),(25,215),(22,203),(29,176),(-56,101),(-55,-54),(-45,-74),(-53,-196),(-55,-215),(-30,-263),(-48,-239)] if avenue else [(25,177),(28,181),(29,190),(28,198),(30,204),(4,170),(-2,166),(28,211),(11,173),(13,161),(29,169),(17,173),(21,170)] if house else [(87,-171),(99,-168),(106,-171),(86,-180),(162,-62),(171,-66),(172,-53),(160,-52),(83,-100)])):
 for o in trees[j%3].objects:
  ob=o.copy();ob.location=(x-cx,-z+cz,0);ob.scale=[1.16+(j%4)*.13]*3;ob.rotation_euler.z=j*3.9;garden.objects.link(ob)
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
  if west and tex!='sprig.png' and hex!='ffffff':
   tint=n.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1;tint.inputs[2].default_value=rgb
   l.new(node.outputs['Color'],tint.inputs[1]);l.new(tint.outputs[0],b.inputs['Base Color'])
  if im.size[0]==512 and im.size[1]==512 and tex!='sprig.png':
   bump=n.new('ShaderNodeBump');bump.location=(-380,-305);bump.inputs['Strength'].default_value=.54;bump.inputs['Distance'].default_value=.011
   l.new(node.outputs['Color'],bump.inputs['Height']);l.new(bump.outputs['Normal'],b.inputs['Normal']);m.name='Running bond brick'
  if lit:
   l.new(node.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.24
 elif lit:
  b.inputs['Emission Color'].default_value=rgb;b.inputs['Emission Strength'].default_value=2.1
 if west and hex in ('c9d0cf','e3e4df','e7e4d8','a5a6ab','bbc6c6'):
  b.inputs['Metallic'].default_value=.33;b.inputs['Roughness'].default_value=.241
 if west and hex=='36383b':
  b.inputs['Roughness'].default_value=.344
 if hex in ('34494e','718288','344a53','49606b','4b6063','385052','41535a','43545a','526368','486470','486168','4a5d63','374954','50606a','627782') or opacity<1:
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
if west:
 slab('Prairie',(0,-15,-.124),(1888,828,.214),mat('Field','687546'))
 slab('S Kansas Ave',(590,-432,-.115),(102,129,.226),road)
 for x,y,z,sz,power in [(-34.61,2.99,207.91,5.3,325),(-40.02,3,207.93,5,244),(-47,2.95,207.93,4,230)]:
  bpy.ops.object.light_add(type='AREA',location=(x-cx,-z+cz,y));a=bpy.context.object;a.data.energy=power;a.data.shape='DISK';a.data.size=sz;a.data.color=(.91,.947,1)
elif avenue:slab('Kansas Avenue',(50,103,-.114),(284,626,.218),road)
elif house:
 slab('Lawn',(0,0,-.107),(240,245,.202),mat('Summer green','687348'))
else:slab('Park Street • roadbed',(-6,12,-.05),(172,265,.216),road)
# Three bookmarked cameras, all in the same metre-scale scene.
def local(x,y,z):return (x-cx,-z+cz,y)
def setup(cam,label,lens,eye,aim):
 cam.name=label;cam.data.type='PERSP';cam.data.lens=lens;cam.location=local(*eye);point(cam,local(*aim))
 return cam
if avenue:
 views=[
 (27,'JOCO Art Garden',36,(4.1,2.105,-169.41),(13.88,1.63,-182.41)),
 (28,'Performance lawn',28,(30.41,2.42,-146.3),(40.2,3.574,-181.26)),
 (29,'History Plaza',28,(23.6,3.37,-86.29),(37.9,2.917,-68.04)),
 (90,'Johnson County Square aerial',27,(-42.1,104.81,-105.62),(34.6,2.34,-134.36)),
 (19,'Barber shop and market',33,(-16.9,2.18,193.2),(-31.3,2.18,187.18)),
 (20,'Las Comadres',36,(-19.62,2.05,181.32),(-31.29,2.16,184.57)),
 (17,'AppleCore',32,(-10.15,2.26,201.1),(2.9,2.32,206.958)),
 (18,'Xtreme Suds',35,(-19.4,2.145,211.8),(-31.6,2.1,207.94)),
 (21,'Faith Journey',33,(-17,2.1,165),(-31.2,2.2,171.5)),
 (22,'218 South Kansas',26,(-11.8,2.61,180.9),(2.2,2.1,168.3)),
 (23,'Third Street Social',23,(-9,2.57,78.96),(-29.6,3.54,73.3)),
 (24,'111 South Kansas',29,(-16,2.17,-8.5),(-29,2.31,3.3)),
 (25,'Administration building',23,(-7.5,5.2,-70.01),(32.51,9.45,-22.2)),
 (26,'The Cutting Room',26,(-11,2.31,-53.45),(-29,2.72,-38.01)),
 (1,'Pizza',30,(-10.84,2.73,122.2),(13.8,2.58,132.61)),
 (0,'Looking north to Park',32,(-17.75,3.6,91),(-18,3,-44))]
 if west:
  views=[
  (18,'223  •  Wash house',34,(-21.373,1.865,210.716),(-31.63,2.076,207.56)),
  (33,'522  •  Gable and stoop',36,(-450.18,2.057,-246.87),(-459.33,2.23,-264.46)),
  (34,'606  •  Bungalow',34,(-473.06,1.905,-249.89),(-477.6,2.28,-268.31)),
  (35,'708  •  Front veranda',34,(-581.4,1.945,-250.65),(-586.91,2.193,-267.88)),
  (31,'515  •  Pine Street',31,(-379.956,1.96,-222.09),(-387.41,3.221,-202.4)),
  (36,'Calamity Line Park',32,(-758.4,1.699,-212.67),(-748.3,1.731,-204.43)),
  (32,'Fairview garden',25,(-377.141,2.716,-232.59),(-361.51,1.93,-254.29)),
  (30,'Walnut',33,(-263.1,2.675,-216.68),(-283.8,2.788,-248.1)),
  (37,'UMB',30,(-852.99,2.173,-251.81),(-872.86,2.57,-275.76)),
  (38,'West Santa Fe Plaza',33,(-1067.3,2.418,-277.76),(-1056.14,3.3,-302.06)),
  (39,'Parker',31,(-1164.5,2.813,-254.27),(-1226.1,3.595,-251.95)),
  (40,'Service station',29,(-1189.9,2.67,-276.83),(-1163.8,3.247,-314.14)),
  (88,'Westbound',33,(-463,1.28,-227.3),(-455.94,1.50,-233.18)),
  (89,'Low angle',39,(-464,.87,-227.03),(-455.28,1.34,-233.4)),
  (87,'Tail lights',38,(-462.4,1.67,-228.93),(-455.69,1.45,-233.2))]
 if impact:views=[
  (86,'Impact',33,(-25.88,1.746,201.084),(-29.727,1.718,206.616)),
  (85,'At the sill',28,(-29.013,1.347,203.171),(-31.22,1.094,206.893)),
  (84,'Glass',29,(-27.72,1.81,210.76),(-30.735,.987,206.5))]
 cams={}
 for i,label,lens,eye,aim in views:
  c=s.camera if not cams else bpy.data.objects.new(label,bpy.data.cameras.new(label))
  if cams:s.collection.objects.link(c)
  cams[i]=setup(c,label,lens,eye,aim)
 cam=cams[86 if impact else 33 if west else 27];s.camera=cam
elif house:
 cam=setup(s.camera,'01  •  View from Kansas Avenue',44,(-16.8,2.65,201.97),(4.1,3.56,192.60))
 for label,lens,eye,aim in [('02  •  Porch and front door',35,(-3.7,2.27,190.21),(3.2,2.524,191.7)),('03  •  Front elevation',46,(-15.91,2.27,192.25),(4.2,3.12,192.25))]:
  alt=cam.copy();alt.data=cam.data.copy();s.collection.objects.link(alt);setup(alt,label,lens,eye,aim)
else:
 cam=setup(s.camera,'01  •  North Cherry',27,(78.38,2.28,-119.2),(101.2,4.19,-130.98))
 for k,(label,lens,eye,aim) in enumerate([
  ('05  •  Park and Cherry',29,(84.74,2.26,-51.12),(105.56,6.16,-69.81)),
  ('02  •  Lucky Rooster Yarns',34,(104.58,1.8,-58.78),(109.12,2.49,-67.16)),
  ('03  •  The Olathe Art Gallery',35,(125.52,1.73,-57.4),(124.95,2.41,-67.11)),
  ('04  •  Park Street Pastry',31,(113.45,1.71,-64.49),(119.59,3.39,-47.96))]):
  alt=cam.copy();alt.data=cam.data.copy();s.collection.objects.link(alt);setup(alt,label,lens,eye,aim)
sun=next(o for o in s.objects if o.type=='LIGHT' and o.data.type=='SUN')
sun.location=(-8,-4.8,3.96);point(sun,(0,0,0));sun.data.energy=5.87;sun.data.angle=.081;sun.data.color=(1,.737,.477)
nt=s.world.node_tree;n=nt.nodes;l=nt.links;bg=n['Background'];bg.inputs['Strength'].default_value=.68
sky=n.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_elevation=.149;sky.sun_rotation=2.54;sky.sun_disc=False;sky.location=(-470,241)
sky.air_density=1.35;sky.dust_density=.63
ray=n.new('ShaderNodeLightPath');ray.location=(-765,50);mix=n.new('ShaderNodeMixRGB');mix.location=(-320,220);mix.inputs[1].default_value=(.57,.68,.94,1)
l.new(ray.outputs['Is Camera Ray'],mix.inputs[0]);haze=n.new('ShaderNodeMixRGB');haze.blend_type='MULTIPLY';haze.location=(-552,505);haze.inputs[0].default_value=1;haze.inputs[2].default_value=(.32,.435,.654,1);l.new(sky.outputs['Color'],haze.inputs[1]);l.new(haze.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],bg.inputs[0])
s.render.film_transparent=False;s.cycles.samples=48 if house else 16;s.cycles.sample_clamp_indirect=2;s.render.resolution_x=1440;s.render.resolution_y=810;s.render.resolution_percentage=100
if avenue:
 s.render.resolution_x=1152;s.render.resolution_y=648;s.cycles.samples=int(os.getenv('SAMPLES','10'));s.cycles.use_denoising=False
 sun.location=(-5,-7,5);point(sun,(0,0,0));sun.data.energy=4.7;sun.data.color=(1,.824,.635)
elif house:
 sun.data.energy=4.2;sun.data.angle=.199;sun.data.color=(1,.873,.743)
 s.cycles.use_denoising=False
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.13
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
for scr in bpy.data.screens:
 for a in scr.areas:
  if a.type=='VIEW_3D':
   sp=a.spaces.active;view=sp.region_3d;view.view_location=local(4.1,3.24,192.42) if house else local(101,4,-130);view.view_distance=29;view.view_rotation=cam.rotation_euler.to_quaternion();view.view_perspective='CAMERA'
   sp.shading.type='MATERIAL';sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True;sp.shading.show_object_outline=False;sp.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=cam
txt=bpy.data.texts.new('About this scene')
txt.write('Olathe Night Shift | '+title+'. Press F12 to render. Select a numbered camera and use Ctrl + Numpad 0 to switch views. The building outlines are mapped. The details are artistic interpretations. This scene contains game geometry with Blender lighting and materials, plus extra background trees. Map data © OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright')
bpy.context.preferences.filepaths.save_version=0
s.render.filepath='//'+title+'.png'
bpy.ops.wm.save_as_mainfile(filepath=str(root/(('build/corner/' if impact else 'art/')+title+'.blend')),compress=True)
if avenue:
 for i,c in cams.items():
  if os.getenv('SHOTS') and str(i) not in os.getenv('SHOTS').split(','):continue
  s.camera=c;sun.location=(-5,-7,5) if i>=27 else (-7 if i in (1,17,22,25) else 7,-4,5);point(sun,(0,0,0))
  if west:
   sun.location=(6,-3.6,4.1) if i==18 or impact else (-4,7,4.6) if i in (31,32,36) else (-4,-7,5.1)
   point(sun,(0,0,0));sun.data.energy=4.03;sun.data.angle=.114
  if west and i==88:
   s.render.resolution_x=1728;s.render.resolution_y=972
   sky.sun_elevation=.069;bg.inputs['Strength'].default_value=.28
   mix.inputs[1].default_value=(.26,.42,.86,1)
   sun.location=(-4,-3,1.12);point(sun,(0,0,0));sun.data.energy=1.84;sun.data.color=(1,.463,.188)
   for k,m in mats.items():
    if data['mat'][k]['color']=='36383b':
     b=m.node_tree.nodes['Principled BSDF']
     b.inputs['Metallic'].default_value=.27;b.inputs['Roughness'].default_value=.196
     nd=m.node_tree.nodes;ln=m.node_tree.links
     cr=nd.new('ShaderNodeTexCoord');noise=nd.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=145;noise.inputs['Detail'].default_value=6
     ln.new(cr.outputs['Object'],noise.inputs['Vector'])
     bump=nd.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.38;bump.inputs['Distance'].default_value=.0012
     ln.new(noise.outputs['Fac'],bump.inputs['Height']);ln.new(bump.outputs['Normal'],b.inputs['Normal'])
   for x,z in [(-447,-231.42),(-439,-235.3)]:
    for side,color in [(1,(1,.009,.018)),(-1,(.01,.061,1))]:
     bpy.ops.object.light_add(type='POINT',location=local(x-.2,1.78,z+.635*side))
     lamp=bpy.context.object.data;lamp.energy=127;lamp.color=color;lamp.shadow_soft_size=.22
   for x,z in [(-455,-232.6),(-447,-231.42)]:
    for side in [-1,1]:
     bpy.ops.object.light_add(type='SPOT',location=local(x-2.409,.623,z+side*.663))
     lamp=bpy.context.object.data;lamp.energy=84;lamp.color=(.9,.96,1);lamp.spot_size=1.32;lamp.spot_blend=.82
     point(bpy.context.object,local(x-5.8,.02,z+side*.765))
   s.view_settings.exposure=.37
   s.use_nodes=True
   tree=s.node_tree
   glow=tree.nodes.new('CompositorNodeGlare');glow.glare_type='FOG_GLOW';glow.quality='HIGH';glow.threshold=1.68;glow.size=7
   tree.links.new(tree.nodes.get('Render Layers').outputs['Image'],glow.inputs['Image'])
   tree.links.new(glow.outputs['Image'],tree.nodes.get('Composite').inputs['Image'])
  s.render.filepath=str(root/'build/corner'/(('west%d.png' if west else 'ave%d.png')%i));bpy.ops.render.render(write_still=True)
elif os.getenv('DRAFT'):
 s.render.resolution_percentage=66;s.cycles.samples=4
if not avenue:
 s.render.filepath=str(root/('build/corner/'+title+'.png'))
 bpy.ops.render.render(write_still=True)
