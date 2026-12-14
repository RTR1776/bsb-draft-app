 // 119th Street • Oakview to Lennox. The store is a Blender model and
 // the neighboring buildings use measured outlines with custom shop fronts.
 const ridgeBlock=(()=>{
  const R=data.north.market,kit=__HYVEE_KIT__;
  const root=new T.Group();root.name='Ridgeview • Hy-Vee';scene.add(root);
  const night={value:0},rain={value:0},sunset={value:0};
  let seed=11918101;
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const pick=a=>a[Math.floor(random()*a.length)];
  function finish(mat,code){
   mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{shift:night,damp:rain,dusk:sunset});
    s.vertexShader='varying vec3 vSite,vFace;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n vSite=position;vFace=normal;');
    s.fragmentShader=`
     varying vec3 vSite,vFace;
     uniform float shift,damp,dusk;
     float mark(vec2 p){
      vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);
      return fract((h.x+h.y)*h.z);
     }
    `+s.fragmentShader.replace('#include <tonemapping_fragment>',code+'\n#include <tonemapping_fragment>')
   };
   mat.customProgramCacheKey=()=>code;return mat
  }
  const vertex={side:T.DoubleSide,vertexColors:true};
  const basic=()=>new T.MeshBasicMaterial(vertex);
  const matte=()=>new T.MeshLambertMaterial(vertex);
  const brick=finish(matte(),`
   vec2 uv=vec2(abs(vFace.x)>.75?vSite.z:vSite.x,vSite.y);
   vec2 course=uv/vec2(.356,.113);
   course.x+=.5*mod(floor(course.y),2.);
   float nearMask=1.-smoothstep(18.,52.,distance(vSite,cameraPosition));
   float mortar=smoothstep(.435,.5,max(abs(fract(course.x)-.5),abs(fract(course.y)-.5)));
   gl_FragColor.rgb*=1.+nearMask*(.124*(mark(floor(course))-.5)+.132*(mark(floor(uv*87.))-.5));
   gl_FragColor.rgb+=nearMask*mortar*vec3(.084,.091,.08);
   gl_FragColor.rgb+=diffuseColor.rgb*shift*.17;
   vec2 p=vSite.xy-vec2(2194.5,3.39);
   float aisle=1.-smoothstep(.48,1.74,abs(vSite.z+3322.74));
   float cone=max(0.,1.-abs(abs(p.x)-3.85)/(.154+.413*max(0.,-p.y)));
   gl_FragColor.rgb+=vec3(.72,.6,.44)*shift*aisle*cone*exp(-abs(p.y)*.64)*step(p.y,0.);

   gl_FragColor.rgb*=1.-.12*damp;
  `);
  const stucco=finish(matte(),`
   float nearMask=1.-smoothstep(17.,89.,distance(vSite,cameraPosition));
   vec2 uv=vec2(vSite.x-vSite.z*.038,vSite.y);
   gl_FragColor.rgb*=1.+nearMask*.106*(mark(floor(uv*53.))-.5);
   gl_FragColor.rgb+=diffuseColor.rgb*vec3(.167,.147,.128)*shift;
   float h=distance((vSite-vec3(2194.5,9.23,-3322.64))*vec3(.17,.65,1.3),vec3(0.));
   gl_FragColor.rgb+=vec3(.217,.008,.008)*shift*max(0.,1.-h*.45);
  `);
  const skyGlass=`
    vec3 dir=normalize(vSite-cameraPosition);
    vec3 reflected=reflect(dir,vFace);
    float grazing=1.-abs(dot(dir,vFace));
    float a=reflected.x+.53*reflected.z;
    float horizon=.054+.021*sin(a*26.)+.019*sin(a*61.)+.018*mark(vec2(floor(a*92.),1.));
    vec3 sky=mix(vec3(.54,.68,.77),vec3(.95,.553,.303),dusk);
    sky=mix(sky,vec3(.115,.245,.413),smoothstep(.035,.73,reflected.y));
    sky=mix(sky,vec3(.164,.223,.351),shift*.72);
    vec3 reflection=mix(vec3(.083,.127,.141),sky,smoothstep(horizon-.008,horizon+.007,reflected.y));
  `;
  const glass=finish(new T.MeshBasicMaterial({...vertex,transparent:true,depthWrite:false,side:T.FrontSide}),skyGlass+`
    gl_FragColor=vec4(reflection*diffuseColor.rgb,clamp(.459+.352*pow(grazing,2.)-.24*shift,.18,.81));
  `);
  const display=finish(basic(),skyGlass+`
    float u=abs(vFace.x)>.72?vSite.z:vSite.x;
    float room=mark(floor(vec2(u*.18,vSite.y*.307)));
    float open=smoothstep(.27,.57,room);
    float interior=.31+.45*open;
    float bar=1.-smoothstep(.026,.06,abs(fract(vSite.y*.315-u*.003)-.78));
    float interiorLight=bar*step(.28,room);
    vec3 glow=mix(vec3(.087,.134,.153),vec3(.99,.769,.477),shift*interior);
    gl_FragColor.rgb=mix(reflection,glow,.33+.289*shift)+vec3(.46,.367,.181)*interiorLight*(.32+shift);
  `);
  const room=finish(basic(),`
    gl_FragColor.rgb*=mix(vec3(.68,.71,.73),vec3(1.24,1.13,1.02),shift);
   float grain=mark(floor(vSite.xy*vec2(9.,2.4)));
   float seam=smoothstep(.8,.99,fract(vSite.x*9.));
   gl_FragColor.rgb*=1.+.23*(grain-.5)-.27*seam;
  `);
  const lamp=finish(basic(),'gl_FragColor.rgb*=.75+.685*shift;');
  const materials={metal:new T.MeshPhongMaterial({...vertex,shininess:29,specular:0x373838}),
    glass,wall:stucco,brick,room,light:lamp,stock:room,paving:matte()};
  for(const [key,b] of Object.entries(kit.meshes)){
   const o=new T.Mesh(landmarkGeometry(b,2195,-3290,460),materials[key]);
   o.name='Hy-Vee / '+key;o.receiveShadow=true;
   o.castShadow=['wall','metal','brick'].includes(key);root.add(o)
  }
  for(const p of kit.poles)post(...p);
  for(const b of kit.walls)barrier(...b);

  // A single page of in-world lettering covers shop walls, pylon inserts
  // and road blades. Allocate a double-width cell to the main marquee.
  function lettering(){
  const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2048;
  const ctx=atlas.getContext('2d'),letters=new T.CanvasTexture(atlas);
  letters.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const ink=finish(new T.MeshBasicMaterial({map:letters,side:T.DoubleSide,alphaTest:.32}),
    'gl_FragColor.rgb*=.867+.42*shift;');
  const entries=new Map();
  let cell=0;
  function label(txt,x,y,z,w,h,angle,col,background=null){
   const hero=txt==='Hy-Vee'&&w>10;
   const key=[txt,col,background,hero].join('|');
   if(!entries.has(key)){
    if(hero&&cell%4===3)cell++;
    const row=cell>>2,column=cell%4;
    cell+=hero?2:1;
    if(cell>92)throw Error('119th Street sign atlas overflow');
    const a=column*512+3,b=row*89+3,W=(hero?1024:512)-6,D=83;
    const css=c=>'#'+c.toString(16).padStart(6,'0');
    ctx.save();ctx.beginPath();ctx.rect(a,b,W,D);ctx.clip();
    if(background!==null){ctx.fillStyle=css(background);ctx.fillRect(a,b,W,D)}
    ctx.fillStyle=css(col);
    const heavy=/AUSTIN|BUDDY|RAVENS|Hy-Vee|CVS|DUNKIN|SONIC|FAST|QT/.test(txt);
    ctx.font=/FOXFIELD|AUSTIN/.test(txt)?'bold 80px Georgia,serif':(heavy?'900 ':'bold ')+'80px "DejaVu Sans",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const f=ctx.measureText(txt),asc=f.actualBoundingBoxAscent||59,des=f.actualBoundingBoxDescent||1;
    ctx.translate(a+W/2,b+D/2);
    ctx.scale(W*(background===null?.938:.88)/f.width,D*(background===null?.835:.636)/(asc+des));
    if(heavy){ctx.strokeStyle=css(col);ctx.lineWidth=hero?3.35:1.37;ctx.lineJoin='round';ctx.strokeText(txt,0,(asc-des)/2)}
    ctx.fillText(txt,0,(asc-des)/2);
    ctx.restore();
    entries.set(key,[a/2048,1-(b+D)/2048,(a+W)/2048,1-b/2048])
   }
   const [L,B,U,V]=entries.get(key);
   const X=Math.cos(angle)*w/2,Z=-Math.sin(angle)*w/2;
   quad(ink,[x-X,y-h/2,z-Z],[x+X,y-h/2,z+Z],[x+X,y+h/2,z+Z],[x-X,y+h/2,z-Z],0xffffff,[L,B,U,B,U,V,L,V])
  }
  return label
  }
  const label=lettering();
  for(const [txt,x,y,z,w,h,c] of kit.signs)label(txt,x,y,z,w,h,Math.PI+.011,c);
  const blue=0x233541,porcelain=0xf5f1db,charcoal=0x35393b,putty=0xc7b8a3,metal=0x596367,
   crimson=0xd71a2e,marigold=0xffc72c;
  // Preserve the irregular courtyard and loading-bay outlines. Horizontal
  // spandrels and recessed pane groups are scaled to each edge.
  const mapped=Object.fromEntries(R.buildings.map(b=>[b.osm,b]));
  function shell(b,col,mat){
   const p=b.points,h=b.height;
   const roof=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]);
   for(const f of roof)tri(solid,...f.map(i=>[p[i][0],h,p[i][1]]),0x737779);
   const bounds=p.reduce(([x,m,z,n],[a,c])=>[Math.min(x,a),Math.max(m,a),Math.min(z,c),Math.max(c,n)],[Infinity,-Infinity,Infinity,-Infinity]);
   const [x,m,z,n]=bounds;
   const dwelling=b.role==='housing',campus=b.role==='campus';
   const floors=Math.max(1,Math.round(h/(dwelling?3.31:3.88)));
   const ccw=p.reduce((s,[u,v],i)=>s+u*p[(i+1)%p.length][1]-v*p[(i+1)%p.length][0],0)>0;
   for(let j=0;j<p.length;j++){
    const a=p[j],f=p[(j+1)%p.length],dx=f[0]-a[0],dz=f[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.015)continue;
    const edge=(t,y,o)=>[a[0]+dx*t+(ccw?dz:-dz)*o/length,y,a[1]+dz*t+(ccw?-dx:dx)*o/length];
    const band=(lo,hi,off,c,material=solid,l=0,r=1)=>quad(material,edge(l,lo,off),edge(r,lo,off),edge(r,hi,off),edge(l,hi,off),c);
    band(.004,h,0,col,mat);
    band(h-.32,h+.012,.044,0x4e5152);
    if(!dwelling&&!campus)continue;
    if(length<2.68)continue;
    const bays=Math.max(1,Math.round(length/(dwelling?4.43:3.08)));
    for(let k=0;k<floors;k++){
     const y=k*h/floors+.822;
     if(k)band(y-.866,y-.672,.068,campus?0xc1b3a2:0xf1e4c7);
     for(let i=0;i<bays;i++){
      const l=(i+(campus?.043:.253))/bays,r=(i+(campus?.957:.747))/bays;
      band(y,y+(campus?2.1:1.62),.086,blue,display,l,r);
      band(y-.092,y+.023,.127,porcelain,solid,l,r)
     }
    }
   }
   return [(x+m)/2,(z+n)/2,m-x,n-z]
  }
  for(const b of R.buildings)if(b.role!=='shop'){
   const campus=b.role==='campus';
   shell(b,campus?0xb89078:pick([0xd0bea2,0x99816d,0xc3ad8a,0xb4795d]),campus?brick:stucco)
  }

  // storefront text, roof colour, sign ink, finish, height and facing.
  const storefronts=[
    [242669317,'MILLCREEK CENTER',0x35505a,porcelain,0x9e7258,6.5],
    [242669314,'SONIC',0x176b9a,marigold,0xb34e3b,5.4],
    [242669308,'CVS pharmacy',0xf3eee1,0xe61b32,0xae674a,8.3],
    [502799410,'UMB',0xbb202f,porcelain,0xa66955,6.3],
    [480322502,'bp',0x067a50,porcelain,0xc3b690,5.4],
    [480322503,'CoreFirst',0x33455b,porcelain,0x9f725b,7.3],
    [1008406811,'Olathe Health',blue,porcelain,0x8c604a,7.2],
    [1008406810,'Ridgeview Eye Care',blue,porcelain,0x99705b,6.8],
    [1008406809,'ASIAN PEARL',charcoal,marigold,0xac8766,7.3],
    [1008406808,'Ridgeview Dentistry',charcoal,porcelain,0x95684a,6.9],
    [1008406807,'Allstate',0x174971,porcelain,0xa17954,6.9],
    [1008406806,'',charcoal,porcelain,0xaa7957,6.9],
    [1008406805,'GLACE NAILS',charcoal,porcelain,0xaf8867,6.9],
    [1008406804,'Great Clips',0x263332,porcelain,0x825944,7.41],
    [230917084,"Arby’s",crimson,porcelain,0xb29472,6.67],
    [230917093,'CHIPOTLE',0x51251e,porcelain,0x84543d,6.6],
    [1008278144,'DQ',0xce2330,porcelain,0xbba28d,6.8],
    [230917108,'Bank of Labor',0x274762,porcelain,0xa26f57,6.5],
    [480322499,'DUNKIN’',0xff6717,porcelain,0x9f6148,6.4],
    [480322500,'McDonald’s',0x38322d,porcelain,0x937358,6.6],
    [480322501,'FAST & FRESH',0x333538,porcelain,0xb77353,5.7],
    [237818337,'QuikTrip',0xaf1523,porcelain,0x9e6254,6.1],
    [230917109,'',0x614334,porcelain,0xb89870,5.42]
  ];

  for(const [id,title,trim,inkColor,base,h] of storefronts){
   const b=mapped[id];b.height=h;
   const [x,z,w,d]=shell(b,base,brick),south=z< -3475,a=south?0:Math.PI;
   const dir=south?1:-1,F=z+dir*d*.5;
   const block=(u,y,v,W,H,D,c,m=solid)=>box(x+dir*u,y,F+dir*v,W,H,D,c,0,m);
   const signWidth=Math.min(w*.89,title.length*.97+1.54);
   const over=Math.min(w*.8,Math.max(w*.5,signWidth+1));
   const shopRow=id>=1008406804&&id<=1008406811;
   const band=shopRow?5.06:h-1.72;
   // Retail portals are built out from the footprint, with narrow piers
   // dividing the transom, display windows and paired entrance doors.
   block(0,band,-.11,w,.99,1.17,trim);
   block(0,h-.24,-.12,w+.13,.37,1.19,0xc6b69b);
   block(0,band+.59,.14,over,.166,1.18,putty);
   block(0,band-.72,.42,w*.94,.17,1.65,trim);
   block(0,band-.834,.95,w*.89,.055,.32,0xffe8bc,districtLight);
   if(title)label(title,x,band,F+dir*.547,signWidth,Math.min(.96,w*.166),a,inkColor);
   const count=Math.max(3,Math.round(w/2.37)),width=(w-.65)/count;
   for(let i=0;i<count;i++){
    const u=-w/2+.325+width*(i+.5),door=i===Math.floor(count/2);
    const low=door?.11:.58,high=Math.min(3.88,band-.89);
    const panel=(l,r,y,t,depth,material,color)=>quad(material,
     [x+dir*l,y,F+dir*depth],[x+dir*r,y,F+dir*depth],
     [x+dir*r,t,F+dir*depth],[x+dir*l,t,F+dir*depth],color);
    panel(u-width/2,u+width/2,low,high,.084,solid,blue);
    panel(u-width/2+.069,u+width/2-.069,low+.102,high-.082,.1,display,0xa8c2c6);
    if(door){
     block(u,1.54,.14,.075,2.88,.076,blue);
     block(u,1.18,.22,width,.069,.085,metal)
    }else if(i%3===0)block(u-width*.5,high*.51,.228,.292,high,.53,putty)
   }
   if(!shopRow){
    block(0,h+.54,-d*.5,Math.min(4,w*.6),1.04,2.6,0x858684);
    block(0,h+1.071,-d*.5,Math.min(4.13,w*.63),.064,2.73,0xbdbbb3);
    for(const side of [-1,1]){
     block(side*(w/2-.22),h/2,.12,.58,h,.98,base);
     block(side*(w/2-.22),h,.12,.72,.3,1.13,putty)
    }
   }
   // A side fascia reads from the driver's seat on the eastbound leg.
   if(title&&!shopRow&&d>=12){
    box(x-w/2-.052,band,z,.4,1.27,d*.84,trim);
    label(title,x-w/2-.32,band,z,Math.min(d*.8,signWidth),1.02,-Math.PI/2,inkColor)
   }
   barrier(x,F,w,.62);

  }

  function stripe(x,z,w,d,y,col,mat=solid){
   quad(mat,[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col,
    [0,0,w/7,0,w/7,d/7,0,d/7])
  }
  const asphalt=0x505157;
  // Large lots share the game's rain-aware pavement. Keep a height gap
  // between paved aprons, aisle markings and the live road surface.
  for(const [x,z,w,d] of [
   [1508,-3637,138,207],[1666,-3604,170,178],[1857,-3648,211,227],
   [1574,-3408,122,62],[1854,-3398,234,99],[1825,-3336,72,57],
   [2059,-3571,65,119],[2143,-3533,107,73],[2224,-3532,49,72],
   [2345,-3531,157,69],[2502,-3537,100,62],[2059,-3322,76,62],
   [2138,-3390,216,109],[2181,-3344,161,29],[2331,-3419,175,64],
   [2116,-3298,66,64],[2276,-3308,53,105],[2134,-3427,173,37],
   [2267,-3380,49,39],[2303,-3380,51,31],[2373,-3382,80,22]
  ])stripe(x,z,w,d,.009,asphalt,pavement);
  for(const [x,z,w,d] of [[2144,-3506,106,3],[2262,-3416,18,2],[1933,-3391,47,3],
        [2329,-3416,31,3],[2226,-3517,20,3],[2143,-3324,12,5],[2226,-3323,37,5]])
    stripe(x,z,w,d,.073,0xc0b8ac,sidewalk);

  function island(x,z,w,d,planted=true){
   box(x,.11,z,w,.18,d,0xb9b2a8);
   stripe(x,z,w-.22,d-.22,.21,0x696b40);
   barrier(x,z,w,d);
   if(planted){
    tree(x,z,5.1+random()*2.6);
    for(let j=0;j<6;j++){
     const u=random()-.5,v=random()-.5;
     bush(x+u*(w-.68),.53,z+v*(d-.68),.7+random()*.68,.46+random()*.41,.86,pick([0x4b622c,0x686239,0x6d8139]),j)
    }
   }
  }
  function lantern(x,z,h=8.6){
   const grey=0x495052;
   post(x,z,.129);
   instance(tube,x,.459,z,.48,.88,.48,0xb3aca2);
   instance(tube,x,h*.5,z,.174,h,.174,grey);
   box(x,h,z,2.1,.12,.15,grey);
   for(const v of [-1,1]){
    box(x+v*1.16,h,z,.86,.232,.48,grey);
    box(x+v*1.16,h-.138,z,.73,.043,.39,0xffecc7,0,districtLight)
   }
   lamps.push({x,z,h})
  }
  // Sloped edge traffic islands and marked pedestrian crossings.
  for(const x of [1439,1487,1537,1592,1649,1695,1754,1805,1852,1904,1954,2039,2085,2133,2180,2241,2283,2346,2403,2469,2526]){
   const mid=-3473-Math.max(0,x-2011)*.016;
   lantern(x,mid+15.29);
   if(x>1820)lantern(x+16,mid-15.6);
   if(Math.abs(x-2147)>28&&Math.abs(x-2216)>26&&x!==1439&&x!==2039){
    island(x,mid,Math.min(26,Math.abs(x-1996)),3.09,false);
    for(let k=-2;k<=2;k++)bush(x+k*4,.5,mid,3.6,.68,1.43,0x697038,x)
   }
  }
  for(const [x,z] of [[1426,-3473],[2004,-3473],[2439,-3477]]){
   stripe(x,z,x===2004?29:19,29,.078,asphalt,pavement);
   for(const side of [-1,1]){
    const X=x+side*18.7,Z=z+side*15.99;
    post(X,Z,.19);
    instance(tube,X,3.64,Z,.264,7.28,.264,metal);
    box(X,7.1,z+side*7.99,.16,.18,16.1,metal);
    for(const k of [4.5,8.25,11.7]){
     const u=z+side*k;
     box(X,6.29,u,.51,1.64,.57,0x252d2d);
     for(let j=0;j<3;j++)instance(tube,X-side*.27,6.83-.52*j,u,.31,.082,.31,
      j===2?0x25ec88:j===1?0x5d4724:0x6a2e26,0,0,Math.PI*.5,j===2?districtLight:solid)
    }
    const span=x===2004?14:9.2;
    box(X-side*span*.5,6.77,Z,span,.16,.16,metal);
    for(const u of [4,8]){
     box(X-side*u,5.95,Z,.57,1.64,.51,0x252d2d);
     instance(tube,X-side*u,6.48,Z-side*.28,.314,.079,.314,crimson,0,Math.PI*.5,0,districtLight)
    }
    const street=x<1500?'Sunset Dr':x>2200?'Lennox St':'Ridgeview Rd';
    box(X,6.38,z+side*14,.21,1.04,3.59,0x235847);
    label(street,X-side*.141,6.38,z+side*14,3.41,.76,-side*Math.PI/2,porcelain,0x176148);
    for(let j=-6;j<=6;j++){
     stripe(x+side*15,z+1.81*j,4.34,.69,.106,0xdad9ce);
     stripe(x+1.76*j,z+side*15.2,.72,3.59,.105,0xdad9ce)
    }
    stripe(x-side*20.9,z+side*8.2,.41,9.2,.101,porcelain)
   }
  }
  // Continuous pedestrian paths behind the grass verges. Open drive cuts
  // match the mapped service roads on both sides of the divided avenue.
  for(let x=1439;x<2540;x+=6){
   const m=-3473-Math.max(0,x-2011)*.016;
   for(const k of [-1,1]){
    const z=m+20.3*k;
    if(nearest(x,z).dist>6.1)stripe(x,z,6,2.03,.028,0xc2baaa,sidewalk)
   }
  }
  for(const [x,z] of [[1570,-3492],[1738,-3492],[1936,-3492],[1883,-3456],[2037,-3456],
   [2298,-3456],[2372,-3456],[2071,-3494],[2199,-3494],[2308,-3494],[2402,-3494],[2495,-3497]]){
   const south=z> -3473;
   const length=south?34:35;
   stripe(x,z+(south?1:-1)*length*.48,7.83,length,.049,asphalt,pavement)
  }
  for(const [x,z,t] of [[1481,-3501,'JOHNSON COUNTY'],[1759,-3501,'SUNSET CAMPUS'],[1698,-3432,'MILLCREEK WOODS']]){
   box(x,1.12,z,9.81,2.17,.86,0xa28370);
   box(x,2.24,z,10.02,.14,.99,putty);
   const q=z< -3473?1:-1;
   label(t,x,1.21,z+q*.446,8.5,1.04,q===1?0:Math.PI,porcelain,blue);
   barrier(x,z,9.8,.88)
  }
  // Approach pylons face oncoming traffic in both directions.
  function pylon(x,z,rows,h=7.9,w=4.4){
   const base=h-rows.reduce((s,r)=>s+r[2],0);
   box(x,base/2,z,.6,base,.74,charcoal);
   box(x,.37,z,.98,.71,1.23,putty);post(x,z,.53);
   let top=h;
   for(const [title,bg,height,fg=porcelain] of rows){
    top-=height;
    box(x,top+height/2,z,.42,height,w+.14,charcoal);
    for(const k of [-1,1])label(title,x+.233*k,top+height/2,z,w,height-.098,k*Math.PI/2,fg,bg)
   }
  }
  pylon(1896,-3446,[['CVS pharmacy',crimson,1.41],['SONIC',0x12597e,1.19,marigold]],7.1,4.78);
  pylon(2081,-3445,[['Hy-Vee',crimson,2.28],['PHARMACY',charcoal,.89],['FAST & FRESH',porcelain,1.04,crimson]],10.7,5.86);
  pylon(2164,-3497,[['RIDGEVIEW FALLS',0x323434,1.19],['Great Clips',0x19252b,1],['ASIAN PEARL',0x802822,1]],7.8,4.65);
  pylon(2288,-3447,[["DUNKIN’",0xff6c15,1.48]],6.9,3.54);
  pylon(2349,-3446,[['McDonald’s',crimson,1.21],['Drive Thru',charcoal,.81]],8.61,4.1);
  pylon(2414,-3442,[['Hy-Vee',crimson,1.83],['FAST & FRESH',charcoal,.96]],8.6,4.64);
  pylon(2461,-3501,[['QT',crimson,2.5]],9.8,2.64);
  // Twin arches on the drive-through tower, built as bent rails.
  for(const x of [2349,2330]){
   const z=x===2349?-3446:-3433;
   for(const k of [-1,1])for(let j=0;j<14;j++){
    const height=x===2349?8.5:6.47,r=x===2349?.79:.99;
    const arc=t=>[height+2.25*Math.sin(t*Math.PI),z+k*r+r*Math.cos(t*Math.PI)];
    const [y,a]=arc(j/14),[Y,b]=arc((j+1)/14);
    instance(cube,x,(y+Y)/2,(a+b)/2,.29,.29,Math.hypot(y-Y,a-b)+.09,marigold,0,-Math.atan2(Y-y,b-a),0,districtLight)
   }
  }
  function station(x,z,w,d,name,brand,n,rot=false){
   const canopy=(u,y,v,W,H,D,col,m=solid)=>box(x+(rot?v:u),y,z+(rot?u:v),rot?D:W,H,rot?W:D,col,0,m);
   canopy(0,5.02,0,w,.34,d,porcelain);
   canopy(0,5.61,0,w+.17,.89,d+.17,brand);
   canopy(0,6.13,0,w+.2,.166,d+.2,porcelain);
   for(const side of [-1,1]){
    if(!rot)label(name,x,5.58,z+side*(d/2+.112),9.7,.859,side<0?Math.PI:0,porcelain);
    label(name,x+side*((rot?d:w)/2+.129),5.6,z,7.7,.851,side*Math.PI/2,porcelain)
   }
   for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*(w-8)/(n-1);
    canopy(u,.131,0,1.38,.202,d-2.7,putty);
    canopy(u,2.49,0,.616,4.9,.69,porcelain);
    barrier(x+(rot?0:u),z+(rot?u:0),rot?d-2.7:1.38,rot?1.38:d-2.7);
    for(const s of [-1,1]){
     const v=s*(d*.28);
     canopy(u,1.22,v,.88,2.01,1.24,charcoal);
     canopy(u,.71,v,.914,1.06,1.27,brand);
     canopy(u,2.29,v,1.26,.26,1.82,brand);
     for(const k of [-1,1]){
      canopy(u+k*.454,1.712,v,.064,.464,.79,0xc3dbc8,districtLight);
      canopy(u+k*2.66,4.835,v,.719,.062,.452,0xffeac3,districtLight)
     }
    }
   }
  }
  station(2383,-3433.5,35.5,17.9,'FAST & FRESH',crimson,4);
  station(2493,-3522,39,18.4,'QuikTrip',0xaa1026,5);
  station(2038,-3309,30,8.9,'bp',0x198440,3,true);
  for(const x of [1852.9,1873.1]){
   box(x,3.21,-3418,6.25,.34,28,0xcac3ba);
   box(x,3.384,-3418,6.31,.25,28.11,crimson);
   box(x,3.545,-3418,6.35,.124,28.18,marigold);
   for(let j=0;j<7;j++){
    const z=-3430+4*j;
    box(x,1.61,z,.11,3.19,.125,metal);
    box(x,1.22,z,.176,1.08,.82,porcelain);
    post(x,z,.148)
   }
  }

  // Shared parked-car mesh. Bevel rings shape the bumper, bonnet and
  // passenger compartment. Dark vertex colours describe rubber and windows.
  function vehicle(long){
   const verts=[],col=[];
   function face(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const p of [a,b,c,a,c,d]){verts.push(...p);col.push(color.r,color.g,color.b)}
   }
   function ring(y,w,front,rear,b){
    return [[w-b,y,front],[w,y,front-b],[w,y,rear+b],[w-b,y,rear],[-w+b,y,rear],[-w,y,rear+b],[-w,y,front-b],[-w+b,y,front]]
   }
   const profile=[ring(.184,.842,2.13,-2.14,.18),ring(.44,.959,2.31,-2.28,.225),
    ring(.841,.946,2.22,-2.25,.246),ring(.986,.91,1.18,long?-2.13:-1.58,.17),
    ring(long?1.618:1.386,.769,.44,long?-1.84:-.9,.166),ring(long?1.695:1.472,.66,.36,long?-1.79:-.78,.155)];
   for(let j=1;j<profile.length;j++)for(let i=0;i<8;i++){
    const k=(i+1)%8,a=profile[j-1],b=profile[j];
    face(a[i],a[k],b[k],b[i],j===4?0x223443:j===1?0x424348:0xffffff)
   }

   const t=profile.at(-1);face(t[0],t[3],t[4],t[7],0xffffff);
   for(const k of [-1,1]){
    for(const end of [-1,1]){
     for(let j=0;j<10;j++){
      const p=(a,r)=>[k*.968,.391+r*Math.sin(a),1.434*end+r*Math.cos(a)];
      const a=j*TAU/10,b=a+TAU/10;
      face(p(a,.33),p(b,.33),p(b,.187),p(a,.187),0x151518);
      face(p(a,.188),p(b,.188),p(b,0),p(a,0),0x9c9fa3)
     }
     const z=end>0?2.292:-2.282;
     face([k*.32,.58,z],[k*.81,.58,z],[k*.81,.754,z],[k*.32,.754,z],end>0?0xf2ead5:0xf31523)
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g
  }
  const trafficPaint=new T.MeshPhongMaterial({...vertex,shininess:42,specular:0x3c3b37});
  trafficPaint.userData.tint=true;
  const silhouettes=[vehicle(false),vehicle(true)];
  const parked=[];
  function park(x,z,a=0){
   const w=1.93,d=4.61,across=Math.abs(Math.sin(a))>.7;
   const W=across?d:w,D=across?w:d;
   const q=nearest(x,z);
   if(q.dist<q.seg.w/2+Math.max(W,D)*.5+.32||blocked(x,z))return;
   if([x-W/2,x+W/2].some(u=>[z-D/2,z+D/2].some(v=>blocked(u,v))))return;
   if((Math.abs(x-2181)<2.8||Math.abs(x-2208)<2.8)&&z> -3365)return;
   if(parked.some(([u,v])=>Math.abs(x-u)<2.38&&Math.abs(z-v)<2.53))return;
   const tone=pick([0xebedf0,0xe1dcd1,0xb2ada8,0x596672,0x474a51,0x293541,0x9c2833,0x235876,0x64767a,0xabb4c3]);
   instance(pick(silhouettes),x,.012,z,1,1,1,tone,a+(random()-.5)*.069+(random()>.6?Math.PI:0),0,0,trafficPaint);
   barrier(x,z,W,D);stripe(x,z,W+.1,D+.03,.042,0x26282d);parked.push([x,z])
  }
  function row(x,z,n,odds=.4){
   for(let j=0;j<=n;j++){
    const u=x+2.91*j;
    stripe(u,z,.09,5.54,.047,0xd6ceac);
    if(j<n&&random()<odds)park(u+1.42,z)
   }
  }
  for(let j=0;j<5;j++){
   const x=2103.4+24.27*j;
   for(const z of [-3417.2,-3411.23,-3398.85,-3392.88,-3379.94,-3373.95,-3360.86,-3354.93])row(x,z,7,.47);
   island(x+22.11,-3376.8,2.74,10.68);
   lantern(x+22.1,-3380.56,10.9);
   island(x+22.12,-3415,2.67,9.87);
  }
  for(const [x,z,n] of [[1767,-3433,19],[1766,-3427,19],[1912,-3436,16],[1897,-3417,4],
   [2035,-3439,14],[2040,-3396,12],[2116,-3498,24],[2210,-3507,11],[2285,-3510,15],
   [2268,-3406,11],[2314,-3409,12],[2381,-3415,9],[1593,-3538,26],[1586,-3544,29],
   [1723,-3531,25],[1769,-3547,44],[1769,-3553,44],[1769,-3566,44],[1769,-3572,44]])row(x,z,n,.343);
  for(const z of [-3370,-3364,-3352,-3346,-3334,-3328,-3316,-3310])row(2264,z,12,.39);
  for(const [x,z] of [[2261,-3353],[2299,-3330],[2261,-3313],[2308,-3380]]){
   island(x,z,3.1,6.4);lantern(x,z-2.26)
  }
  // Low apartment wings and garden walls east of the side parking rows.
  for(const [x,z,w,d] of [[2343,-3331,45,18],[2376,-3278,19,48],[2335,-3259,41,17]]){
   const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*d/2]);
   shell({points,role:'housing',height:9.72},0xb79075,stucco);barrier(x,z,w,d)
  }
  for(const u of [2180.94,2207.86]){
   for(let j=0;j<7;j++)stripe(u,-3336.74+j*1.456,4.29,.569,.097,0xeae6ce);
   stripe(u,-3327.31,5.18,.7,.116,0xd99e44)
  }
  for(const [x,z,w,d] of [[1514,-3440,7,4],[1659,-3436,9,4],[1761,-3442,7,3],[1839,-3442,8,3],
    [1912,-3445,7,4],[1957,-3445,7,3],[2039,-3445,9,4],[2114,-3446,10,3],[2185,-3446,9,3],
    [2264,-3446,6,3],[2311,-3446,7,3],[2395,-3448,9,3],[2323,-3499,5,3],[2174,-3496,6,3],
    [2142,-3325,5,3],[2240,-3326,4,2.6],[2079,-3378,9,4],[2042,-3363,9,4]])island(x,z,w,d);
  // Ornamental trees, low shrubs and field grasses at the shopping strips.
  // Road distance is checked against every lane and the entrance drive.
  for(let i=0;i<92;i++){
   const x=1414+i*12.14+random()*4,z=-3473-Math.max(0,x-2011)*.016;
   for(const direction of [-1,1]){
    const Z=z+direction*(24.2+random()*4.22);
    if(nearest(x,Z).dist<9||blocked(x,Z)||Math.abs(x-2176)<54&&direction>0)continue;
    if([1570,1738,1936,1883,2037,2298,2372,2071,2199,2308,2402,2495].some(c=>Math.abs(c-x)<6.2))continue;
    if(i%3===0)tree(x,Z,5.3+random()*4.5);
    for(let j=-2;j<=2;j++)bush(x+j*.94,.47,Z+random()*.53,1.29,.63+random()*.65,1.54,pick([0x4b662e,0x698345,0x355037,0x655c24]),j)
   }
  }
  for(let j=0;j<82;j++){
   const x=2311+random()*85,z=-3366+random()*117;
   if(!blocked(x,z)&&nearest(x,z).dist>8)tree(x,z,6.9+random()*5.5)
  }
  for(let j=0;j<52;j++){
   const x=1461+random()*497,z=-3512-random()*28;
   if(!blocked(x,z)&&nearest(x,z).dist>12)tree(x,z,6.9+random()*6)
  }
  for(let i=0;i<260;i++){
   const x=1386+random()*1210,z=-3130-random()*667;
   if(z> -3590&&z< -3290||blocked(x,z))continue;
   const q=nearest(x,z);if(q.dist>q.seg.w*.5+4)tree(x,z,6.8+random()*7.6)
  }
  // The spaces along the storefront face the entrance. Leave the two zebra
  // crossings clear through both parking rows and out to the main drive.
  for(const [start,count,pickup] of [[2144,9,false],[2214,8,true]]){
   const z=-3343.87;
   for(let j=0;j<=count;j++){
    const x=start+j*3.11;
    stripe(x,z,.113,5.83,.049,pickup?0xf3d396:0xe4ddce);
    if(j===count)break;
    const u=x+1.55;
    if(j%3===0)park(u,z);
    box(u,.119,z+2.26,1.65,.172,.288,putty);
    if(!pickup)continue;
    instance(tube,u,.941,z+2.76,.069,1.86,.069,metal);
    post(u,z+2.76,.123);
    box(u,1.828,z+2.76,.812,.586,.065,porcelain);
    label('PICKUP',u,1.963,z+2.72,.784,.25,Math.PI,porcelain,crimson);
    label(String(j+1),u,1.685,z+2.72,.296,.301,Math.PI,crimson);
    stripe(u,z-2.89,3.1,.119,.05,0xf3d396)
   }
  }
  // Cart corrals on the islands. One mesh batch for the rails and handles.
  for(const x of [2125.51,2149.78,2174.05,2198.32,2222.59]){
   const z=-3357.8;
   barrier(x,z,2.37,5.21);
   for(const k of [-1,1]){
    box(x+k*1.08,.48,z,.091,.073,5.18,metal);
    box(x+k*1.08,1.067,z,.128,.16,5.19,crimson);
    for(const u of [-2.47,0,2.47])instance(tube,x+k*1.08,1.08,z+u,.098,u===0?2.15:1.06,.098,metal)
   }
   box(x,2.18,z,2.35,.57,.09,crimson);
   for(const k of [-1,1])label('CART RETURN',x,2.18,z+k*.049,2.32,.51,k===1?0:Math.PI,porcelain,crimson);
   for(const k of [-1,1])for(let j=0;j<3;j++){
    const u=x+.476*k,v=z+.423*j;
    box(u,.72,v,.64,.43,.81,0x858a8f);
    box(u,1.033,v+.516,.683,.085,.079,crimson);
    for(const i of [-1,1]){
     box(u+i*.29,.692,v+.48,.037,.691,.051,putty);
     box(u+i*.29,.225,v+.44,.057,.21,.19,charcoal)
    }
   }
  }
  // Painted arrows on the inbound drive and yield lines before the crosswalks.
  for(const [x,z,a] of [[2223,-3434,.274],[2236.1,-3410,.575],[2248.2,-3390,.328],[2251.45,-3368,0],
                          [2251.45,-3347,0],[2225,-3330.1,-Math.PI/2],[2164,-3330.1,-Math.PI/2]]){
   const p=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),.103,z+v*Math.cos(a)-u*Math.sin(a)];
   quad(solid,p(-.145,-2),p(.145,-2),p(.145,.45),p(-.145,.45),0xe0dbbe);
   tri(solid,p(-.81,.19),p(.81,.19),p(0,1.92),0xe0dbbe)
  }
  for(const x of [2180.94,2207.86])for(const k of [-1,1]){
   stripe(x+k*4.28,-3332+k*2.25,.32,3.99,.107,porcelain);
   for(let i=0;i<4;i++){
    const X=x+k*5.29,Z=-3332+k*(.79+.94*i);
    tri(solid,[X,.106,Z-.324],[X,.106,Z+.324],[X+k*.932,.106,Z],porcelain)
   }
  }
  for(const [x,z,w,d] of [[2236,-3366,3.02,16],[2229,-3380,9,2.46],[2261,-3374,3,8],
   [2238,-3390,3,5],[2226,-3406,3,6],[2300,-3360,3,12],[2227,-3339.96,18,1.14],
   [2133,-3345,5,5],[2258,-3328,3,6],[2274,-3302,12,3],[2272,-3383,13,2.8]]){
   if(nearest(x,z).dist>7.1&&!blocked(x,z))island(x,z,w,d)
  }
  for(let j=0;j<32;j++){
   const x=2242+(j%2)*7+random()*4,z=-3316+5.3*j;
   if(nearest(x,z).dist>6.5&&!blocked(x,z))tree(x,z,6.3+random()*6.7)
  }
  // INSERT FOXFIELD
  return {parked,update(camera,quality,L,gold,wet){
   const d=Math.hypot(camera.position.x-2195,camera.position.z+3290);
   root.visible=d<(quality==='balanced'?340:540);
   if(root.visible)root.getObjectByName('Hy-Vee / stock').visible=d<108;
   night.value=L;sunset.value=gold;rain.value=wet
  }}
 })();
