 // Blender builds this single block in art/library_scene.py. Keep lighting
 // live when the camera leaves the tour for the sidewalk or a passing car.
 const libraryBlock=(()=>{
  const kit=__LIBRARY_KIT__;
  const group=new T.Group();
  const {sin,cos}=Math;
  group.name='Downtown Library • Santa Fe';
  scene.add(group);
  const fade={value:0},golden={value:0},seconds={value:0};
  const close=[],middle=[],casters=[];
  let randomState=260;
  const noise=()=>((randomState=Math.imul(randomState,1664525)+1013904223>>>0)/4294967296);
  function attach(mesh,lod,casts=false){
   group.add(mesh);
   if(lod==='close')close.push(mesh);
   if(lod==='middle')middle.push(mesh);
   if(casts)casters.push(mesh);
   return mesh
  }
  for(const b of kit.walls)barrier(...b);
  for(const p of kit.poles)post(...p);
  for(const pts of kit.pools){
   const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
   const minX=Math.min(...xs),minZ=Math.min(...zs),maxX=Math.max(...xs),maxZ=Math.max(...zs);
   index(buildGrid,{pts,minX,minZ,maxX,maxZ},minX,minZ,maxX,maxZ)
  }
  // Quantized metres, per-corner occlusion and a material palette per batch.
  // Expand quads into triangles once, keeping flat normals at the panel edges.
  const bytes=s=>new DataView(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
  function geometry([vs,fs,palette]){
   const v=bytes(vs),f=bytes(fs);
   let size=0;
   for(let i=0;i<f.byteLength;){
    const quad=f.getUint8(i)>127;
    i+=quad?9:7;size+=quad?18:9
   }
   const positions=new Float32Array(size),colors=new Uint8Array(size);
   let i=0,n=0;
   function emit(j,c){
    const b=f.getUint16(i+j*2,true)*7,shade=v.getUint8(b+6)/255;
    positions[n]=242+v.getInt16(b,true)/512;
    positions[n+1]=v.getInt16(b+2,true)/512;
    positions[n+2]=-270+v.getInt16(b+4,true)/512;
    colors[n++]=(c>>16)*shade;colors[n++]=(c>>8&255)*shade;colors[n++]=(c&255)*shade
   }
   while(i<f.byteLength){
    const token=f.getUint8(i++),c=palette[token&127];
    emit(0,c);emit(1,c);emit(2,c);
    if(token>127){emit(0,c);emit(2,c);emit(3,c);i+=8}else i+=6
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(positions,3));
   g.setAttribute('color',new T.BufferAttribute(colors,3,true));
   g.computeVertexNormals();
   return g
  }
  // Share fog, street lights and shadows with the city. Reflection colour
  // depends on the viewing ray and solar cycle, with no second scene render.
  function surface(mat,code){
   mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{libNight:fade,libGold:golden,libTime:seconds});
    shader.vertexShader='varying vec3 sitePoint,siteNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n sitePoint=position;siteNormal=normal;');
    shader.fragmentShader=`
     varying vec3 sitePoint,siteNormal;
     uniform float libNight,libGold,libTime;
     float noise2d(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
     }
    `+shader.fragmentShader.replace('#include <tonemapping_fragment>',code+'\n#include <tonemapping_fragment>')
   };
   mat.customProgramCacheKey=()=>code;
   return mat
  }
  const clay={vertexColors:true,side:T.DoubleSide};
  const finishes={
   brick:surface(new T.MeshLambertMaterial(clay),`
    vec2 xy=vec2(abs(siteNormal.z)>.7?sitePoint.x:sitePoint.z,sitePoint.y);
    vec2 p=xy/vec2(.281,.091);
    // Stretcher bond at the lintels and vertical courses above the sill.
    if(sitePoint.y>6.49 && sitePoint.z>-279.24)p=xy/vec2(.104,.269);
    p.x+=mod(floor(p.y),2.)*.5;
    vec2 joint=abs(fract(p)-.5),fw=max(fwidth(p),vec2(.001));
    float gap=max(smoothstep(.458-fw.x*.5,.458+fw.x*.5,joint.x),smoothstep(.445-fw.y*.5,.445+fw.y*.5,joint.y));
    float detail=1.-smoothstep(.38,1.18,max(fw.x,fw.y));
    float tone=noise2d(floor(p));
    gl_FragColor.rgb*=1.+detail*(tone-.5)*.32+.07*(noise2d(floor(xy*1.41))-.5);
    gl_FragColor.rgb+=gap*detail*vec3(.148,.139,.122)*(1.-.7*libNight);
    gl_FragColor.rgb+=libNight*vec3(.078,.067,.056);
   `),
   wall:surface(new T.MeshLambertMaterial(clay),`
    vec2 p=vec2(abs(siteNormal.z)>.6?sitePoint.x:sitePoint.z,sitePoint.y)/vec2(1.24,.61);
    vec2 joints=abs(fract(p)-.5);
    gl_FragColor.rgb*=1.-.17*smoothstep(.484,.5,max(joints.x,joints.y));
    gl_FragColor.rgb*=.965+.07*noise2d(floor(p));
    gl_FragColor.rgb+=libNight*vec3(.09,.077,.052);
   `),
   metal:new T.MeshPhongMaterial({...clay,specular:0x404751,shininess:37}),
   detail:new T.MeshLambertMaterial(clay),
   room:surface(new T.MeshBasicMaterial(clay),`
    float overhead=clamp(-siteNormal.y,0.,1.);
    float pool=.67+.27*overhead+.32*libNight+.14*libGold;
    float lit=smoothstep(.1,.66,libGold+.85*libNight);
    float lamp=length(fract(sitePoint.xz/vec2(3.25,2.44))-.5);
    pool+=.21*(1.-smoothstep(.0,.66,lamp));
    gl_FragColor.rgb*=vec3(1.,.977,.9)*pool;
    gl_FragColor.rgb+=lit*vec3(.20,.154,.091)*(.57+.43*overhead);
   `),
   books:surface(new T.MeshBasicMaterial(clay),`
    vec2 p=floor(sitePoint.xy*vec2(13.,2.56));
    float hue=noise2d(p);
    gl_FragColor.rgb=mix(vec3(.17,.26,.32),hue<.6?vec3(.75,.46,.21):vec3(.53,.23,.16),fract(hue*3.1));
    gl_FragColor.rgb+=.15*step(.86,fract(sitePoint.y*2.56));
   `),
   light:new T.MeshBasicMaterial(clay),
   glass:surface(new T.MeshBasicMaterial({...clay,transparent:true,depthWrite:false,side:T.FrontSide}),`
    vec3 incident=normalize(sitePoint-cameraPosition),ray=reflect(incident,siteNormal);
    float edge=pow(1.-abs(dot(incident,siteNormal)),3.);
    float h=ray.y,u=ray.x+ray.z*.37;
    vec3 horizon=mix(vec3(.61,.77,.85),vec3(.91,.69,.53),libGold);
    vec3 sky=mix(horizon,vec3(.16,.35,.56),smoothstep(-.12,.45,h));
    float line=.026+.028*sin(24.*u)+.019*sin(53.*u)+.011*sin(122.*u)+.009*noise2d(floor(ray.xy*300.));
    float town=smoothstep(line-.013,line+.013,h);
    vec3 reflection=mix(vec3(.067,.124,.16)+.04*sin(25.*u),sky,town);
    float tall=smoothstep(4.,5.,sitePoint.y);
    reflection+=.09*libGold*vec3(1.,.79,.51)*tall;
    reflection*=1.-libNight*.8;
    float lobby=1.-smoothstep(3.8,4.55,sitePoint.y);
    float a=.59+.24*edge-.37*libNight-.20*lobby-.23*libGold;
    gl_FragColor=vec4(reflection*gl_FragColor.rgb+.033,max(.16,a));
   `),
   water:surface(new T.MeshBasicMaterial(clay),`
    vec2 p=sitePoint.xz;
    vec2 waves=vec2(sin(p.x*13.4+libTime*2.5+p.y*6.7)+sin(p.y*5.21+libTime),
                    sin(p.y*26.+sin(p.x*8.)+libTime*2.9)+sin(p.x*4.+p.y*9.-libTime*2.3));
    vec3 eye=normalize(sitePoint-cameraPosition);
    vec3 ray=reflect(eye,normalize(vec3(waves.x*.021,1.,waves.y*.033)));
    vec3 hit=sitePoint+ray*((-274.-p.y)/min(-.032,ray.z));
    float tower=step(245.9,hit.x)*step(hit.x,256.8);
    float facade=step(hit.y,12.3+8.*tower)*step(209.,hit.x)*step(hit.x,275.)*step(ray.z,0.);
    vec3 sky=mix(vec3(.52,.75,.86),vec3(.8,.59,.47),libGold)*(1.-libNight*.88);
    float window=step(.24,fract(hit.x*.68))*step(.21,fract(hit.y*.202));
    vec3 color=mix(sky,vec3(.23,.27,.31)+window*(.18+libNight*.53)*vec3(1.,.72,.44)*tower,facade);
    float d=min(length(p-vec2(224.26,-253.35)),min(length(p-vec2(245.18,-253.28)),length(p-vec2(256.79,-252.53))));
    float rings=sin(d*24.-libTime*5.)*exp(-d*.6);
    gl_FragColor.rgb=mix(vec3(.042,.236,.298),color,.29+.43*pow(1.-abs(eye.y),3.))+.083*rings+.021*waves.y;
    gl_FragColor.rgb+=vec3(.55,.85,.91)*(1.-smoothstep(1.,1.8,d))*(.24+.37*noise2d(floor(p*24.))+.55*libNight);
   `)
  };
  for(const [key,block] of Object.entries(kit.meshes)){
   const mesh=new T.Mesh(geometry(block),finishes[key]);
   mesh.name='Library / '+key;
   mesh.receiveShadow=true;
   attach(mesh,key==='detail'||key==='books'?'close':key==='light'?'middle':'far',
     key==='metal'||key==='brick'||key==='wall')
  }


  // One pavement atlas covering the path network. Paint under the benches,
  // canopy and trees so contact shading survives the phone shadow setting.
  const lawn=document.createElement('canvas');
  lawn.width=1024;lawn.height=512;
  const ctx=lawn.getContext('2d');
  ctx.scale(1024/80,512/45);ctx.translate(-202,280);
  ctx.fillStyle='#758349';ctx.fillRect(202,-280,80,45);
  for(let i=0;i<2000;i++){
   ctx.fillStyle=noise()<.5?'#383e1e0f':'#a5b06316';
   ctx.beginPath();ctx.ellipse(202+noise()*80,-280+noise()*45,.3+noise()*2,.6+noise()*.9,0,0,TAU);ctx.fill()
  }
  const paths=[];
  const path=(width,start,...curves)=>paths.push({width,start,curves});
  function trace({width,start,curves},outline){
   ctx.beginPath();ctx.moveTo(...start);
   for(const p of curves)if(p.length===6)ctx.bezierCurveTo(...p);else ctx.lineTo(...p);
   ctx.lineJoin=ctx.lineCap='round';
   ctx.lineWidth=width+(outline?.26:0);
   ctx.strokeStyle=outline?'#8a836d':'#d3c6b0';ctx.stroke()
  }
  path(4.7,[202,-237.15],[282,-237.15]);
  path(6,[208,-277.27],[274.62,-277.27]);
  path(6.45,[243,-277],[246.5,-271,253,-272,257,-273]);
  path(3.28,[239.65,-237],[242,-241,238,-247,237.02,-254],[235.1,-265,248.9,-265.7,249.3,-272.4]);
  path(2.83,[213,-236],[212.4,-245,202,-248,207,-258],[208.1,-263,216.8,-266,215,-276.11]);
  path(2.8,[205.76,-253],[216.52,-253.87]);
  path(3.04,[275.6,-237],[272,-242,269,-245,271.1,-252],[276,-267,264,-262.7,263,-276.4]);
  path(2.44,[270.4,-249],[270.45,-258.18]);
  for(const poly of kit.pools)path(4.67,...poly,poly[0]);
  path(2.57,[228.29,-275.06],[224,-268.8,215.9,-266.8,221.83,-261.25]);
  path(2.5,[269.09,-257.39],[262.89,-262.43,259.78,-264.5,253.58,-261.43]);
  path(2.4,[217.11,-248.06],[222,-243,225,-243,228,-246]);
  path(2.3,[250.6,-245.23],[255,-243.04,258,-242,261,-245.77]);
  path(2.1,[223.04,-246.3],[229.11,-244,231.88,-244.45,233.19,-246.44]);
  for(const outline of [true,false])for(const segment of paths)trace(segment,outline);
  function shade(x,z,r,amount=.5){
   const g=ctx.createRadialGradient(x,z,0,x,z,r);
   g.addColorStop(0,'rgba(23,17,12,'+amount+')');g.addColorStop(1,'rgba(27,28,21,0)');
   ctx.fillStyle=g;ctx.fillRect(x-r,z-r,r*2,r*2)
  }
  for(const [x,z,r] of kit.poles)shade(x,z,.8+r*2.6,.56);
  for(const [x,z,w] of kit.walls)shade(x,z,w*.85,.42);
  shade(250,-275,8,.59);
  for(const poly of kit.pools){
   ctx.beginPath();
   for(const [x,z] of poly)ctx.lineTo(x,z);
   ctx.closePath();
   for(let i=1;i<7;i++){
    ctx.strokeStyle='#40291814';ctx.lineWidth=.4+i*.23;ctx.stroke()
   }
  }
  // The east return faces the open parking lot. Reserve a local seed for
  // additional shade trees without rerolling downtown traffic or buildings.
  const previousSeed=seed;
  for(const [x,z,h] of [[278.98,-270.51,7.87],[279.1,-285.14,9.2],[278.41,-297.18,8.3],[205.31,-291.2,7.34],[204.86,-279.29,8.23]]){
   if(!blocked(x,z)&&nearest(x,z).dist>7){
    tree(x,z,h);
    treeSpots.at(-1).nearRadius=22
   }
  }
  seed=previousSeed;
  const plantings=[[211.1,-268.3,4.8],[224.4,-271,4.6],[233.6,-266,4.4],[264.4,-265.62,4.55],
   [215.22,-243.42,2.5],[246.13,-242.25,2.85],[268.3,-242.29,2.7],
   [230.46,-241.82,2.67],[233.35,-241.7,2.4],[213,-245.98,1.9],[246.53,-243,2.66],
   [261.18,-265.74,2.53],[251.71,-266.42,1.88],[254,-266.57,1.94],[255.88,-266.6,1.85],
   [258.48,-267.38,2.56],[242.51,-267.76,1.92],[226.27,-266.91,2.66],[271,-253.3,2],[208,-254.7,2.42]];
  for(const [x,z,w] of plantings){
   shade(x,z,w*.82,.66);
   for(let j=0;j<w*2.8;j++){
    const a=noise()*TAU,r=w*(.29+.22*noise()),size=.43+.32*noise();
    bush(x+cos(a)*r,.22,z+sin(a)*r*.69,size,.25+noise()*.29,size,
         [0x516034,0x505c3b,0x676f3d,0x475635,0x857139][j%5],a)
   }
  }
  // Fine stems and seed heads in small clumps, batched with the grasses.
  const tufts=[],tints=[];
  for(const [x,z,w] of plantings)for(let j=0;j<7;j++){
   const a=j*2.4,cx=x+cos(a)*w*.56,cz=z+sin(a)*w*.44;
   shade(cx,cz,.62,.48);
   for(let k=0;k<14;k++){
    const t=noise()*TAU,r=noise()*.31;
    const u=cx+cos(t)*r,v=cz+sin(t)*r,h=.26+noise()*.59;
    const c=new T.Color([0x9b9f50,0x8c853a,0xb9a25c,0x86984f,0xb5ae62][k%5]);
    tufts.push(cx-.036,.105,cz,cx+.036,.105,cz+.035,u,h,v);
    for(const l of [.35,.47,1.37])tints.push(c.r*l,c.g*l,c.b*l)
   }
  }
  const grass=new T.BufferGeometry();
  grass.setAttribute('position',new T.Float32BufferAttribute(tufts,3));
  grass.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  grass.computeVertexNormals();
  attach(new T.Mesh(grass,finishes.detail),'close').receiveShadow=true;
  const pix=ctx.getImageData(0,0,1024,512),data=pix.data;
  for(let i=0;i<data.length;i+=4){
   const grain=(noise()+noise()-1)*(data[i+1]>data[i]?55:17);
   for(let j=0;j<3;j++)data[i+j]+=grain
  }
  ctx.putImageData(pix,0,0);
  const groundMap=new T.CanvasTexture(lawn);
  groundMap.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
  const parkMat=surface(new T.MeshLambertMaterial({map:groundMap}),`
   vec2 p=sitePoint.xz;
   float grit=(noise2d(floor(p*87.))-.5)*.083+(noise2d(floor(p*24.))-.5)*.043;
   gl_FragColor.rgb+=grit*(1.-.75*libNight)*(1.-smoothstep(6.,36.,distance(cameraPosition,sitePoint)));
   if(diffuseColor.r>diffuseColor.g){
    vec2 joint=abs(fract(p/1.85)-.5);
    gl_FragColor.rgb*=1.-.18*smoothstep(.487,.5,max(joint.x,joint.y));
    gl_FragColor.rgb*=1.-.12*float(diffuseColor.r<.5);
   }
   gl_FragColor.rgb+=(.038+.014*sin(p.x*3.7+p.y*5.)+.011*cos(p.x*4.2-p.y*1.6))*diffuseColor.rgb;
   float gate=length((p-vec2(250.,-273.))*vec2(.47,1.));
   gl_FragColor.rgb+=libNight*vec3(.64,.39,.16)*exp(-gate*.24);
  `);
  const plaza=new T.PlaneGeometry(80,45);
  plaza.rotateX(-Math.PI/2);plaza.translate(242,.068,-257.5);
  attach(new T.Mesh(plaza,parkMat)).receiveShadow=true;
  // Directional, alpha-cut lettering. No photographic textures or font files.
  function letters(x,y,z,w,h,turn,draw,range='middle'){
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
   const c=canvas.getContext('2d');
   c.textAlign='center';c.textBaseline='middle';
   const label=(text,font,width,height,cy,colour)=>{
    c.save();c.font=font+' 124px Arial,sans-serif';c.fillStyle=colour;
    c.translate(512,cy);c.scale(width/Math.max(1,c.measureText(text).width),height/93);
    c.fillText(text,0,0);c.restore()
   };
   draw(c,label);
   const map=new T.CanvasTexture(canvas);map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   const plaque=attach(new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})),range);
   plaque.position.set(x,y,z);plaque.rotation.y=turn;
   plaque.renderOrder=3;
   return plaque
  }
  const blade=letters(273.25,9.27,-279.09,5.62,2.42,0,(c,label)=>{
   c.fillStyle='#373841';c.fillRect(0,0,1024,256);
   label('D O W N T O W N','500',938,78,65,'#f3f0df');
   label('L I B R A R Y','600',938,95,181,'#fffcec')
  },'far');
  blade.rotation.z=Math.PI/2;
  letters(244.06,1.99,-276.01,4.31,1.81,-.962,(c,label)=>{
   label('DOWNTOWN','700',940,92,68,'#2b2825');
   label('LIBRARY','700',938,105,186,'#24201d')
  });
  letters(253.16,2.09,-274.45,3.52,.85,.181,(c,label)=>{
   c.fillStyle='rgba(12,36,37,.82)';c.fillRect(0,0,1024,256);
   c.strokeStyle='#d4b990';c.lineWidth=4;c.strokeRect(10,10,1004,236);
   label('Hermetheus','600',797,139,85,'#fff6dd');
   label('C  O  F  F  E  E','600',516,55,209,'#fff6dd')
  },'close');
  letters(248.7,3.24,-273.56,2.13,.43,.181,(c,label)=>{
   label('2 6 0','600',449,180,128,'#fff9ee')
  },'close');
  // Wind-scattered ballistic sprays. One draw for all three, no physics
  // objects and no CPU particle allocations during a frame.
  const mist=new T.BufferGeometry(),starts=[],trails=[];
  // Narrow continuous cores under the moving droplets keep the fans visible
  // beyond the closest viewpoint, where individual points become subpixel.
  const arcs=[];
  for(const [x,z,height] of kit.jets)for(let n=0;n<13;n++){
   const a=n*TAU/13,h=height*(.8+.2*noise()),r=.89+.58*noise();
   for(let i=0;i<10;i++)for(const s of [i/10,(i+1)/10]){
    arcs.push(x+cos(a)*s*r,.53+4.*h*s*(1-s),z+sin(a)*s*r)
   }
  }
  const fan=new T.BufferGeometry();
  fan.setAttribute('position',new T.Float32BufferAttribute(arcs,3));
  attach(new T.LineSegments(fan,new T.LineBasicMaterial({color:0xd1e8f7,opacity:.47,transparent:true,depthWrite:false})),'close');
  for(const [x,z,height] of kit.jets)for(let j=0;j<560;j++){
   const a=j%13*TAU/13+noise()*.17,h=height*(.6+.47*noise());
   const r=.43+noise()*1.24;
   starts.push(x,.53,z);trails.push(cos(a)*r,sin(a)*r,h,noise())
  }
  mist.setAttribute('position',new T.Float32BufferAttribute(starts,3));
  mist.setAttribute('stream',new T.Float32BufferAttribute(trails,4));
  const pixels={value:1};
  const droplets=new T.ShaderMaterial({
   uniforms:{t:seconds,scale:pixels,light:fade},transparent:true,depthWrite:false,
   vertexShader:`
    attribute vec4 stream;
    uniform float t,scale;
    varying float alpha;
    void main(){
     float phase=fract(t*sqrt(1.22625/stream.z)+stream.w);
     vec3 p=position+vec3(stream.x*phase,4.*stream.z*phase*(1.-phase),stream.y*phase);
     vec4 view=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*view;
     gl_PointSize=clamp(scale*(.048+.060*phase)/max(.1,-view.z),1.,7.);
     alpha=(1.-phase*.61)*.63;
    }`,
   fragmentShader:`
    varying float alpha;
    uniform float light;
    void main(){
     gl_FragColor=vec4(vec3(.82,.94,1.)+.18*light,alpha*(1.-smoothstep(.14,.51,length(gl_PointCoord-.5))));
    }`
  });
  const spray=attach(new T.Points(mist,droplets),'close');spray.name='Santa Fe / fountain spray';
  const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=64;
  const haloCtx=haloCanvas.getContext('2d'),haloGrad=haloCtx.createRadialGradient(32,32,0,32,32,32);
  for(const [stop,alpha] of [[0,1],[.12,.48],[.35,.16],[1,0]])haloGrad.addColorStop(stop,'rgba(255,216,148,'+alpha+')');
  haloCtx.fillStyle=haloGrad;haloCtx.fillRect(0,0,64,64);
  const halos=new T.BufferGeometry();
  halos.setAttribute('position',new T.Float32BufferAttribute(kit.glows.flatMap(([x,y,z])=>[x,y,z]),3));
  const lampMaterial=new T.PointsMaterial({map:new T.CanvasTexture(haloCanvas),blending:T.AdditiveBlending,transparent:true,depthWrite:false,size:4.74});
  attach(new T.Points(halos,lampMaterial),'close');
  return function updateLibrary(camera,quality,time,night,gold){
   const distance=Math.hypot(camera.position.x-242,camera.position.z+266);
   group.visible=distance<(quality==='balanced'?331:530);
   if(!group.visible)return;
   const near=distance<(quality==='balanced'?83:123);
   for(const o of close)o.visible=near;
   for(const o of middle)o.visible=distance<179;
   for(const o of casters)o.castShadow=near;
   seconds.value=time;fade.value=night;golden.value=gold;
   lampMaterial.opacity=night*.84;finishes.light.color.setScalar(.94+night*.94);
   pixels.value=renderer.domElement?.height||720
  }
 })();
