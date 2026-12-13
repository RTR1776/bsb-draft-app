 // The source art is authored in display colours. Keep the finish in that space,
 // including the shoulders of the tone curve, so existing signs stay legible.
 function makeFinish(){
  if(flat||!renderer.getDrawingBufferSize)return null;
  const depthOK=renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture');
  const size=new T.Vector2(),pixel={value:new T.Vector2()},clip={value:new T.Vector3()};
  const frame=new T.WebGLRenderTarget(1,1,{depthBuffer:true,minFilter:T.LinearFilter});
  if(depthOK)frame.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const glow=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.LinearFilter}));
  const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const tri=new T.Mesh(new T.PlaneGeometry(2,2));tri.frustumCulled=false;screen.add(tri);
  const fade={value:0},evening={value:0},budget={value:0};
  const input={value:null},axis={value:new T.Vector2()};
  const shader=(fragmentShader,uniforms)=>new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 tc; void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'varying vec2 tc; uniform sampler2D src; uniform vec2 px; uniform float night; \n'+fragmentShader
  });
  const picture={value:frame.texture};
  const prefilter=shader(`
   vec3 bright(vec2 p){
    vec3 c=texture2D(src,p).rgb;
    float l=max(max(c.r,c.g),c.b);
    return c*c*smoothstep(.68-.12*night,1.,l);
   }
   void main(){
    vec2 d=px*1.16;
    gl_FragColor=vec4((bright(tc+d)+bright(tc-d)+bright(tc+vec2(d.x,-d.y))+bright(tc+vec2(-d.x,d.y)))*.25,1.);
   }`,{src:picture,px:pixel,night:fade});
  const blur=shader(`
   uniform vec2 dir;
   void main(){
    vec3 c=texture2D(src,tc).rgb*.227027;
    c+=(texture2D(src,tc+dir*1.384616).rgb+texture2D(src,tc-dir*1.384616).rgb)*.316216;
    c+=(texture2D(src,tc+dir*3.230769).rgb+texture2D(src,tc-dir*3.230769).rgb)*.070270;
    gl_FragColor=vec4(c,1.);
   }`,{src:input,dir:axis,px:pixel,night:fade});
  const grade=shader(`
   uniform sampler2D bloomTex;uniform highp sampler2D depthMap;
   uniform vec3 lens;
   uniform float gold,full;
   float luma(vec3 v){return dot(v,vec3(.258,.631,.111));}
   // Pair opposite samples to reject a sloped road and preserve fine silhouettes.
   float eyeZ(vec2 t){
    float d=texture2D(depthMap,t).r;
    return lens.x/(1.-d*lens.y);
   }
   float pairDark(vec2 offset,float z,float radius){
    vec2 delta=vec2(z-eyeZ(tc+offset),z-eyeZ(tc-offset));
    vec2 slope=delta*inversesqrt(delta*delta+radius*radius*.42);
    vec2 near=1.-smoothstep(vec2(.19),vec2(.82+radius*4.),abs(delta));
    return max(0.,dot(slope,near)-.095);
   }
   float contact(){
    ${depthOK?`
    float z=eyeZ(tc);
    if(z>84.)return 0.;
    float radius=clamp(.28*lens.z/z,2.,27.);
    vec2 p=px*radius;
    float r=radius*z/lens.z;
    float ao=pairDark(p*vec2(.18,.11),z,r*.21)+pairDark(p*vec2(-.19,.37),z,r*.42)
            +pairDark(p*vec2(.68,-.16),z,r*.7);
    if(full>.5){
     ao+=pairDark(p*vec2(.18,.95),z,r)+pairDark(p*vec2(-.42,-.49),z,r*.65)
        +pairDark(p*vec2(-.105,.16),z,r*.2);
     ao*=.5;
    }
    return min(.51,ao*.19)*(1.-smoothstep(32.,84.,z));`:'return 0.;'}
   }
   void main(){
    vec3 c=texture2D(src,tc).rgb;
    vec3 w=texture2D(src,tc-vec2(px.x,0.)).rgb,e=texture2D(src,tc+vec2(px.x,0.)).rgb;
    vec3 s=texture2D(src,tc-vec2(0.,px.y)).rgb,n=texture2D(src,tc+vec2(0.,px.y)).rgb;
    vec3 avg=(w+e+n+s)*.25;
    vec2 grad=vec2(luma(n-s),luma(w-e));
    float edge=dot(grad,grad);
    if(edge>.008){
     vec2 a=normalize(grad)*px*.73;
     vec3 smoothC=(texture2D(src,tc+a).rgb+texture2D(src,tc-a).rgb)*.5;
     c=mix(c,smoothC,.73);
    }else c+=clamp((c-avg)*.22,vec3(-.028),vec3(.028));
    c*=1.-contact();
    vec3 b=texture2D(bloomTex,tc).rgb;
    c+=b*(.155+.54*night+.09*gold)*(1.-.72*c);
    float y=luma(c);
    c=mix(vec3(y),c,.945);
    c=(c-.39)*1.125+.381;
    c+=vec3(-.008,.012,.036)*(1.-smoothstep(.07,.56,y));
    c+=vec3(.042,.009,-.028)*smoothstep(.38,.94,y)*(.7+gold*.5);
    c+=vec3(.021,.021,.029)*night;
    c=min(c,vec3(.79))+.223*(1.-exp(-max(vec3(0.),c-.79)*4.6));
    vec2 d=tc-.5;
    c*=1.-.21*dot(d,d);
    gl_FragColor=vec4(max(c,vec3(.008,.012,.023)),1.);
   }`,{src:picture,px:pixel,night:fade,bloomTex:{value:glow[0].texture},depthMap:{value:frame.depthTexture||frame.texture},lens:clip,gold:evening,full:budget});
  function pass(rt,mat){tri.material=mat;renderer.setRenderTarget(rt);renderer.render(screen,ortho)}
  return ()=>{
   renderer.getDrawingBufferSize(size);
   const w=size.x,h=size.y,coarse=quality==='balanced',f=coarse?6:4;
   frame.setSize(w,h);
   for(const g of glow)g.setSize(Math.ceil(w/f),Math.ceil(h/f));
   fade.value=lightLevel.value;evening.value=1-clamp(Math.abs(env.sunHeight.value)*2.3,0,1);budget.value=coarse?0:1;
   clip.value.set(camera.near,1-camera.near/camera.far,.5*h*camera.projectionMatrix.elements[5]);
   pixel.value.set(1/w,1/h);
   renderer.setRenderTarget(frame);renderer.render(scene,camera);
   pass(glow[0],prefilter);
   input.value=glow[0].texture;axis.value.set(1.43/glow[0].width,0);pass(glow[1],blur);
   input.value=glow[1].texture;axis.value.set(0,1.17/glow[0].height);pass(glow[0],blur);
   pass(null,grade)
  }
 }
 const finishFrame=makeFinish();

 // Only the simplified reflection scene is rendered into this small moving cube.
 // It follows the driver's neighbourhood instead of rendering six copies of the city.
 function makeProbe(){
  if(flat||!renderer.getDrawingBufferSize)return null;
  const rt=new T.WebGLCubeRenderTarget(touch?64:128,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const photo=new T.CubeCamera(.2,1950,rt),area=new T.Scene(),sky=world.sky.clone();
  const tower=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),640);
  const crowns=scene.children.filter(m=>m.name==='Distant trees').map(m=>{
   const c=new T.InstancedMesh(m.geometry,new T.MeshBasicMaterial({map:m.material.map,side:T.DoubleSide,alphaTest:.29}),290);
   c.frustumCulled=false;area.add(c);return c
  });
  const base=new T.Mesh(new T.PlaneGeometry(620,620),new T.MeshBasicMaterial());
  tower.frustumCulled=false;base.rotation.x=-Math.PI/2;area.add(sky,tower,base);
  const v=new T.Object3D(),ink=new T.Color(),last=new T.Vector3(1e6,0,0);
  let time=-1,cloud='',tick=-1;
  const body=playerCar.userData.shell;
  paintFinish.envMap=rt.texture;
  paintFinish.onBeforeCompile=s=>{
   s.vertexShader='attribute float isGlass; varying vec3 curveN; varying float pane; varying vec3 carPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pane=isGlass;carPoint=position;curveN=normalMatrix*vec3(position.x*.105,0.,position.z*.028);');
   s.fragmentShader='varying vec3 curveN; varying float pane; varying vec3 carPoint;\n'+s.fragmentShader.replace('#include <envmap_fragment>',`
    vec3 N=normalize(curveN+normal);
    vec3 V=normalize(vViewPosition);
    float grazing=pow(1.-abs(dot(V,N)),3.0);
    vec3 refl=inverseTransformDirection(reflect(-V,N),viewMatrix);
    vec3 panorama=textureCube(envMap,refl).rgb;
    float trim=step(.23,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
    float coat=(.105+.37*grazing)*trim;
    outgoingLight=outgoingLight*(1.-coat*.63)+panorama*panorama*coat*1.5;
    if(pane>.5)outgoingLight=outgoingLight*.17+panorama*(.48+.41*grazing)*vec3(.77,.95,1.);
   `);
  };
  paintFinish.needsUpdate=true;
  function block(x,y,z,w,h,d,c,s){
   if(tower.count>=640)return;
   v.position.set(x,y,z);v.scale.set(w,h,d);v.rotation.y=0;v.updateMatrix();
   tower.setMatrixAt(tower.count,v.matrix);tower.setColorAt(tower.count++,ink.setHex(c).multiplyScalar(s))
  }
  return ()=>{
   if(!playerCar.visible||foot||camMode===2)return;
   const at=playerCar.position,low=quality==='balanced',travel=last.distanceToSquared(at);
   if(weather===cloud&&Math.abs(time-minutes)<4&&travel<144&&
     ((travel<(low?12:2.3))||simTime-tick<(low?.25:.105)))return;
   last.copy(at);cloud=weather;time=minutes;tick=simTime;
   const light=1-.76*lightLevel.value;
   base.material.color.setHex(0x514d49).multiplyScalar(light);base.position.set(at.x,0,at.z);
   photo.position.set(at.x,1.52,at.z);sky.position.copy(photo.position);tower.count=0;
   for(const b of world.polys){
    const x=(b.minX+b.maxX)*.5,z=(b.minZ+b.maxZ)*.5,w=b.maxX-b.minX,d=b.maxZ-b.minZ;
    if(Math.abs(x-at.x)>85+w*.5||Math.abs(z-at.z)>85+d*.5)continue;
    const h=b.height||Math.min(16,3.6+w*.14);
    block(x,h*.5,z,w,h,d,(w+d)%3<1?0x986552:0x8c8880,light);
    for(let y=2;y<h;y+=3.6)block(x,y,z,w+.12,1.32,d+.12,0x39505c,light);
    block(x,h,z,w+.25,.22,d+.25,0xdccbad,light);
   }
   for(const p of world.lamps){
    if(Math.abs(at.x-p.x)+Math.abs(at.z-p.z)>67)continue;
    const h=p.h||6.2;
    block(p.x,h*.5,p.z,.17,h,.17,0x302e2a,light);
    block(p.x,h,p.z,.67,.48,.67,0xffc489,1.1)
   }
   for(const b of crowns)b.count=0;
   for(const t of world.treeSpots){
    if(Math.abs(at.x-t.x)+Math.abs(at.z-t.z)>102)continue;
    const b=crowns[t.kind];if(!b||b.count===290)continue;
    v.position.set(t.x,0,t.z);v.rotation.y=Math.atan2(at.x-t.x,at.z-t.z);v.scale.setScalar(t.h/9);v.updateMatrix();
    b.setMatrixAt(b.count++,v.matrix)
   }
   tower.instanceMatrix.needsUpdate=true;if(tower.instanceColor)tower.instanceColor.needsUpdate=true;
   for(const c of crowns){c.instanceMatrix.needsUpdate=true;c.material.color.setScalar(light)}
   photo.update(renderer,area)
  }
 }
 const reflectCity=makeProbe();
