  // 119th Street, Northgate and the Mill Creek valley. All measurements in metres.
  {
   const n=data.north,H=n.grade,concrete=0xc1b9ab,rail=0x48565b,amber=0xffbc43,white=0xfaf5df;
   n.onApproach=(x,z)=>{
    const q=nearest(x,z);
    return q.dist<q.seg.w/2+2.07||x>1023&&x<1210&&z< -3246&&z> -3474
   };
   const frac=(a,b,f)=>a+(b-a)*f,unit=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return [x/l,z/l]};
   // Mitered cross sections keep the lanes joined on curves. Use short samples
   // across the approach grades so the vehicle and the asphalt share a profile.
   function trace(points,closed,run){
    let length=0;
    const samples=[];
    for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
     const count=Math.ceil(len/(closed?1.98:Math.min(a[1],b[1])< -3000?5:38));
     for(let j=0;j<count;j++){
      let X=a[0]+dx*j/count,Z=a[1]+dz*j/count;
      if(closed&&j>0){
       const [cx,cz]=n.circles[points===n.by.nelson?1:0];
       const r=frac(Math.hypot(a[0]-cx,a[1]-cz),Math.hypot(b[0]-cx,b[1]-cz),j/count);
       const f=r/Math.hypot(X-cx,Z-cz);
       X=cx+(X-cx)*f;Z=cz+(Z-cz)*f
      }
      samples.push([X,Z])
     }
    }
    samples.push(points.at(-1));
    const profile=samples.map((a,i)=>{
     const b=samples[i-1]||(closed?samples.at(-2):a),c=samples[i+1]||(closed?samples[1]:a);
     const [u,v]=unit(b,a),[p,q]=unit(a,c),s=Math.max(.65,1+u*p+v*q);
     return [a[0],a[1],(v+q)/s,-(u+p)/s]
    });
    for(let i=1;i<profile.length;i++){
     const [x,z,u,v]=profile[i-1],[X,Z,U,V]=profile[i],l=Math.hypot(X-x,Z-z);
     if(l<.001)continue;
     function at(t,off,y,flat=false){
      const f=t/l,a=frac(x,X,f)+frac(u,U,f)*off,b=frac(z,Z,f)+frac(v,V,f)*off;
      return [a,y+(flat?0:H(a,b)),b]
     }
     function band(o,w,h,col,mat=solid,a=0,b=l,flat=false){
      quad(mat,at(a,o-w/2,h,flat),at(b,o-w/2,h,flat),at(b,o+w/2,h,flat),at(a,o+w/2,h,flat),col,[0,0,0,(b-a)/7,w/7,(b-a)/7,w/7,0])
     }
     run(at,band,length,l,(x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z));length+=l
    }
   }
   // Blender authoring source and built-in stone/runoff colour bake.
   const assets=__CREEK__;
   const grain=texture('__GRAIN__');grain.wrapS=grain.wrapT=T.RepeatWrapping;
   const weathered=new T.MeshLambertMaterial({side:T.DoubleSide,map:grain,vertexColors:true});
   weathered.userData.tint=true;
   function decode([verts,faces]){
    const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
    const v=new DataView(bytes(verts)),geo=new T.BufferGeometry(),p=[],c=[],uv=[];
    for(let i=0;i<v.byteLength;i+=9){
     const x=v.getInt16(i,true)/1000,y=v.getInt16(i+2,true)/1000,z=v.getInt16(i+4,true)/1000;
     p.push(x,y,z);c.push(v.getUint8(i+6)/255,v.getUint8(i+7)/255,v.getUint8(i+8)/255);
     uv.push((x+2)/4,y*.6-z*.25)
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(faces)),1));
    geo.computeVertexNormals();return geo
   }
   const [outerRail,innerRail,shale,sedge,prairie]=['Outer','Inner','Shale','Sedge','Prairie'].map(k=>decode(assets[k]));
   // The noise coordinates are continuous across the creek bends and flow
   // with simulation time. One texture lookup is shared with the stone kit.
   n.waterTime={value:0};
   const current=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:33,specular:0x777c77});
   current.onBeforeCompile=shader=>{
    shader.uniforms.seconds=n.waterTime;shader.uniforms.silt={value:grain};
    shader.vertexShader='varying vec3 riverPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n riverPoint=position;');
    shader.fragmentShader='varying vec3 riverPoint;uniform sampler2D silt;uniform float seconds;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     vec2 uvR=riverPoint.xz*vec2(.012,.042);
     float t=seconds*.036;
     float ripple=texture2D(silt,uvR+vec2(t*.21,t)).r;
     float wave=texture2D(silt,uvR*.41+vec2(.17,-t*.53)).g;
     float rough=clamp((ripple+wave-1.61)*1.27,-.24,.33);
     vec3 b=reflect(normalize(riverPoint-cameraPosition),normalize(vec3(.38*rough,1.,rough)));
     float sun=pow(max(dot(b,normalize(vec3(-.8,.35,.21))),0.),39.);
     float sky=smoothstep(.08,.35,b.y+rough);
     diffuseColor.rgb=mix(vec3(.115,.218,.154),vec3(.476,.654,.7),sky*.78)+.66*rough+sun*vec3(1.,.76,.416);
    `)
   };
   const marsh=(g,x,z,a,w,h,d,c=0xffffff)=>instance(g,x,0,z,w,h,d,c,a,0,0,weathered);
   // Creekside riparian ground and field texture.
   for(let i=-3;i<6;i++)for(let j=8;j<20;j++)if(i<0||j>=15)
    ground(-1130+i*260,-1025-j*250,260,250,-.042,[0xd4cb9c,0xb5bd8f,0xbbc995][(i+j)%3]);
   for(let i=0;i<13;i++)for(let j=0;j<15;j++)ground(-1130+i*260,-1025-j*250,260,250,-.042,[0xc9c3a3,0xb2b794,0xaebc9c,0xcfc7a6][Math.floor(rand()*4)]);
   for(let i=0;i<3;i++)for(let j=0;j<5;j++)ground(2250+260*i,-3000-250*j,260,250,-.042,0xb6b891);
   trace(n.stream,false,(at,band,d,l,x,z,a)=>{
    band(0,17,-.021,0x696342,solid,0,l,true);
    band(0,11.8,-.003,0xffffff,current,0,l,true);
    if(z> -3200||z< -3710)return;
    for(const k of [-1,1])for(let i=.45;i<l;i+=2.1+rand()*1.8){
     const [u,,v]=at(i,k*(5.73+rand()*.82),0,true);
     marsh(shale,u,v,a+Math.PI/2+rand()*.23,.86+rand(),.62+rand(),.77+rand());
     const [X,,Z]=at(i,k*(6.47+rand()*2.04),0,true);
     marsh(sedge,X,Z,a+Math.PI/2,1.45+rand(),.51+rand(),2);
     if(rand()<.68)bush(X,.53,Z,3.43,1.61+rand(),2.28,rand()>.5?0x414824:0x666327,a)
    }
   });
   // Ballast, creosoted ties and bright rail crowns. The road crossing on
   // Harold stays at grade. The 119th track section passes below the decks.
   for(const pts of n.track)trace(pts,false,(at,band,start,l,x,z,a)=>{
    band(0,4.55,.009,0x7c766e,sidewalk,0,l,true);
    band(0,3.36,.014,0x675d56,sidewalk,0,l,true);
    const dense=z< -2110&&z> -3700;
    for(let t=0;t<l;t+=dense?.78:1.24)band(0,2.68,.026,rand()<.4?0x493b32:0x584840,solid,t,Math.min(t+.26,l),true);
    for(const k of [-.72,.72]){
     const [X,Y,Z]=at(l/2,k,.09,true);
     box(X,Y,Z,.137,.122,l+.08,0x594640,a);
     band(k,.086,.154,0xb8b7af,solid,0,l,true)
    }
    if(z< -3310&&z> -3600)for(let j=.32;j<l;j+=3.66){
     const [x,,z]=at(j,pts===n.track[0]?7.73:-3.63,0,true);
     marsh(prairie,x,z,a+Math.PI/2,1.84,.48+rand()*.72,1.42)
    }
    if(pts===n.track[0]&&z< -2410&&z> -3800)band(5.45,2.78,.013,0xbeb5a1,sidewalk,0,l,true)
   });
   function lantern119(x,z,a,h=9.1){
    const y=H(x,z),s=Math.sin(a),c=Math.cos(a);
    post(x,z,.11);
    instance(tube,x,y+h*.5,z,.145,h,.145,rail);
    instance(tube,x,y+.42,z,.32,.84,.32,concrete);
    line([x,y+h-.54,z],[x+s*1.49,y+h,z+c*1.49],.099,rail);
    box(x+s*1.77,y+h,z+c*1.77,.46,.153,.96,rail,a);
    box(x+s*1.77,y+h-.09,z+c*1.77,.365,.046,.81,0xffe7bc,a,districtLight);
    lamps.push({x:x+s*1.77,z:z+c*1.77,h:y+h})
   }
   for(const r of n.roads){
    const w=r.w,rim=r.ring||r.key==='circle'||r.key==='nelson',major=w>=8;
    trace(r.points,rim,(at,band,start,l,x,z,a)=>{
     const deck=x>=849&&x<=1008&&z< -3400;
     const crown=H(x,z),outer=w/2+(major?1.56:.83);
     if(!r.lot)band(0,outer*2,.026,deck?0xb7af9f:0xcac0ac,sidewalk);
     if(!r.lot)band(0,w+.42,.041,0x8c8881);
     if(r.fox&&/^court[0-9]/.test(r.key)){band(0,w,.046,0xc4bcae,sidewalk);return}
     band(0,w,.061+(rim?.015:0),rim?0x535359:deck?0x64656a:0x50535a,pavement);
     if(!deck&&crown>.001){
      for(const k of [-1,1]){
       const inner=k*outer,edge=inner+k*2,base=edge+k*(1.4*crown+1);
       quad(turf,at(0,inner,0),at(l,inner,0),at(l,edge,-.13),at(0,edge,-.13),0xd3c892,[0,0,0,l/6,.34,l/6,.34,0]);
       quad(turf,at(0,edge,-.13),at(l,edge,-.13),at(l,base,-.07,true),at(0,base,-.07,true),0xb2b77f,[0,0,0,l/6,3,l/6,3,0])
      }
     }
     if(w<7||r.lot||r.fox&&w<9)return;
     if(r.fox&&n.fox.roads.some(j=>j!==r&&[j.points[0],j.points.at(-1)].some(([X,Z])=>Math.hypot(x-X,z-Z)<7.4)))return;
     if(x>1824&&x<1843&&Math.abs(z+3473)<17)return;
     if(r.ridge&&((Math.abs(z+3473)<21&&[1426,2004,2439].some(u=>Math.abs(x-u)<18))||
       r.key==='marketE'&&x>2134&&x<2237))return;
     // White edgelines stop at yield entries instead of cutting across the circle.
     const nearby=n.circles.find(([X,Z,r])=>Math.abs(Math.hypot(x-X,z-Z)-r)<(rim?6:7));
     const h=rim?.104:.093;
     if(!rim&&nearby)return;
     const junction=rim&&n.roads.some(j=>!j.ring&&[j.points[0],j.points.at(-1)].some(([X,Z])=>Math.hypot(x-X,z-Z)<6.9));
     if(r.oneway||rim){
      for(const k of [-1,1])if(k===1||!junction)band(k*(w/2-.31),.129,h,k===1?0xf5c34e:0xf4f2db);
      for(let t=Math.floor(start/10)*10-start;t<l;t+=10)if(t+3>0)band(0,.155,h,0xede9d9,solid,Math.max(0,t),Math.min(l,t+3));
     }else{
      for(const side of [-1,1])band(.143*side,.119,h,amber);
      if(w>10)for(const side of [-1,1])band(side*(w/2-.49),.122,h,white)
     }
     if(deck||rim)return;
     if(r.key==='marketE'||r.key==='marketW')return;
     const spacing=z< -3100?48:83;
     for(let t=Math.ceil((start+2)/spacing)*spacing-start;t<l;t+=spacing){
      const [X,,Z]=at(t,-outer+.16,0);
      const q=nearest(X,Z);
      if(q.dist>q.seg.w*.5+.84&&Math.abs(X-n.trackX(Z))>8)lantern119(X,Z,a+Math.PI/2)
     }
    })
   }
   // The spans have a shared pier alignment but independent caps and parapets.
   const slope=Math.atan(.1408),a=-slope,cos=Math.cos(slope),sin=Math.sin(slope);
   const bridge=(u,v)=>[928.33+cos*u-sin*v,-3454.72+sin*u+cos*v];
   for(const side of [-1,1]){
    const v=side*6.54;
    const part=(u,y,d,w,h,t,c,m=solid)=>{const [x,z]=bridge(u,v+d);box(x,y,z,w,h,t,c,a,m)};
    part(0,10.57,0,161,.54,12.53,concrete);
    part(0,10.22,0,160,.21,12.1,0x686660);
    for(let girder=-5;girder<=5;girder+=2){
     part(0,9.47,girder,160,1.39,.29,0x566566);
     part(0,8.76,girder,160,.25,.85,0x414b4a);
     part(0,10,girder,160,.26,.96,0x677273)
    }
    for(const u of [-80,-46,-1,49,80]){
     part(u,10.919,0,.108,.015,11.98,0x45474a);
     part(u,8.13,0,1.92,1.03,11.72,0x999084);
     part(u,7.49,0,1.46,.35,10.9,concrete);
     if(Math.abs(u)===80){
      part(u,4.57,0,2.84,9.34,13.34,concrete);
      for(let i=0;i<12;i++)part(u+Math.sign(u)*i*.54,4.01,side*6.54,1.12,8.8,1.74,0x9c9282)
     }else for(const p of [-3.73,0,3.73]){
      const [x,z]=bridge(u,v+p);
      instance(tube,x,3.77,z,1.53,7.85,1.53,0xc7baaa);
      instance(tube,x,7.09,z,1.94,.51,1.94,0xb7ac9a);
      instance(tube,x,.39,z,2.04,.78,2.04,0x847c71)
     }
    }
    for(const k of [-1,1]){
     const off=k*6.08;
     for(let u=-78;u<80;u+=4){
      const [x,z]=bridge(u,v+off);
      instance(k===side?outerRail:innerRail,x,10.858,z,1,1,1,white,a+(k===1?Math.PI:0),0,0,weathered)
     }
    }
    for(let i=-72;i<80;i+=48){
     const [x,z]=bridge(i,v+side*5.91);
     lantern119(x,z,side>0?Math.PI+a:a,8.88)
    }
   }
   // Sculpted earth between the slip lanes, and the roundabouts' truck aprons.
   for(let z=-3496;z< -3224;z+=4)for(let x=1008;x<1240;x+=4){
    const p=(u,v)=>{const X=x+u,Z=z+v;
     const f=Math.max(0,Math.min(1,(X-1008)/14,(1240-X)/29,(Z+3496)/22,(-3224-Z)/19));
     return [X,H(X,Z)*f-.139,Z]};
    quad(turf,p(0,4),p(4,4),p(4,0),p(0,0),0xdacb9d)
   }
   for(const [cx,cz,r,R] of n.circles){
    const base=H(cx,cz),major=r<30,lip=R-2.45;
    const loc=(t,r,h)=>{const x=cx+Math.sin(t)*r,z=cz+Math.cos(t)*r;return [x,H(x,z)+h,z]};
    for(let i=0;i<160;i++){
     const t=i*TAU/160,b=(i+1)*TAU/160;
     const edge=(a,y,w,h,c)=>quad(solid,loc(t,a,y),loc(b,a,y),loc(b,w,h),loc(t,w,h),c);
     edge(R+.13,.084,R,.23,concrete);edge(R,.23,lip,.27,[0xb7704a,0x935238,0x83462f,0xbd7961][i%4]);
     edge(lip,.27,lip-.16,.46,concrete);edge(lip-.16,.46,lip-.56,.46,0xead8ac);
     edge(lip-.56,.43,lip-3,.62,0x5b512c);edge(lip-3,.62,5,1.26,0x768244);
     tri(solid,loc(t,5,1.26),loc(b,5,1.26),[cx,base+1.3,cz],0x8d9a4f);
     if(i%2===0){
      const [x,y,z]=loc(t,lip-1.63+rand(),.83);
      bush(x,y,z,1.21+rand(),.73+rand()*.65,1.36,[0x3e4a15,0x6a5723,0x303e16][i%3],t);
      for(let j=0;j<6;j++){
       const [X,Y,Z]=loc(t+j*.011,lip-1.21,.72+rand()*.4);
       instance(bun,X,Y,Z,.19,.18,.19,i%6?0xffc54c:0xf9e7c2)
      }
     }
     if(i%10===0){
      const [x,y,z]=loc(t,lip-4.72,1.03);
      bush(x,y,z,3,1.94,2,0x4a5921,t)
     }
    }
    for(const t of major?[.22,-1.61,1.67]:[.36,1.62,-1.6]){
     const [x,y,z]=loc(t,R-1,1.35);
     box(x,y,z,.089,1.94,.081,rail,t);
     box(x,y+.56,z,2.76,.87,.13,0x161f22,t);
     sign('❯   ❯   ❯',x+.081*Math.sin(t),y+.56,z+.081*Math.cos(t),2.62,.826,t,'#182428','#ffdc46')
    }
    if(major){
     // Original bands of patinated metal and amber steel curl around a common core.
     for(const [r,y,h,c] of [[5.16,1.45,.58,0xd7c6ae],[4.41,2.03,.72,0x52605a],[4,2.44,.12,0xe0be7c]])
      instance(tube,cx,base+y,cz,r*2,h,r*2,c);
     for(let k=0;k<5;k++)for(let j=0;j<36;j++){
      const metal=(f,side,offset=0)=>{
       const a=k*TAU/5+f*3.14+.21*side,rad=(.34+3.54*Math.sin(.58+3.14*f*.824))*(1+.15*side)+offset;
       return [cx+rad*Math.cos(a),base+2.52+f*(12.43-.29*k)+.42*side,cz+rad*Math.sin(a)]
      };
      const t=j/36,u=(j+1)/36;
      quad(architecture,metal(t,-1),metal(t,1),metal(u,1),metal(u,-1),k%2?0x298778:0xe29e39);
      line(metal(t,1),metal(u,1),.116,0xfeda87)
     }
    }else for(let i=0;i<13;i++){
     const [x,y,z]=loc(i*2.4,rand()*12,1.48);
     bush(x,y,z,4,3.8,4,0x496e32,i)
    }
   }
   // Yield teeth and dotted extensions follow the live grade at the entries.
   for(const entry of ['up','east','eastIn','fork21','fork41','fork91']){
    const path=n.by[entry],end=path.at(-1),start=path.at(-2),[u,v]=unit(start,end);
    const count=entry.startsWith('fork')?6:10;
    const marker=(s,d,y=.114)=>{
     const x=end[0]-s*u+d*v,z=end[1]-s*v-d*u;
     return [x,H(x,z)+y,z]
    };
    for(let i=0;i<count;i++){
     const d=(i-(count-1)*.5)*.746;
     tri(solid,marker(9,d-.29),marker(9,d+.29),marker(9.86,d),white)
    }
    const k=count===6?-3.72:-5.06;
    const [x,,z]=marker(10,k);
    box(x,H(x,z)+1.32,z,.071,2.64,.073,rail);post(x,z,.065);
    for(const [s,r,c] of [[10,.69,0xae2420],[10.032,.524,white]]){
     tri(solid,marker(s,k-r,3.11),marker(s,k+r,3.11),marker(s,k,3.11-r*1.66),c)
    }
   }
   for(let j=0;j<57;j++){
    const x=1062+rand()*136,z=-3467+rand()*198,q=nearest(x,z);
    if(q.dist<q.seg.w/2+3.12||z> -3290||z< -3472||Math.hypot(x-1094,z+3425)<29)continue;
    instance(prairie,x,H(x,z)-.142,z,1.7,.81,1.24,0xfff9e8,j,0,0,weathered)
   }
   function guide(x,z,yaw,text,w=5.4){
    const y=H(x,z),u=Math.cos(yaw),v=Math.sin(yaw);
    for(const k of [-1,1]){
     const a=x+k*u*w*.35,b=z-k*v*w*.35;
     box(a,y+1.59,b,.095,3.16,.099,0x737d77,yaw);post(a,b,.095)
    }
    box(x,y+3.03,z,w+.1,1.23,.117,0x939891,yaw);
    sign(text,x+.07*v,y+3.03,z+.07*u,w,1.17,yaw,'#1a604b','#fffdeb')
   }
   guide(1074,-3338,-.55,'119th St    ↰    |    Nelson Rd  →',7.52);
   guide(1015,-3424,-1.64,'Northgate St    ↗',5.8);
   guide(1025,-3455,1.51,'Mill Creek',4.08);
   guide(715,-3466,-1.77,'119th St    /    Northgate',6.5);
   guide(190,-1841,-.29,'Harold St',3.96);
   guide(-423,-3422,0,'119th St',4);
   guide(407,-2391,-.61,'ROAD CLOSED',4.28);
   for(const [x,z] of [[386,-2397],[385,-2472]]){
    for(const i of [-1,1])box(x+3*i,.72,z,.17,1.44,.24,rail);
    for(let i=0;i<15;i++)box(x-4.2+i*.6,.86,z,.6,.49,.29,i%2?white:0xff772b)
   }
   for(const [x,z] of [[-46,-1867],[-28,-1852]]){
    instance(tube,x,2.12,z,.15,4.24,.15,rail);
    for(const k of [-1,1]){
     instance(cube,x,3.66,z,2.24,.27,.084,white,Math.PI/2,0,k*.493);
     instance(tube,x,2.74,z+.366*k,.456,.31,.456,0x252421,0,0,Math.PI/2);
     instance(tube,x+.168,2.74,z+.366*k,.25,.034,.25,0xf5563d,0,0,Math.PI/2,unlit)
    }
   }
   // Mapped footprint envelopes. Shared pane and siding materials keep the
   // long drive inexpensive, with the detail concentrated at the street.
   for(const [x,z,w,d,a] of n.homes){
    const house=w*d<470&&Math.min(w,d)<19,h=house?(rand()>.64?5.83:3.43):5+rand()*4;
    const c=Math.cos(a),s=Math.sin(a),side=Math.sign((nearest(x,z).x-x)*s+(nearest(x,z).z-z)*c)||1;
    const pt=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
    const paint=[0xe0ceb6,0xd8d6c7,0xa9b5ad,0xa59383,0x958477,0xc3b6a6,0x8a9b9f][Math.floor(rand()*7)];
    box(x,h/2,z,w,h,d,house?paint:0xb29980,a);
    box(x,.21,z,w+.14,.42,d+.14,0x928a7f,a);
    const roof=[0x443e39,0x525458,0x585253,0x675248][Math.floor(rand()*4)];
    if(house){
     const rise=Math.min(3,d*.267),r=Math.hypot(rise,d*.5),angle=Math.atan2(rise,d*.5);
     for(const k of [-1,1]){
      instance(cube,...pt(0,h+rise*.5,k*d*.25),w+.63,.23,r+.48,roof,a,k*angle);
      tri(architecture,pt(k*w*.5,h,-d*.5),pt(k*w*.5,h+rise,0),pt(k*w*.5,h,d*.5),paint)
     }
     box(...pt(-w*.16,1.21,side*d*.505),1.19,2.41,.21,0x594036,a);
     box(...pt(-w*.16,2.58,side*(d*.5+.45)),3.04,.17,1.39,white,a)
    }else{
     box(x,h,z,w+.48,.49,d+.48,0x776f69,a);
     box(x,h+.54,z,2.6,.85,1.94,0xbdbbb0,a)
    }
    for(const k of [-.36,.11,.33])for(let j=1.72;j<h-.61;j+=2.61){
     const width=Math.min(w*.145,house?1.92:4.2);
     box(...pt(k*w,j,side*(d/2+.039)),width+.22,1.47,.095,0xe2dac7,a);
     box(...pt(k*w,j,side*(d/2+.1)),width,1.24,.061,rand()<.17?0xe1ae76:0x47545b,a)
    }
   }
   function plant(x,z,h){
    if(x>1395&&z< -3260||z> -915||Math.abs(x-n.trackX(z)+2.28)<9||blocked(x,z))return;
    const q=(grid.get(key(x,z))||[]).length?nearest(x,z):null;
    if(q&&(q.dist<q.seg.w*.5+3.1||H(x,z)>0&&q.dist<26))return;
    tree(x,z,h)
   }
   for(const r of n.roads)if(!r.fox&&!r.ridge&&!r.ring&&!r.key.startsWith('slip'))for(let i=1;i<r.points.length;i++){
    const a=r.points[i-1],b=r.points[i],[u,v]=unit(a,b),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let j=rand()*18;j<len;j+=11+rand()*19){
     const k=(rand()>.5?1:-1)*(r.w/2+5+rand()*9);
     plant(a[0]+u*j+k*v,a[1]+v*j-k*u,6+rand()*8)
    }
   }
   // Place trees in clusters on the edge of the valley.
   for(let i=0;i<354;i++){
    const t=i*2.39996,r=58+58*(.5+.5*Math.cos(i*7.184)),x=1167+Math.cos(t)*r,z=-3269+r*Math.sin(t);
    const q=nearest(x,z);
    if(q.dist<q.seg.w/2+9||Math.hypot(x-1094,z+3425)<49)continue;
    const h=6+4*Math.sin(i*1.27)+4.3;
    if(i%3){
     tree(x,z,h);
     if(x>1023&&x<1210&&z< -3246&&z> -3474)treeSpots.at(-1).base=H(x,z)-.16
    }
   }
   // Patchy windbreaks and creekside understory leave gaps for train views.
   for(let i=0;i<1180;i++){
    const x=679+rand()*543,z=-3747+rand()*492;
    if(H(x,z)>0&&z> -3504&&x>995||Math.abs(z+3454-.14*(x-928))<22||Math.abs(x-n.trackX(z)+2.2)<10)continue;
    if(x>865&&x<982&&z> -3460&&z< -3365)continue;
    if(x>881&&x<1002&&Math.abs(x-949+(z+3458)*.12)<8)continue;
    const h=7.4+rand()*11;
    if(z< -3494||x<821||x>1012)tree(x,z,h);
    else if(rand()<.46)tree(x,z,h*.69);
    else bush(x,1.02,z,5.2,2.13+rand()*1.92,3.4,0x3d481c,i)
   }
   for(let i=0;i<270;i++){
    const x=802+rand()*222,z=-3545+rand()*242;
    if(Math.abs(x-n.trackX(z)+2.2)<9.75||Math.abs(z+3455)<16||x>835&&x<979&&z> -3453&&z< -3370&&rand()<.7)continue;
    bush(x,.94,z,3.6,1.3+rand()*1.27,2.6,rand()>.5?0x444b1b:0x353d16,i)
   }
   for(let i=0;i<1480;i++){
    const x=435+rand()*1120,z=-3750+rand()*910;
    if(x>827&&x<1019&&Math.abs(z+3455)<27||Math.abs(z+3425)<80&&Math.abs(x-1094)<92||Math.hypot(x-1167,z+3269)<49)continue;
    if(x>850&&x<1020&&Math.abs(z+3445)<146&&rand()<.77)continue;
    plant(x,z,7+rand()*12)
   }
  }
