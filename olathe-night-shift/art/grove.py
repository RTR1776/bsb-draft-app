"""Build the editable street trees, then bake far-view cutouts for Night Shift."""
import bpy,random,math,os,sys,struct,base64,json
from mathutils import Vector as V
from math import sin,cos,pi,tau
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.samples=9;s.cycles.max_bounces=3;s.cycles.transparent_max_bounces=20;s.cycles.use_denoising=False
s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=576;s.render.resolution_percentage=100
s.view_settings.view_transform='Standard'
world=bpy.data.worlds.new('Skylight');s.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.74,.82,1,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.84
def point(o,to):o.rotation_euler=(V(to)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-19,4.7));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=10.0;point(cam,(0,0,4.7));s.camera=cam
bpy.ops.object.light_add(type='SUN',location=(-5,-3,9));sun=bpy.context.object;sun.data.energy=2.35;sun.data.angle=.24;point(sun,(0,0,0))
def mat(name,leaf):
 m=bpy.data.materials.new(name);m.use_nodes=True
 nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF']
 b.inputs['Roughness'].default_value=.83;b.inputs['Specular IOR Level'].default_value=.18
 if leaf:
  a=n.new('ShaderNodeTexImage');a.image=bpy.data.images.load(str(root/'sprig.png'));a.image.pack();a.location=(-560,10)
  l.new(a.outputs['Color'],b.inputs['Base Color']);l.new(a.outputs['Alpha'],b.inputs['Alpha'])
  l.new(a.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.14
  m.diffuse_color=(.25,.42,.087,1)
 else:
  b.inputs['Base Color'].default_value=(.115,.065,.039,1)
  m.diffuse_color=(.12,.072,.036,1)
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=40;tex.location=(-650,32)
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.5;bump.inputs['Distance'].default_value=.055;bump.location=(-350,-110)
  l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],b.inputs['Normal'])
 return m
bark=mat('Riven bark',False);foliage=mat('Compound leaves • cutout',True)
U=random.uniform
def radial(a):return V((cos(a),sin(a),0))
up=V((0,0,1))
def tube(path,widths,n):
 rings=[]
 for i,(p,w) in enumerate(zip(path,widths)):
  f=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
  if not i:base=V((1,0,0)) if abs(f.x)<.9 else V((0,1,0))
  across=f.cross(base).normalized();base=across.cross(f).normalized()
  ring=[]
  for k in range(n):
   a=k*tau/n;ring.append(len(wood));wood.append(p+w*(cos(a)*base+sin(a)*across)*U(.89,1.09))
  if rings:
   prev=rings[-1]
   for k in range(n):wf.append([prev[k-1],prev[k],ring[k],ring[k-1]])
  rings.append(ring)
def spray(anchor,out,a,length):
 axis=out.normalized();r=axis.cross(up)
 if r.length<.02:r=V((1,0,0))
 r.normalize();q=axis.cross(r)
 across=(r*cos(a)+q*sin(a))*(length*U(.46,.61));start=anchor-out*.12
 end=start+axis*length-up*.07;mid=(end+start)*.5+up*.088
 i=len(leaves)
 leaves.extend([start-across,start+across,mid+across,mid-across,end-across,end+across])
 lf.extend([(i,i+1,i+2,i+3),(i+3,i+2,i+5,i+4)])
 lu.extend([(0,0),(1,0),(1,.5),(0,.5),(0,1),(1,1)])
def shrub(a,p,size,axis):
 for j in range(4):
  d=(axis*.82+radial(a+j*1.61)*U(.48,1.07)+up*U(-.25,.73)).normalized()
  spray(p,d,U(0,tau),size*U(.8,1.32))
def build(kind):
 random.seed(5041+kind*117)
 p0=V((0,0,-.025));spread=[1,.74,1.1][kind]
 spine=[p0,V((.005,0,.26)),V((.075,-.04,1.32)),V((.02,.05,2.16)),V((-.07,.13,3.1)),V((-.09,-.07,4.15)),V((.16,.04,5.05)),V((.1,-.1,6.0)),V((-.04,.06,6.81)),V((.06,.13,7.48))]
 tube(spine,[.262,.188,.145,.134,.114,.092,.073,.054,.032,.011],11)
 for i in range(7):
  d=radial(i*.89);tube([p0+up*.48+d*.055,p0+d*.17+up*.135,p0+d*.48],[.075,.094,.019],5)
 for i in range(19):
  t=i/18;z=3+5*t;idx=min(8,3+int(t*6));p=spine[idx].lerp(spine[idx+1],U(.04,.68))
  a=i*2.4+kind+.3*U(-1,1);d=radial(a);v=radial(a+pi/2)
  run=(2.58-.96*t-1.45*t**5)*U(.74,1.13)*spread
  dz=min(8.24-p.z,U(1.55,2.28)+.5*kind)
  if kind==2:dz*=.8
  tip=p+d*run+up*dz+v*U(-.26,.26)
  p1=p+d*(run*.22)+up*(dz*.38)+v*U(-.17,.17)
  p2=p+d*(run*.62)+up*(dz*.76)+v*U(-.19,.19)
  p3=tip.lerp(p2,.32)+up*U(-.1,.16)
  tube([p,p1,p2,p3,tip],[.075-.04*t,.062-.03*t,.044-.021*t,.021,.008],6)
  for j in range(5):
   start=[p1,p1.lerp(p2,.56),p2,p3,tip][j]
   angle=a+(-1 if j%2 else 1)*U(.62,1.57)
   end=start+radial(angle)*U(.5,1.02)*spread+up*U(.12,1.07);end.z=min(end.z,8.15)
   joint=start.lerp(end,.53)+d*U(-.16,.16)+up*.09
   tube([start,joint,end],[.027,.019,.004],4)
   shrub(angle,end,.96,radial(angle)+up*U(-.66,.72))
   if j%2==0:shrub(angle+.6,joint,.89,d*.45+up*.7)
  shrub(a,tip,.92,d+.7*up)
 for j in range(9):shrub(j,spine[8]+radial(j)*.36+up*U(0,.94),1.16,radial(j)*.8+up)
def create(name,vs,faces,mat,uv=None):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],faces);mesh.materials.append(mat);mesh.update()
 if uv:
  layer=mesh.uv_layers.new(name='Sprig')
  for loop in mesh.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
 else:
  for p in mesh.polygons:p.use_smooth=True
 obj=bpy.data.objects.new(name,mesh);col.objects.link(obj)
 return obj
def export(obj):
 me=obj.data;me.calc_loop_triangles()
 verts=[];ids=[]
 for v in me.vertices:
  x,y,z=v.co;verts.extend([round(x*1000),round(z*1000),round(-y*1000)])
 for f in me.loop_triangles:ids.extend(f.vertices)
 def pack(fmt,lst):return base64.b64encode(struct.pack('<'+str(len(lst))+fmt,*lst)).decode()
 return [pack('h',verts),pack('H',ids)]
trees=[]
for kind,name in enumerate(['Broad crown','Upright crown','Spreading crown']):
 col=bpy.data.collections.new(name);s.collection.children.link(col)
 wood=[];wf=[];leaves=[];lf=[];lu=[];build(kind)
 w=create(name+' • trunk and branches',wood,wf,bark);l=create(name+' • leaf sprays',leaves,lf,foliage,lu)
 trees.append(dict(wood=export(w),leaves=export(l)))
 print('MODEL',kind,len(wood),len(leaves),flush=True)
 s.render.filepath=str(root/('canopy%d.png'%kind));bpy.ops.render.render(write_still=True)
 col.hide_render=True
 for o in col.objects:o.location.x=(kind-1)*8.25
for child in s.collection.children:child.hide_render=False
cam.location=(0,-25,6.6);cam.data.ortho_scale=27;point(cam,(0,0,4.4))
open('geometry.json','w').write(json.dumps(trees,separators=(',',':')))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Trees.blend'),compress=True)
