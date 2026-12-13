 // Exterior model from courthouse_scene.py. Lighting shares the city clock,
 // with baked corner occlusion and single-pass reflections on the glazing.
 const courtBlock=(()=>{
  const kit=__COURTHOUSE__;
  const group=new T.Group();
  group.name='Johnson County Courthouse • Santa Fe';
  scene.add(group);
  const night={value:0},gold={value:0},time={value:0},rain={value:0};
  const nearby=[],shadows=[];
  function add(mesh,name,near=false,casts=false){
   mesh.name='Courthouse / '+name;
   group.add(mesh);
   if(near)nearby.push(mesh);
   if(casts)shadows.push(mesh);
   mesh.receiveShadow=true;
   return mesh
  }
  for(const b of kit.walls)barrier(...b);
  for(const p of kit.poles)post(...p);
  // The old footprint consumed two tree seeds during the building loop.
  // Give the new border beds their own sequence so other blocks stay fixed.
  let seedling=150;
  const random=()=>((seedling=Math.imul(seedling,1664525)+1013904223>>>0)/4294967296);
  function finish(mat,code){
   mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{courtNight:night,courtGold:gold,courtTime:time,courtRain:rain});
    shader.vertexShader='varying vec3 courtPos,courtNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n courtPos=position;courtNormal=normal;');
    shader.fragmentShader=`
     varying vec3 courtPos,courtNormal;
     uniform float courtNight,courtGold,courtTime,courtRain;
     float stoneHash(vec2 a){
      vec3 q=fract(a.xyx*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
     }
     float fleck(vec2 v){
      vec2 p=floor(v),f=fract(v);
      f=f*f*(3.-2.*f);
      return mix(mix(stoneHash(p),stoneHash(p+vec2(1,0)),f.x),
                 mix(stoneHash(p+vec2(0,1)),stoneHash(p+1.),f.x),f.y);
     }
    `+shader.fragmentShader.replace('#include <tonemapping_fragment>',code+'\n#include <tonemapping_fragment>')
   };
   mat.customProgramCacheKey=()=>code;
   return mat
  }
  const settings={side:T.DoubleSide,vertexColors:true};
  const lambert=()=>new T.MeshLambertMaterial(settings);
  const solid=()=>new T.MeshBasicMaterial(settings);
  // Metric courses wrap around the east arc. Long-varying colour and fine
  // grain are attenuated separately so the wall stays calm in motion.
  const limestone=(curved)=>finish(lambert(),`
   vec3 p=courtPos;
   vec2 uv=vec2(${curved?'193.4*asin(clamp((p.z+336.9)/193.4,-.99,.99))':'abs(courtNormal.z)>.7?p.x:p.z'},p.y);
   vec2 tile=uv/vec2(${curved?'1.085,2.32':'3.24,1.41'});
   tile.y+=floor(stoneHash(vec2(floor(tile.x),17.))*4.)*.25;
   vec2 f=fract(tile);
   float d=distance(cameraPosition,p);
   vec2 joint=min(f,1.-f);
   float edge=1.-smoothstep(.004,.013+.00015*d,min(joint.x,joint.y));
   float v=stoneHash(floor(tile));
   float line=fleck(vec2(uv.x*1.3,uv.y*9.1)+v*9.)-.5;
   float aggregate=stoneHash(floor(uv*68.))-.5;
   vec3 tint=vec3(1.,.989,.97)+vec3(.077,.094,.112)*(v-.5);
   float detail=1.-smoothstep(20.,100.,d);
   tint*=1.+line*.128+aggregate*.09*detail-edge*(.071+.14*detail);
   gl_FragColor.rgb*=tint;
   gl_FragColor.rgb+=diffuseColor.rgb*tint*(.055+.155*courtNight);
   gl_FragColor.rgb+=courtNight*vec3(.092,.064,.027)*exp(-abs(p.y-6.6)*.27);
   gl_FragColor.rgb*=1.-.125*courtRain;
  `);
  const materials={
   stone:limestone(true),pier:limestone(false),
   metal:new T.MeshPhongMaterial({...settings,shininess:33,specular:0x303332}),
   fin:finish(lambert(),`
    float facing=abs(dot(normalize(cameraPosition-courtPos),courtNormal));
    gl_FragColor.rgb+=vec3(.15,.223,.295)*(.24+.7*pow(1.-facing,3.))*(1.-courtNight*.7);
   `),
   detail:solid(),bench:lambert(),
   reveal:finish(solid(),`
    vec3 p=courtPos;
    float inset=.34-(length(p.xz-vec2(-114.6,-336.9))-193.4);
    float spill=.32+.64*smoothstep(-.2,1.,inset)+max(0.,courtNormal.y)*.14;
    float dusk=clamp(.92*courtNight+.23*courtGold,0.,1.);
    gl_FragColor.rgb*=mix(vec3(.57,.62,.68),vec3(1.26,.934,.6)*spill,dusk);
   `),
   recess:finish(solid(),`
    float randomRoom=stoneHash(floor(courtPos.zy*.21));
    gl_FragColor.rgb*=mix(vec3(.47,.56,.63),vec3(.97,.91,.79),clamp(courtNight+.38*courtGold,0.,1.));
    gl_FragColor.rgb*=.82+.145*randomRoom+.38*courtNight;
   `),
   room:finish(solid(),`
    float ceiling=max(0.,-courtNormal.y);
    float floorNo=floor((courtPos.y-1.62)/5.6);
    float bay=stoneHash(vec2(floor(courtPos.z*.127),floorNo));
    float low=1.-smoothstep(4.7,12.8,courtPos.y);
    float lux=.36+.19*ceiling+.18*bay+.088*low;
    float lightBand=smoothstep(.43,.94,fract((courtPos.y-1.62)/5.6));
    float lit=.076+.287*smoothstep(.18,.66,bay)+.22*lightBand;
    lux+=courtNight*(lit+.32*low+.113*ceiling)+.054*courtGold;
    gl_FragColor.rgb*=mix(vec3(.98,1.,1.04),vec3(1.,.938,.812),courtGold*.4+courtNight*.58)*lux;
   `),
   light:solid(),
   glass:finish(new T.MeshBasicMaterial({...settings,transparent:true,depthWrite:false,side:T.FrontSide}),`
    vec3 p=courtPos,eye=normalize(p-cameraPosition),r=reflect(eye,courtNormal);
    float angle=1.-abs(dot(eye,courtNormal));
    float azimuth=r.x+r.z*.68;
    float horizon=.035+.021*sin(21.*azimuth)+.014*sin(47.*azimuth)+.02*fleck(vec2(azimuth*98.,0.));
    vec3 low=mix(vec3(.54,.72,.83),vec3(.81,.55,.41),courtGold);
    vec3 sky=mix(low,vec3(.096,.244,.395),smoothstep(-.043,.58,r.y));
    float clouds=fleck(r.xz*7./(.3+abs(r.y))+r.y*3.);
    sky+=.184*smoothstep(.44,.74,clouds)*vec3(1.,.938,.87);
    vec3 reflected=mix(vec3(.058,.099,.113)*(.75+.37*clouds),sky,smoothstep(horizon-.007,horizon+.006,r.y));
    vec3 blueHour=mix(vec3(.461,.342,.339),vec3(.069,.162,.335),smoothstep(0.,.58,r.y));
    blueHour+=.132*smoothstep(.38,.69,clouds)*vec3(1.,.76,.68);
    reflected=mix(reflected,blueHour,smoothstep(.026,.18,r.y)*courtNight);
    reflected=mix(reflected,vec3(.073,.107,.193),smoothstep(.74,1.,courtNight)*.86);
    reflected=mix(reflected,vec3(.21,.32,.41),courtRain*.31);
    float tower=smoothstep(10.,16.,p.y);
    float opacity=.51+.25*tower+.23*pow(angle,3.)-.251*courtNight-.089*courtGold;
    reflected+=smoothstep(39.95,41.6,p.y)*vec3(.592,.401,.133)*courtNight;
    gl_FragColor=vec4(reflected*gl_FragColor.rgb+.025,clamp(opacity,.18,.93));
   `),
   paving:finish(lambert(),`
    vec2 q=courtPos.xz;
    float d=length(courtPos-cameraPosition);
    vec2 p=q/vec2(1.34,.67);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 seam=abs(fract(p)-.5);
    float joint=smoothstep(.481,.499,max(seam.x,seam.y));
    float grain=stoneHash(floor(q*80.))-.5;
    float variation=.95+.092*stoneHash(floor(p));
    float nearby=1.-smoothstep(11.,51.,d);
    gl_FragColor.rgb*=variation+nearby*(grain*.094-joint*.207);
    float under=exp(-abs(q.y+256.)*.24-abs(q.x-42.)*.092);
    gl_FragColor.rgb+=courtNight*vec3(.32,.23,.105)*under;
    gl_FragColor.rgb*=1.-courtRain*.2;
   `),
   water:finish(solid(),`
    vec3 p=courtPos;
    float ripple=sin(p.x*17.+p.z*9.+courtTime*1.57+sin(p.z*27.+courtTime))*.028;
    gl_FragColor.rgb=vec3(.14,.242,.32)*(.98-.54*courtNight)+ripple+.082*courtGold;
   `)
  };
  for(const [name,block] of Object.entries(kit.meshes)){
   const mesh=new T.Mesh(landmarkGeometry(block,43,-308,400),materials[name]);
   add(mesh,name,['detail','water','fin'].includes(name),['metal','stone','pier','bench'].includes(name))
  }
  // A dark inset, raised lettering and a fine rule match the monument's
  // hierarchy. The plate is an alpha cutout over the model, not a billboard.
  const plaque=document.createElement('canvas');
  plaque.width=1024;plaque.height=256;
  const c=plaque.getContext('2d');
  c.textAlign='center';c.textBaseline='middle';
  function type(text,x,y,w,h,colour,weight){
   c.save();c.font=weight+' 100px Arial,sans-serif';
   c.translate(x,y);c.scale(w/c.measureText(text).width,h/73);
   c.fillStyle=colour;c.fillText(text,0,0);c.restore()
  }
  type('J O H N S O N   C O U N T Y',514,40,552,29,'#ead7b8',500);
  type('COURTHOUSE',512,99,930,76,'#fff8e6',600);
  type('150  WEST  SANTA  FE  STREET',512,174,427,21,'#352f2b',600);
  const signTex=new T.CanvasTexture(plaque);
  signTex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const textMat=new T.MeshBasicMaterial({map:signTex,transparent:true,depthWrite:false});
  const plaqueMesh=add(new T.Mesh(new T.PlaneGeometry(8.24,2.06),textMat),'monument');
  plaqueMesh.position.set(26.85,1.97,-248.477);
  plaqueMesh.renderOrder=3;
  // Pole and mounting point come from the Blender file. The low-poly cloth
  // moves at its free edge only, without changing any physics objects.
  const cloth=document.createElement('canvas');cloth.width=512;cloth.height=256;
  const ctx=cloth.getContext('2d');
  for(let i=0;i<13;i++){
   ctx.fillStyle=i%2?'#f4f1de':'#aa2135';
   ctx.fillRect(0,i*256/13,512,256/13+1)
  }
  ctx.fillStyle='#172f5d';ctx.fillRect(0,0,204.8,256*7/13);
  ctx.fillStyle='#fff8e6';
  for(let y=0;y<9;y++)for(let x=y%2;x<11;x+=2){
   ctx.beginPath();
   for(let j=0;j<10;j++){
    const r=j%2?2.24:5.17,a=j*Math.PI/5;
    ctx.lineTo(17.07*(x+1)+Math.sin(a)*r,13.76*(y+1)-Math.cos(a)*r)
   }
   ctx.fill()
  }
  const fabric=new T.MeshLambertMaterial({map:new T.CanvasTexture(cloth),side:T.DoubleSide});
  fabric.onBeforeCompile=shader=>{
   shader.uniforms.courtTime=time;
   shader.vertexShader='uniform float courtTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float f=uv.x;
    transformed.z+=f*(.37*sin(f*9.-courtTime*2.1)+.113*sin(18.*f+uv.y*3.-courtTime*3.7));
    transformed.y+=f*(-.43+.164*sin(f*6.-courtTime*2.7));
   `)
  };
  const flag=add(new T.Mesh(new T.PlaneGeometry(4.67,2.45,16,6).translate(2.335,0,0),fabric),'flag');
  flag.position.set(kit.pole[0],19.29,kit.pole[1]);
  flag.rotation.y=.43;

  // Perennial borders planted inside the raised edging. Reuse the city's
  // foliage atlas and keep blade detail in a single close-range batch.
  const verts=[],rgb=[];
  for(const [x,z,w,d] of kit.beds){
   for(let j=0;j<w*d*.67;j++){
    const px=x+(random()-.5)*(w-.97),pz=z+(random()-.5)*(d-.92);
    const size=.31+.43*random();
    bush(px,.641,pz,size,.24+random()*.46,size,[0x667849,0x4a5e37,0x596137,0x7b7436][j%4],j*.87)
   }
   for(let j=0;j<w*d*1.02;j++){
    const px=x+(random()-.5)*(w-.68),pz=z+(random()-.5)*(d-.72);
    for(let k=0;k<8;k++){
     const dx=random()*.52-.26,dz=random()*.61-.305;
     verts.push(px-.058,.49,pz,px+.058,.49,pz+.08,px+dx,.83+random()*.65,pz+dz);
     rgb.push(.16,.2,.056,.31,.34,.063,.84,.67+random()*.22,.35)
    }
   }
  }
  const grass=new T.BufferGeometry();
  grass.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  grass.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  grass.computeVertexNormals();add(new T.Mesh(grass,lambert()),'seed heads',true);
  const bulb=document.createElement('canvas');bulb.width=bulb.height=64;
  const g=bulb.getContext('2d'),f=g.createRadialGradient(32,32,1,32,32,32);
  f.addColorStop(0,'rgba(255,236,197,.82)');f.addColorStop(.33,'rgba(255,219,158,.174)');f.addColorStop(1,'rgba(255,203,145,0)');
  g.fillStyle=f;g.fillRect(0,0,64,64);
  const fixture=new T.PointsMaterial({map:new T.CanvasTexture(bulb),size:3.42,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const fixtures=new T.BufferGeometry();
  fixtures.setAttribute('position',new T.Float32BufferAttribute(kit.lights.flat(),3));
  add(new T.Points(fixtures,fixture),'soffit lights',true);
  return {
   trees:kit.trees,
   grade(x,z){
    // Step tops match four 126 mm rises. The north edge meets the lobby.
    if(x<26.55||x>56.97||z> -248.885||z< -266.11)return 0;
    return Math.min(.504,.126*(1+Math.floor((-z-248.885)/.46)))
   },
   update(camera,quality,t,L,warm,wet){
    const distance=Math.hypot(camera.position.x-43,camera.position.z+308);
    group.visible=distance<(quality==='balanced'?367:575);
    if(!group.visible)return;
    const near=distance<(quality==='balanced'?119:164);
    for(const m of nearby)m.visible=near;
    for(const m of shadows)m.castShadow=distance<119;
    night.value=L;gold.value=warm;time.value=t;rain.value=wet;
    fixture.opacity=.08+.39*L;
    materials.light.color.setScalar(.58+.79*L+.215*warm);
    textMat.color.setScalar(.91+.17*L)
   }
  }
 })();
