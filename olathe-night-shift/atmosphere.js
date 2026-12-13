/* Sky, sun and moon, the day/night clock, weather, rain, snow, fog and lightning. */
(function(){
'use strict';
const T=THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const SUNRISE=6.2,SUNSET=19.4,DAY=SUNSET-SUNRISE,NIGHT=24-DAY;
const PRESETS={clear:{label:'Clear',cloud:.16,rain:0,snow:0,fog:.0015,wind:.2,storm:0},cloudy:{label:'Overcast',cloud:.88,rain:0,snow:0,fog:.0023,wind:.35,storm:0},rain:{label:'Rain',cloud:1,rain:.62,snow:0,fog:.0042,wind:.5,storm:0},
 storm:{label:'Thunderstorm',cloud:1,rain:1,snow:0,fog:.0056,wind:1,storm:1},fog:{label:'Fog',cloud:.7,rain:0,snow:0,fog:.017,wind:.08,storm:0},snow:{label:'Snow',cloud:.96,rain:0,snow:1,fog:.0062,wind:.4,storm:0}};
const ORDER=['auto','clear','cloudy','rain','storm','fog','snow'];
function createAtmosphere(world,flat){
 const {scene}=world,C=h=>new T.Color(h);
 const U={sunDir:{value:new T.Vector3(0,1,0)},moonDir:{value:new T.Vector3(0,-1,0)},zenith:{value:C(0x2a5aa0)},horizon:{value:C(0xb9d6ee)},glow:{value:C(0xff9a4a)},cloudCol:{value:C(0xffffff)},cloud:{value:.2},stars:{value:0},time:{value:0},flash:{value:0},sunVis:{value:1}};
 const sky=new T.Mesh(new T.SphereGeometry(1650,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 v;uniform vec3 sunDir,moonDir,zenith,horizon,glow,cloudCol;uniform float cloud,stars,time,flash,sunVis;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(a),hash(a+vec2(1,0)),u.x),mix(hash(a+vec2(0,1)),hash(a+1.),u.x),u.y);}
 void main(){vec3 d=normalize(v);float h=max(d.y,0.);float s=max(dot(d,sunDir),0.);
  vec3 col=mix(horizon,zenith,pow(smoothstep(0.,.9,h),.72));
  col+=glow*(pow(s,5.)*.5+pow(s,40.)*.5)*(1.-h*.7)*sunVis;
  vec2 g=d.xz/(abs(d.y)+.42)*70.;vec2 gi=floor(g),gf=fract(g)-.5;float st=step(.985,hash(gi))*(1.-smoothstep(.0,.2,length(gf+(vec2(hash(gi+3.),hash(gi+7.))-.5)*.5)))*(.55+.45*sin(time*2.+hash(gi)*40.));
  float m=max(dot(d,moonDir),0.);
  vec2 p=d.xz/(d.y+.28)*1.7+vec2(time*.006,time*.0025);
  float cl=noise(p*1.4)*.52+noise(p*3.3+7.)*.27+noise(p*7.7+3.)*.14+noise(p*17.)*.07;
  float edge=1.-cloud*.92;float mask=smoothstep(edge-.12,edge+.2,cl)*smoothstep(.0,.1,d.y);mask=mix(mask,1.,smoothstep(.85,1.,cloud)*.82);
  col+=vec3(st)*stars*(1.-mask)*smoothstep(.02,.2,d.y);
  col=mix(col,vec3(1.,.93,.8),smoothstep(.99935,.9996,s)*sunVis*(1.-mask*.85));
  col=mix(col,vec3(.93,.94,.9),smoothstep(.99955,.9997,m)*stars*(1.-mask*.9));col+=vec3(.5,.56,.7)*pow(m,90.)*.2*stars*(1.-mask*.7);
  vec3 cc=cloudCol*(.72+.28*cl)+glow*pow(s,3.)*.38*sunVis;
  col=mix(col,cc,mask*.94);col+=flash*vec3(.75,.8,1.)*(.25+.75*mask);
  gl_FragColor=vec4(col,1.);}`}));
 sky.frustumCulled=false;sky.renderOrder=-10;
 const hemi=new T.HemisphereLight(0xf3e1d9,0x7e7885,.93),sun=new T.DirectionalLight(0xffcc95,.9);
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,near:2,far:420});sun.shadow.bias=-.00035;sun.shadow.normalBias=.05;
 scene.add(sky,hemi,sun,sun.target);scene.fog=new T.FogExp2(0xc39799,.0024);
 /* a few real lights that follow the nearest street lamps */
 const lampLights=[];if(!flat)for(let i=0;i<4;i++){const l=new T.PointLight(0xffc98a,0,30,1.6);l.position.set(0,-50,0);scene.add(l);lampLights.push(l)}
 /* precipitation: streaks and flakes wrap around the camera in the vertex shader */
 const S=70,H=42,N=3200;
 function precip(points){const n=points?1600:N,pos=new Float32Array(n*(points?3:6)),tip=new Float32Array(n*(points?1:2));for(let i=0;i<n;i++){const x=Math.random()*S,y=Math.random()*H,z=Math.random()*S;if(points){pos.set([x,y,z],i*3);tip[i]=Math.random()}else{pos.set([x,y,z,x,y,z],i*6);tip[i*2]=0;tip[i*2+1]=1}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('tip',new T.BufferAttribute(tip,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{time:{value:0},cam:{value:new T.Vector3()},fall:{value:26},wind:{value:new T.Vector2(2,1)},len:{value:.9},opacity:{value:.4},color:{value:C(0xcfd9e6)},size:{value:points?5:1}},
   vertexShader:`attribute float tip;uniform float time,fall,len,size;uniform vec3 cam;uniform vec2 wind;varying float fade;
   void main(){vec3 p=position;float k=.75+.5*fract(position.x*7.31+position.z*3.7);p.y=mod(p.y-time*fall*k,${H}.);
   vec2 drift=wind*time*k${points?'+vec2(sin(time*.9+position.y),cos(time*.7+position.x))*.6':''};p.xz=cam.xz+mod(p.xz+drift-cam.xz,${S}.)-${S/2}.;
   ${points?'':'p.y+=tip*len;p.xz+=tip*wind*len/fall;'}p.y+=cam.y-12.;
   vec4 mv=modelViewMatrix*vec4(p,1.);fade=(1.-smoothstep(${S/2-14}.,${S/2}.,length(p.xz-cam.xz)))*smoothstep(.3,3.,-mv.z);gl_Position=projectionMatrix*mv;${points?'gl_PointSize=size*(26./max(1.,-mv.z))*(.6+tip*.8);':''}}`,
   fragmentShader:`uniform vec3 color;uniform float opacity;varying float fade;void main(){${points?'float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(color,opacity*fade*(1.-smoothstep(.15,.5,r)));':'gl_FragColor=vec4(color,opacity*fade);'}}`});
  const o=points?new T.Points(g,m):new T.LineSegments(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=5;scene.add(o);return o}
 const rainFx=flat?null:precip(false),snowFx=flat?null:precip(true);

 const A={tod:18.35,rate:1/70,weather:'auto',kind:'clear',p:{...PRESETS.clear},wet:0,white:0,night:0,lampOn:0,dayF:1,flash:0,grip:1,listeners:{},sunY:1,windGust:0};
 let nextChange=120+Math.random()*120,nextBolt=6,boltSeq=0,lampTick=0,skipLeft=0,lastHour=Math.floor(A.tod);
 const zen={night:C(0x04060d),day:C(0x2d62b3),dusk:C(0x2b355f)},hor={night:C(0x0e1422),day:C(0xa9cbe8),dusk:C(0xf0a070)},grey=C(0x8b9199),tmp=C(0),tmp2=C(0),fogC=C(0);
 const groundBase=world.ground.material.color.clone(),snowTint=C(0xdfe5ea),wetTint=C(0x9aa3ad),dry=C(0xffffff);
 function sunAt(tod,out){let el,az;if(tod>=SUNRISE&&tod<=SUNSET){const f=(tod-SUNRISE)/DAY;el=Math.sin(Math.PI*f)*1.08;az=Math.PI/2+Math.PI*f}else{const f=((tod-SUNSET+24)%24)/NIGHT;el=-Math.sin(Math.PI*f)*.9;az=Math.PI*1.5+Math.PI*f}
  return out.set(Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az)+.18).normalize()}
 function pick(){const r=Math.random()*100;return r<42?'clear':r<62?'cloudy':r<80?'rain':r<88?'storm':r<95?'fog':'snow'}
 A.setWeather=function(name){A.weather=name;A.kind=name==='auto'?pick():name;nextChange=150+Math.random()*170;return A.label()};
 A.cycleWeather=()=>A.setWeather(ORDER[(ORDER.indexOf(A.weather)+1)%ORDER.length]);
 A.skip=(hours=1)=>{skipLeft+=hours};
 A.clock=()=>{const h=Math.floor(A.tod),m=Math.floor((A.tod-h)*60);return ((h+11)%12+1)+':'+('0'+m).slice(-2)+(h<12?' AM':' PM')};
 A.label=()=>PRESETS[A.kind].label+(A.weather==='auto'?'':' •');
 A.on=(name,fn)=>{A.listeners[name]=fn};
 const emit=(name,...a)=>A.listeners[name]&&A.listeners[name](...a);
 A.update=function(dt,camera,px,pz,simTime){
  let adv=dt*A.rate;if(skipLeft>0){const s=Math.min(skipLeft,dt*1.6);skipLeft-=s;adv+=s}A.tod=(A.tod+adv)%24;
  const hour=Math.floor(A.tod);if(hour!==lastHour){lastHour=hour;emit('hour',hour)}
  if(A.weather==='auto'&&(nextChange-=dt)<0){A.kind=pick();nextChange=150+Math.random()*200;emit('weather',PRESETS[A.kind].label)}
  const target=PRESETS[A.kind],k=1-Math.exp(-dt*.22);for(const key of ['cloud','rain','snow','fog','wind','storm'])A.p[key]=lerp(A.p[key],target[key],k);
  const p=A.p;A.wet=clamp(A.wet+(p.rain>.12?dt/14:-dt/70),0,1);A.white=clamp(A.white+(p.snow>.3?dt/40:-dt/50),0,1);A.grip=1-A.wet*.3-A.white*.3;
  sunAt(A.tod,U.sunDir.value);sunAt((A.tod+12.6)%24,U.moonDir.value);const sy=U.sunDir.value.y;A.sunY=sy;
  const dayF=sm(-.06,.32,sy),duskF=sm(-.24,-.02,sy)*(1-sm(.04,.42,sy)),nightF=1-sm(-.22,.02,sy);A.night=nightF;A.dayF=dayF;A.lampOn=1-sm(-.03,.14,sy-p.cloud*.05-p.fog*4);
  const over=p.cloud*p.cloud*.85;
  tmp.copy(zen.night).lerp(zen.day,dayF).lerp(zen.dusk,duskF*.8);tmp2.copy(grey).multiplyScalar(.12+dayF*.62);U.zenith.value.copy(tmp).lerp(tmp2,over);
  tmp.copy(hor.night).lerp(hor.day,dayF).lerp(hor.dusk,duskF*.95);tmp2.copy(grey).multiplyScalar(.2+dayF*.8);U.horizon.value.copy(tmp).lerp(tmp2,over);
  U.glow.value.setRGB(1,.5+dayF*.3,.2+dayF*.5).multiplyScalar((duskF*.95+dayF*.25)*(1-over));U.sunVis.value=sm(-.05,.02,sy);
  U.cloudCol.value.setRGB(.2,.22,.27).lerp(tmp2.setRGB(1,1,1),dayF).lerp(tmp2.setRGB(1,.72,.6),duskF*.6).multiplyScalar(1-p.rain*.42-p.snow*.12);
  U.cloud.value=p.cloud;U.stars.value=nightF;U.time.value=simTime*(1+p.wind*3);
  /* lightning */
  A.flash=Math.max(0,A.flash-dt*5);if(p.storm>.55&&(nextBolt-=dt)<0){if(boltSeq<1+Math.floor(Math.random()*2)){A.flash=.8+Math.random()*.5;boltSeq++;nextBolt=.09+Math.random()*.12}else{boltSeq=0;nextBolt=5+Math.random()*13;emit('thunder',.4+Math.random()*2.6)}}
  U.flash.value=A.flash;
  /* lights */
  const sunUp=sy>-.03,dir=sunUp?U.sunDir.value:U.moonDir.value,lx=Math.round(px/4)*4,lz=Math.round(pz/4)*4;
  sun.position.set(lx+dir.x*190,Math.max(18,dir.y*190),lz+dir.z*190);sun.target.position.set(lx,0,lz);
  if(sunUp){sun.color.setRGB(1,.62+.36*sm(0,.4,sy),.36+.6*sm(0,.45,sy));sun.intensity=sm(-.03,.16,sy)*.9*(1-over*.82)}else{sun.color.setRGB(.56,.66,.95);sun.intensity=.34*sm(.0,.25,U.moonDir.value.y)*(1-p.cloud*.7)*sm(.03,.2,-sy)}
  hemi.intensity=lerp(.46,.9,dayF)*(1-over*.25)+duskF*.12+A.flash*1.6;hemi.color.copy(U.horizon.value).lerp(tmp.setRGB(.62,.7,1),nightF*.75).lerp(tmp.setRGB(1,1,1),.3+dayF*.25);hemi.groundColor.setRGB(.42,.4,.43).multiplyScalar(.6+dayF*.4);
  fogC.copy(U.horizon.value).lerp(U.zenith.value,.25);if(A.flash>0)fogC.lerp(tmp.setRGB(.8,.85,1),Math.min(1,A.flash)*.5);scene.fog.color.copy(fogC);scene.fog.density=p.fog*(1+nightF*.15);
  /* surfaces */
  world.asphalt.color.copy(dry).lerp(wetTint,A.wet*.55).lerp(snowTint,A.white*.75).multiplyScalar(1+A.white*.9);
  world.ground.material.color.copy(groundBase).lerp(snowTint,A.white*.85);world.solid.color.copy(dry).lerp(tmp.setRGB(1.5,1.55,1.6),A.white*.6);
  const glow=A.lampOn;world.lampMat.color.setRGB(lerp(.33,1,glow),lerp(.32,.88,glow),lerp(.3,.62,glow));
  world.poolMat.opacity=glow*(.5+A.wet*.3);world.pools.visible=glow>.02;world.haloMat.opacity=glow*(.75+p.fog*18);world.halos.visible=glow>.02;world.haloMat.size=2.4+p.fog*220+p.rain*1.6;
  const win=sm(.15,.9,glow);for(const m of world.facadeMats)m.emissiveIntensity=win*.95*m.userData.glow;
  if((lampTick-=dt)<0&&lampLights.length){lampTick=.35;const near=world.lamps.map(l=>[Math.hypot(l.x-px,l.z-pz),l]).filter(a=>a[0]<90).sort((a,b)=>a[0]-b[0]);lampLights.forEach((l,i)=>{const t=near[i];if(t&&glow>.05){l.position.set(t[1].x,t[1].y-.5,t[1].z);l.intensity=glow*1.5}else l.intensity=0})}
  /* precipitation */
  if(rainFx){const r=p.rain,u=rainFx.material.uniforms;rainFx.visible=r>.03;if(rainFx.visible){rainFx.geometry.setDrawRange(0,Math.floor(N*Math.min(1,r*1.1))*2);u.time.value=simTime;u.cam.value.copy(camera.position);u.wind.value.set(3+p.wind*9,1.5+p.wind*4);u.opacity.value=(.16+r*.22)*(.55+dayF*.45)+A.flash*.3;u.len.value=.7+r*.6}
   const s=p.snow,v=snowFx.material.uniforms;snowFx.visible=s>.03;if(snowFx.visible){snowFx.geometry.setDrawRange(0,Math.floor(1600*Math.min(1,s)));v.time.value=simTime;v.cam.value.copy(camera.position);v.fall.value=2.6;v.wind.value.set(.8+p.wind*3,.4);v.opacity.value=.55+dayF*.35;v.color.value.setRGB(.95,.97,1)}}
  sky.position.copy(camera.position)};
 return A}
window.createAtmosphere=createAtmosphere;
})();
