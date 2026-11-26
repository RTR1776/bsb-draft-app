/* Downtown Olathe renderer. Local coordinates are metres east (x) and south (z).
   Buildings are extruded from their surveyed OpenStreetMap outlines; street furniture
   uses surveyed positions where they exist. Everything solid registers a collider. */
(function(){
'use strict';
const T=THREE,TAU=Math.PI*2;
let seed=98642;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function roadWidth(r){const k=(r.kind||'').toLowerCase(),n=r.name||'';
 if(r.oneway)return Math.max(4.6,Math.min(12,(r.lanes||2)*3.45+1));
 if(/santa fe|kansas avenue|parker street|ridgeview/i.test(n))return 16;
 if(/primary|arterial|highway|trunk/.test(k))return 17;
 if(/secondary|collector|tertiary/.test(k))return 12;
 if(/service|alley|driveway/.test(k))return 5.4;return 9.2}
function inside(x,z,pts){let yes=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
function project(x,z,s){const t=Math.max(0,Math.min(1,((x-s.a[0])*s.dx+(z-s.a[1])*s.dz)/(s.len*s.len)));const px=s.a[0]+s.dx*t,pz=s.a[1]+s.dz*t;return {x:px,z:pz,t,dist:Math.hypot(px-x,pz-z),seg:s}}
function polyArea(p){let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return Math.abs(a)/2}
/* Minimum-area bounding rectangle. u is the long axis. */
function obbOf(p){let best=null;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],dx=q[0]-p[i][0],dz=q[1]-p[i][1],l=Math.hypot(dx,dz);if(l<.4)continue;const ux=dx/l,uz=dz/l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
  for(const v of p){const a=v[0]*ux+v[1]*uz,b=-v[0]*uz+v[1]*ux;a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
  const area=(a1-a0)*(b1-b0);if(!best||area<best.area){const ca=(a0+a1)/2,cb=(b0+b1)/2;best={area,cx:ca*ux-cb*uz,cz:ca*uz+cb*ux,ux,uz,hl:(a1-a0)/2,hw:(b1-b0)/2}}}
 if(best&&best.hw>best.hl){const t=best.hl;best.hl=best.hw;best.hw=t;const x=best.ux;best.ux=-best.uz;best.uz=x}return best}

function cityWorld(renderer,data){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.18,2300);
 const aniso=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const ground=new T.Mesh(new T.PlaneGeometry(5600,5600),new T.MeshLambertMaterial({color:0x70735a}));ground.receiveShadow=true;ground.rotation.x=-Math.PI/2;ground.position.y=-.07;scene.add(ground);

 /* ---------- geometry batching ---------- */
 const batches=new Map();
 function buffer(mat){if(!batches.has(mat))batches.set(mat,{p:[],u:[],c:[]});return batches.get(mat)}
 const tmpColor=new T.Color();
 function tri(mat,a,b,c,color,uv){const out=buffer(mat);out.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);tmpColor.set(color);for(let i=0;i<3;i++)out.c.push(tmpColor.r,tmpColor.g,tmpColor.b);if(uv)out.u.push(uv[0],uv[1],uv[2],uv[3],uv[4],uv[5]);else out.u.push(0,0,1,0,1,1)}
 function quad(mat,a,b,c,d,color,uv){const v=uv||[0,0,1,0,1,1,0,1];tri(mat,a,b,c,color,[v[0],v[1],v[2],v[3],v[4],v[5]]);tri(mat,a,c,d,color,[v[0],v[1],v[4],v[5],v[6],v[7]])}
 const solid=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),paint=solid.clone(),asphalt=solid.clone(),architecture=solid.clone();
 const unlit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const instMats={solid:new T.MeshLambertMaterial(),unlit:new T.MeshBasicMaterial(),lamp:new T.MeshBasicMaterial({color:0x5a564c}),leaf:new T.MeshLambertMaterial()};
 const cube=new T.BoxGeometry(1,1,1),ico=new T.IcosahedronGeometry(1,0),treeGeo=new T.DodecahedronGeometry(1,0),cone=new T.ConeGeometry(1,1,4),inst=new Map(),temp=new T.Object3D();
 function instance(geo,x,y,z,w,h,d,color,ry=0,rx=0,rz=0,mat='solid'){const tag=geo.uuid+mat;if(!inst.has(tag))inst.set(tag,{geo,mat,list:[]});temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();inst.get(tag).list.push([temp.matrix.clone(),color])}
 function box(x,y,z,w,h,d,col,rot=0,mat='solid'){instance(cube,x,y,z,w,h,d,col,rot,0,0,mat)}
 function strip(s,w,y,col,mat=solid,start=0,end=s.len,off=0){const ux=s.dx/s.len,uz=s.dz/s.len,nx=uz,nz=-ux;const p=(t,k)=>[s.a[0]+ux*t+nx*(k+off),y,s.a[1]+uz*t+nz*(k+off)];quad(mat,p(start,-w/2),p(end,-w/2),p(end,w/2),p(start,w/2),col)}
 function disc(mat,x,z,r,y,col){for(let i=0;i<12;i++)tri(mat,[x,y,z],[x+Math.sin(i*TAU/12)*r,y,z+Math.cos(i*TAU/12)*r],[x+Math.sin((i+1)*TAU/12)*r,y,z+Math.cos((i+1)*TAU/12)*r],col)}
 function fillPoly(mat,pts,y,col){for(const f of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[]))tri(mat,[pts[f[0]][0],y,pts[f[0]][1]],[pts[f[1]][0],y,pts[f[1]][1]],[pts[f[2]][0],y,pts[f[2]][1]],col)}
 function ring(pts){let p=pts.slice();if(p.length>1&&p[0][0]===p[p.length-1][0]&&p[0][1]===p[p.length-1][1])p.pop();return p}

 /* ---------- spatial indexes and colliders ---------- */
 const segments=[],grid=new Map(),buildGrid=new Map(),polys=[];
 const cell=54,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 function index(g,o,x0,z0,x1,z1){for(let u=Math.floor(x0/cell);u<=Math.floor(x1/cell);u++)for(let v=Math.floor(z0/cell);v<=Math.floor(z1/cell);v++){const k=u+','+v;if(!g.has(k))g.set(k,[]);g.get(k).push(o)}}
 const CC=12,cg=new Map(),PAD=2.6;
 function cgEach(x0,z0,x1,z1,fn){for(let u=Math.floor((x0-PAD)/CC);u<=Math.floor((x1+PAD)/CC);u++)for(let v=Math.floor((z0-PAD)/CC);v<=Math.floor((z1+PAD)/CC);v++){const k=u+','+v;let c=cg.get(k);if(!c)cg.set(k,c={segs:[],posts:[]});fn(c)}}
 function addWall(ax,az,bx,bz){const s={ax,az,bx,bz};cgEach(Math.min(ax,bx),Math.min(az,bz),Math.max(ax,bx),Math.max(az,bz),c=>c.segs.push(s))}
 function addPost(x,z,r,extra){const p=Object.assign({x,z,r,dead:false},extra);cgEach(x-r,z-r,x+r,z+r,c=>c.posts.push(p));return p}
 const colliders=(x,z)=>cg.get(Math.floor(x/CC)+','+Math.floor(z/CC));
 const occupied=new Map();
 function claim(x,z,r){const k=Math.floor(x/r)+','+Math.floor(z/r);if(occupied.has(r+':'+k))return false;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const o=occupied.get(r+':'+(Math.floor(x/r)+i)+','+(Math.floor(z/r)+j));if(o&&Math.hypot(o[0]-x,o[1]-z)<r)return false}occupied.set(r+':'+k,[x,z]);return true}

 /* ---------- land cover ---------- */
 const landTint={parking:0x6c6b6e,water:0x5d8791,park:0x71855f,pitch:0x76906a,grass:0x82916f,scrub:0x66794f,wood:0x5c7150,playground:0xb39b78,flowerbed:0x8c7a5d,plaza:0xb3a892};
 const woods=[];
 for(const area of data.land||[]){const pts=ring(area.points);if(pts.length<3)continue;
  const park=area.kind==='parking',y=park?.004:area.kind==='plaza'?.014:-.018;
  try{fillPoly(park?asphalt:solid,pts,y,landTint[area.kind]||0x738166)}catch(e){continue}
  if(area.kind==='wood'||area.kind==='scrub')woods.push(pts);
  if(park){const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
   for(let z=z0+3;z<z1-6;z+=17)for(let x=x0+2;x<x1-2;x+=3.1)if(inside(x,z,pts)&&inside(x,z+5.2,pts))quad(paint,[x,.012,z],[x+.1,.012,z],[x+.1,.012,z+5.2],[x,.012,z+5.2],0xb2afa2)}}
 const lineSeg=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return len<.3?null:{a,b,dx,dz,len}};
 for(const [kind,lines] of [['rail',data.rails||[]],['water',data.water||[]]])for(const line of lines)for(let i=1;i<line.length;i++){const s=lineSeg(line[i-1],line[i]);if(!s)continue;
  if(kind==='rail'){strip(s,3.2,.07,0x6b655b);for(const off of [-.72,.72])strip(s,.11,.15,0x8f8a86,solid,0,s.len,off);for(let t=.4;t<s.len;t+=1.3)strip(s,2.5,.09,0x5a514c,solid,t,Math.min(s.len,t+.23))}
  else{strip(s,5,-.007,0x4f6765);strip(s,3.8,-.004,0x5d848c)}}
 for(const p of data.paths||[])for(let i=1;i<p.points.length;i++){const s=lineSeg(p.points[i-1],p.points[i]);if(!s)continue;
  if(p.kind==='drive')strip(s,5.6,.022,0x56595f,asphalt);else strip(s,p.kind==='steps'?2.4:1.9,.018,p.kind==='steps'?0xa39a8a:0xb9ad9a)}

 /* ---------- streets ---------- */
 const joints=new Map(),jkey=v=>Math.round(v[0])+','+Math.round(v[1]);
 for(const road of data.roads){if(/footway|cycleway|steps|pedestrian|path|railway/i.test(road.kind))continue;
  const w=roadWidth(road);for(let i=1;i<road.points.length;i++){const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.35)continue;
   const s={a,b,dx,dz,len,w,name:road.name||'Access road',road};segments.push(s);index(grid,s,Math.min(a[0],b[0])-25,Math.min(a[1],b[1])-25,Math.max(a[0],b[0])+25,Math.max(a[1],b[1])+25);
   if(w>7){strip(s,w+4.3,.012,0xb8ab97);strip(s,w+.45,.035,0x918c88)}strip(s,w,.055,0x4c5058,asphalt);
   for(const v of [a,b]){const k=jkey(v);let j=joints.get(k);if(!j)joints.set(k,j={x:v[0],z:v[1],w,ss:[]});j.w=Math.max(j.w,w);j.ss.push(s)}}}
 for(const j of joints.values()){if(j.w>7)disc(solid,j.x,j.z,j.w/2+2.1,.02,0xb8ab97);disc(asphalt,j.x,j.z,j.w/2,.06,0x4c5058)}
 for(const s of segments){const pad=7;
  if(s.road.oneway){for(let t=4;t<s.len-4;t+=13)strip(s,.13,.088,0xd9d5c9,paint,t,Math.min(t+4,s.len-4));strip(s,.11,.088,0xcfac62,paint,0,s.len,(s.w/2-.33)*(s.road.oneway||1))}
  else if(s.w>=11){for(const off of [-.19,.19])strip(s,.105,.08,0xe4b663,paint,Math.min(pad,s.len/2),Math.max(s.len-pad,s.len/2),off);
   if(s.w>=15)for(const off of [-s.w/4,s.w/4])for(let t=pad;t<s.len-pad;t+=12)strip(s,.13,.085,0xcec6b3,paint,t,Math.min(t+4,s.len-pad),off)}
  else if(s.w>8)for(let t=pad;t<s.len-pad;t+=12)strip(s,.13,.08,0xe0b165,paint,t,Math.min(t+3,s.len-pad))}
 function nearest(x,z){const candidates=grid.get(key(x,z))||segments;let best=null;for(const s of candidates){const q=project(x,z,s);if(!best||q.dist<best.dist)best=q}return best}
 const onRoad=(x,z,m=0)=>{const q=nearest(x,z);return !!q&&q.dist<q.seg.w/2+m};
 function blocked(x,z){const arr=buildGrid.get(key(x,z));if(!arr)return false;for(const b of arr)if(x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ&&inside(x,z,b.pts))return true;return false}
 /* Marked crossings from the survey. */
 for(const c of data.crossings||[]){const q=nearest(c[0],c[1]);if(!q||q.dist>3||q.seg.w<7)continue;const s=q.seg,t=q.t*s.len;for(let k=-s.w/2+.6;k<s.w/2-.3;k+=1.25)strip(s,.6,.092,0xd8d2bf,paint,t-1.5,t+1.5,k)}

 /* ---------- façade textures (with a matching night-time window layer) ---------- */
 const facadeMats=[];
 function facade(o){const W=1024,H=512,cn=document.createElement('canvas'),en=document.createElement('canvas');cn.width=en.width=W;cn.height=en.height=H;const c=cn.getContext('2d'),e=en.getContext('2d');
  c.fillStyle=o.base;c.fillRect(0,0,W,H);e.fillStyle='#000';e.fillRect(0,0,W,H);
  if(o.brick){c.lineWidth=1;c.strokeStyle='rgba(40,30,40,.3)';for(let y=0;y<H;y+=6){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();for(let x=(y%12?0:9);x<W;x+=18){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+6);c.stroke()}}}
  if(o.siding){c.strokeStyle='rgba(0,0,0,.13)';for(let y=0;y<H;y+=5){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}}
  for(let i=0;i<900;i++){c.fillStyle='rgba('+(rand()>.5?'255,255,255':'0,0,0')+','+(rand()*.05)+')';c.fillRect(rand()*W,rand()*H,2+rand()*6,2+rand()*5)}
  const glass=['#5d7a86','#49616f','#6e8b93','#3d5463','#7f9aa0','#55707e'],warm=['#ffd38a','#ffe2ad','#ffc777','#fff0cf','#bfe3ff','#ffb765'];
  for(let row=0;row<8;row++){const y=row*64;if(o.band){c.fillStyle=o.band;c.fillRect(0,y+60,W,4)}
   for(let col=0;col<16;col++){if(o.ribbon){const x=col*64;c.fillStyle='#39505c';c.fillRect(x,y+12,64,34);c.fillStyle=glass[Math.floor(rand()*6)];c.fillRect(x+2,y+14,60,30);if(rand()<o.lit){e.fillStyle=warm[Math.floor(rand()*6)];e.globalAlpha=.55+rand()*.45;e.fillRect(x+2,y+14,60,30);e.globalAlpha=1}continue}
    if(o.curtain){const x=col*64;c.fillStyle=glass[Math.floor(rand()*6)];c.fillRect(x+1,y+1,62,62);c.fillStyle='#2f434d';c.fillRect(x,y,64,2);c.fillRect(x,y,2,64);if(rand()<o.lit){e.fillStyle=warm[Math.floor(rand()*6)];e.globalAlpha=.35+rand()*.6;e.fillRect(x+2,y+2,60,60);e.globalAlpha=1}continue}
    if(o.skip&&rand()<o.skip)continue;const w=o.win[0],h=o.win[1],x=col*64+(64-w)/2,yy=y+(54-h)/2+2;
    c.fillStyle=o.frame||'#453f44';c.fillRect(x-3,yy-3,w+6,h+6);c.fillStyle=glass[Math.floor(rand()*6)];c.fillRect(x,yy,w,h);c.fillStyle=o.mull||'#6d625e';c.fillRect(x+w/2-1,yy,2,h);c.fillRect(x,yy+h*.42,w,2);c.fillStyle=o.sill||'#c5b09a';c.fillRect(x-4,yy+h+3,w+8,3);
    if(rand()<o.lit){e.fillStyle=warm[Math.floor(rand()*6)];e.globalAlpha=.5+rand()*.5;e.fillRect(x,yy,w,h);e.globalAlpha=1;if(rand()<.4){e.fillStyle='#000';e.globalAlpha=.45;e.fillRect(x,yy,w,h*(.2+rand()*.4));e.globalAlpha=1}}}}
  const map=new T.CanvasTexture(cn),em=new T.CanvasTexture(en);for(const t of [map,em]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso}
  const m=new T.MeshLambertMaterial({map,emissiveMap:em,emissive:0xffffff,emissiveIntensity:0,side:T.DoubleSide,vertexColors:true});m.userData.glow=o.glow||1;facadeMats.push(m);return m}
 function shopfront(awning){const W=1024,H=128,cn=document.createElement('canvas'),en=document.createElement('canvas');cn.width=en.width=W;cn.height=en.height=H;const c=cn.getContext('2d'),e=en.getContext('2d');
  c.fillStyle='#4a4446';c.fillRect(0,0,W,H);e.fillStyle='#000';e.fillRect(0,0,W,H);
  for(let b=0;b<4;b++){const x=b*256;c.fillStyle='#2e2a2e';c.fillRect(x+8,30,240,90);const lit=rand()<.75;
   const pane=(px,pw,door)=>{c.fillStyle=door?'#40565f':'#587482';c.fillRect(px,door?36:38,pw,door?84:62);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(px+4,42,pw*.3,50);if(lit){e.fillStyle=door?'#ffdca0':'#ffe9c0';e.globalAlpha=door?.5:.85;e.fillRect(px,door?36:38,pw,door?84:62);e.globalAlpha=1}};
   if(b%2){pane(x+14,96);pane(x+116,42,true);pane(x+164,78)}else{pane(x+14,110);pane(x+130,112)}
   c.fillStyle=awning[b%awning.length];c.fillRect(x+4,6,248,26);c.fillStyle='rgba(0,0,0,.18)';for(let k=0;k<248;k+=22)c.fillRect(x+4+k,6,11,26);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+4,30,248,3);c.fillStyle='#6b6360';c.fillRect(x,0,6,H)}
  c.fillStyle='#5b5556';c.fillRect(0,118,W,10);
  const map=new T.CanvasTexture(cn),em=new T.CanvasTexture(en);for(const t of [map,em]){t.wrapS=T.RepeatWrapping;t.anisotropy=aniso}
  const m=new T.MeshLambertMaterial({map,emissiveMap:em,emissive:0xffffff,emissiveIntensity:0,side:T.DoubleSide,vertexColors:true});m.userData.glow=.7;facadeMats.push(m);return m}
 const F={brick:[facade({base:'#8f6455',brick:true,win:[30,40],lit:.3,band:'#5a4b48'}),facade({base:'#9a8471',brick:true,win:[32,38],lit:.28,band:'#6a5c52'}),facade({base:'#74605f',brick:true,win:[28,42],lit:.33,sill:'#b8a894'}),facade({base:'#a2573f',brick:true,win:[34,36],lit:.25,band:'#d3c3a8',sill:'#d9cbb2'})],
  office:[facade({base:'#b2a495',ribbon:true,lit:.38,band:'#8f8377'}),facade({base:'#8d9596',ribbon:true,lit:.42,band:'#6f7778'}),facade({base:'#c4b8a4',win:[44,40],lit:.36,frame:'#5a5754',band:'#a19683'})],
  home:[facade({base:'#8c9a99',siding:true,win:[22,32],lit:.22,skip:.45,frame:'#eee8dc',sill:'#eee8dc'}),facade({base:'#b9a184',siding:true,win:[22,32],lit:.2,skip:.45,frame:'#f1ead8',sill:'#f1ead8'}),facade({base:'#a9a797',siding:true,win:[24,30],lit:.25,skip:.5,frame:'#544c48'}),facade({base:'#93705f',siding:true,win:[22,32],lit:.2,skip:.45,frame:'#eadfcd'}),facade({base:'#c9c2b0',siding:true,win:[22,34],lit:.22,skip:.4,frame:'#5d6a70'})],
  plain:[facade({base:'#8b8d8a',siding:true,win:[20,14],lit:.08,skip:.8}),facade({base:'#a39683',win:[20,14],lit:.08,skip:.85})],
  stone:facade({base:'#d2c1a4',ribbon:true,lit:.5,band:'#bcab8e'}),stoneWin:facade({base:'#cdbb9f',win:[34,46],lit:.42,frame:'#8c7f6c',band:'#b5a58a',sill:'#e0d2b6'}),
  glass:facade({base:'#3b535d',curtain:true,lit:.5,glow:.8}),church:facade({base:'#a9a08e',brick:true,win:[18,46],lit:.3,skip:.35,frame:'#4a4038',mull:'#7b5f3a'})};
 const shops=[shopfront(['#7a3b34','#2f5a55','#7a3b34','#c9a558']),shopfront(['#33475e','#33475e','#8a6a3c','#5c3d52']),shopfront(['#3f5d43','#b3563b','#3f5d43','#35506b'])];

 /* ---------- signage ---------- */
 const labelMats=new Map();
 function label(txt,bg,fg,ratio=6,border){const k=txt+bg+fg+ratio;let m=labelMats.get(k);if(m)return m;const c=document.createElement('canvas');c.height=128;c.width=Math.min(2048,Math.round(128*ratio));const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,128);if(border){g.strokeStyle=border;g.lineWidth=6;g.strokeRect(5,5,c.width-10,118)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold 78px "Arial Narrow",Arial,sans-serif';g.fillText(txt,c.width/2,68,c.width-36);const t=new T.CanvasTexture(c);t.anisotropy=aniso;m=new T.MeshBasicMaterial({map:t});labelMats.set(k,m);return m}
 const plane=new T.PlaneGeometry(1,1);
 function board(parent,mat,x,y,z,w,h,ry,both){const m=new T.Mesh(plane,mat);m.scale.set(w,h,1);m.position.set(x,y,z);m.rotation.y=ry;parent.add(m);if(both){const b=new T.Mesh(plane,mat);b.scale.set(w,h,1);b.position.set(x,y,z);b.rotation.y=ry+Math.PI;parent.add(b)}return m}
 const signTones=[['#23343b','#f4e9cf'],['#5a2d2a','#f6e6c8'],['#f0e8d6','#2b2f33'],['#2d4a3b','#f3ecd9'],['#1f2a44','#f2d58e']];

 /* ---------- buildings ---------- */
 const lmInfo=n=>/courthouse/i.test(n)?{h:36,style:'court',title:'JOHNSON COUNTY COURTHOUSE'}:/downtown.*library|library/i.test(n)&&/olathe/i.test(n)?{h:11,style:'lib',title:'DOWNTOWN LIBRARY'}:/city hall/i.test(n)?{h:13.5,style:'hall',title:'OLATHE CITY HALL'}:/county administration/i.test(n)?{h:21,style:'admin',title:'JOHNSON COUNTY ADMINISTRATION'}:null;
 const roofTints=[0x79767b,0x8a8280,0xaaa396,0x6f6b68],homeRoofs=[0x5e5a61,0x6b5a50,0x4f5559,0x74675c,0x595049];
 const centre=(x,z)=>Math.hypot(x-60,z+200);
 for(const b of data.buildings){const pts=ring(b.points||[]);if(pts.length<3)continue;
  const xs=pts.map(v=>v[0]),zs=pts.map(v=>v[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs),w=maxX-minX,d=maxZ-minZ,x=(minX+maxX)/2,z=(minZ+maxZ)/2;if(w<1||d<1)continue;
  const bd={pts,minX,maxX,minZ,maxZ,name:b.name||''};index(buildGrid,bd,minX,minZ,maxX,maxZ);polys.push(bd);
  const A=polyArea(pts),o=obbOf(pts),name=b.name||'',kind=b.kind||'yes',lm=lmInfo(name),core=centre(x,z);
  const home=!lm&&(/house|detached|residential|garage|shed|cabin|hut/.test(kind)||(kind==='yes'&&!name&&A<230&&core>330));
  const church=/church|chapel|gurdwara|baptist|buddhist/i.test(kind+name)||b.use==='place_of_worship',plainKind=/warehouse|industrial|storage|garage|roof|shed/.test(kind);
  let floors=b.levels||(home?1+(rand()<.35?1:0):A>1800?2+Math.floor(rand()*2):core<260?1+Math.floor(rand()*3):1+Math.floor(rand()*2));
  let h=lm?lm.h:b.height?Math.max(3,b.height):floors*3.3+(home?.3:.9);if(church&&!b.height)h=Math.max(h,7.5);
  const shopBand=!lm&&!home&&!church&&!plainKind&&!/school|prison|dormitory/.test(kind)&&core<420&&h>4.2&&A>90;
  const mat=lm?(lm.style==='lib'?F.brick[3]:lm.style==='admin'?F.office[1]:lm.style==='hall'?F.stoneWin:F.stone):church?F.church:home?F.home[Math.floor(rand()*F.home.length)]:plainKind?F.plain[Math.floor(rand()*2)]:(A>900&&rand()<.6)?F.office[Math.floor(rand()*3)]:F.brick[Math.floor(rand()*4)];
  const shop=shops[Math.floor(rand()*3)],roof=home?homeRoofs[Math.floor(rand()*5)]:roofTints[Math.floor(rand()*4)],trim=lm?0xcbb994:home?0xe6dfd0:0xb9afa0;
  let signEdge=null;
  for(let i=0;i<pts.length;i++){const a=pts[i],c=pts[(i+1)%pts.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<.05)continue;addWall(a[0],a[1],c[0],c[1]);
   const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;let nx=(c[1]-a[1])/len,nz=-(c[0]-a[0])/len;if(inside(mx+nx*.4,mz+nz*.4,pts)){nx=-nx;nz=-nz}
   const u0=Math.floor(rand()*16)/16,u1=u0+len/48;let wallMat=mat,y0=0;
   if(lm&&(lm.style==='court'||lm.style==='lib')&&nz>.75&&len>9)wallMat=F.glass;
   if(shopBand&&len>4.5){const q=nearest(mx,mz),faces=q&&q.dist<32&&((q.x-mx)*nx+(q.z-mz)*nz)>0;if(faces){y0=3.6;const s0=Math.floor(rand()*4)/4;quad(shop,[a[0],0,a[1]],[c[0],0,c[1]],[c[0],y0,c[1]],[a[0],y0,a[1]],0xffffff,[s0,0,s0+len/24,0,s0+len/24,1,s0,1])}}
   if(len<2.2&&!lm)quad(architecture,[a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],h,c[1]],[a[0],h,a[1]],home?0xb3ab9c:0x8b7d74);
   else quad(wallMat,[a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],h,c[1]],[a[0],h,a[1]],0xffffff,[u0,0,u1,0,u1,(h-y0)/26.4,u0,(h-y0)/26.4]);
   if(!home)quad(architecture,[a[0]+nx*.06,h-.3,a[1]+nz*.06],[c[0]+nx*.06,h-.3,c[1]+nz*.06],[c[0]+nx*.06,h+.35,c[1]+nz*.06],[a[0]+nx*.06,h+.35,a[1]+nz*.06],trim);
   if((name||lm)&&len>5){const q=nearest(mx,mz);if(q){const facing=((q.x-mx)*nx+(q.z-mz)*nz)>0,score=(facing?0:60)+q.dist-Math.min(len,26)*1.2-(lm&&nz>.7?40:0);if(!signEdge||score<signEdge.score)signEdge={score,mx,mz,nx,nz,len}}}}
  /* roofs */
  const gable=home&&o&&A/o.area>.72&&pts.length<=12&&o.hw>1.6;
  if(gable){const rh=Math.min(2.7,o.hw*.62),e=.35,ux=o.ux,uz=o.uz,vx=-o.uz,vz=o.ux,L=o.hl+e,Wd=o.hw+e,P=(a,c,y)=>[o.cx+ux*a+vx*c,y,o.cz+uz*a+vz*c];
   quad(architecture,P(-L,-Wd,h-.05),P(L,-Wd,h-.05),P(L,0,h+rh),P(-L,0,h+rh),roof);quad(architecture,P(-L,Wd,h-.05),P(L,Wd,h-.05),P(L,0,h+rh),P(-L,0,h+rh),roof);
   for(const s of [-1,1])tri(architecture,P(s*o.hl,-o.hw,h),P(s*o.hl,o.hw,h),P(s*o.hl,0,h+rh*.96),0xd8d0c0);
   if(rand()<.5)box(o.cx+ux*o.hl*.4+vx*o.hw*.3,h+rh*.75,o.cz+uz*o.hl*.4+vz*o.hw*.3,.6,1.5,.6,0x7b5a4c,Math.atan2(ux,uz))}
  else{try{fillPoly(architecture,pts,h,roof)}catch(e){}
   if(home&&pts.length<=8){const mid=[x,h+Math.min(2.2,Math.min(w,d)*.16),z];for(let i=0;i<pts.length;i++)tri(architecture,[pts[i][0],h,pts[i][1]],[pts[(i+1)%pts.length][0],h,pts[(i+1)%pts.length][1]],mid,roof)}
   else if(!home&&o&&A>160){const n=Math.min(5,1+Math.floor(A/500));for(let k=0;k<n;k++){const px=o.cx+o.ux*(rand()-.5)*o.hl*1.3-o.uz*(rand()-.5)*o.hw*1.2,pz=o.cz+o.uz*(rand()-.5)*o.hl*1.3+o.ux*(rand()-.5)*o.hw*1.2;if(!inside(px,pz,pts))continue;const yaw=Math.atan2(o.ux,o.uz);box(px,h+.55,pz,2.2+rand()*1.4,1.1,1.8,0x8b8f92,yaw);box(px,h+1.14,pz,1.4,.1,1.4,0x5c6064,yaw)}}}
  if(church&&o&&A>180){const sx=o.cx+o.ux*(o.hl-2.2),sz=o.cz+o.uz*(o.hl-2.2),yaw=Math.atan2(o.ux,o.uz);box(sx,(h+5)/2,sz,3.4,h+5,3.4,0xb5ab98,yaw);instance(cone,sx,h+5+3.2,sz,2.9,6.4,2.9,0x4f5559,yaw+Math.PI/4);box(sx,h+12.2,sz,.12,1.5,.12,0xd9cfae,yaw);box(sx,h+12.5,sz,.7,.12,.12,0xd9cfae,yaw)}
  if(lm&&lm.style==='court'&&o){box(o.cx,h+1.6,o.cz,o.hl*1.1,3.2,o.hw*.9,0xbfb399,Math.atan2(-o.uz,o.ux)+Math.PI/2);}
  /* name boards */
  if(signEdge&&(lm||name.length<=44)){const e=signEdge,txt=lm?lm.title:name.toUpperCase(),tone=lm?['#e9dfc6','#2c3234']:signTones[Math.floor(rand()*signTones.length)],sh=lm?1.5:.85,sw=Math.min(e.len*.86,sh*(1.6+txt.length*.5)),ratio=Math.max(2,sw/sh);
   const yy=lm?5.6:Math.max(2.4,Math.min(h-.75,shopBand?4.15:3.3));board(scene,label(txt,tone[0],tone[1],ratio,lm?null:tone[1]),e.mx+e.nx*.14,yy,e.mz+e.nz*.14,sw,sh,Math.atan2(e.nx,e.nz))}
 }

 /* ---------- barriers ---------- */
 for(const br of data.barriers||[])for(let i=1;i<br.points.length;i++){const a=br.points[i-1],c=br.points[i],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);if(len<.4)continue;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(onRoad(mx,mz,.8)||onRoad(a[0],a[1],.4)||onRoad(c[0],c[1],.4))continue;
  const yaw=Math.atan2(dx,dz);if(br.kind==='hedge')box(mx,.6,mz,.9,1.2,len,0x55693f,yaw);else if(br.kind==='fence'){box(mx,1.05,mz,.07,.1,len,0x6c6258,yaw);box(mx,.55,mz,.05,.9,len,0x857b6d,yaw)}else box(mx,.45,mz,.38,.9,len,0x9c9484,yaw);
  addWall(a[0],a[1],c[0],c[1])}

 /* ---------- street furniture ---------- */
 const knockables=[],lamps=[],signals=[],stops=[],jets=[];
 const free=(x,z,m=.5)=>!blocked(x,z)&&!onRoad(x,z,m);
 function tree(x,z,h){box(x,h*.25,z,.36,h*.5,.36,0x5f4d43);const col=[0x5d7156,0x647657,0x7a7a4e,0x596e60,0x6f7f52,0x4f6a4d][Math.floor(rand()*6)];instance(treeGeo,x,h*.7,z,h*.38,h*.42,h*.34,col,rand()*6,.22,0,'leaf');instance(ico,x+h*.17,h*.87,z-.3,h*.24,h*.26,h*.23,col,rand()*6,0,0,'leaf');addPost(x,z,.3)}
 function lamp(x,z){let q=nearest(x,z);if(!q||q.dist>26)return;let dx=q.x-x,dz=q.z-z,l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const want=q.seg.w/2+.85;if(q.dist<want){x=q.x-dx*want;z=q.z-dz*want}
  if(blocked(x,z)||!claim(x,z,16))return;const other=nearest(x,z);if(other.dist<other.seg.w/2+.3)return;
  const yaw=Math.atan2(dx,dz);box(x,3.55,z,.17,7.1,.17,0x3f4447);box(x,.22,z,.36,.44,.36,0x35393c);box(x+dx*.95,7.02,z+dz*.95,.11,.11,2,0x3f4447,yaw);box(x+dx*1.9,6.93,z+dz*1.9,.46,.14,.86,0xffffff,yaw,'lamp');
  lamps.push({x:x+dx*1.9,z:z+dz*1.9,y:6.8});addPost(x,z,.2)}
 function knockable(x,z,r,build){const g=new T.Group();g.position.set(x,0,z);build(g);scene.add(g);const k={g,fall:0,ang:0,ax:1,az:0,base:g.quaternion.clone()};k.post=addPost(x,z,r,{knock:k});knockables.push(k);return k}
 const postGeo=new T.BoxGeometry(.07,1,.07),postMat=new T.MeshLambertMaterial({color:0x6f7673});
 function pole(g,h){const m=new T.Mesh(postGeo,postMat);m.scale.y=h;m.position.y=h/2;m.castShadow=true;g.add(m)}
 const stopTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;g.lineTo(Math.cos(a)*63,Math.sin(a)*63)}g.fill();g.fillStyle='#b8261f';g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;g.lineTo(Math.cos(a)*56,Math.sin(a)*56)}g.fill();g.fillStyle='#fff';g.font='bold 40px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',0,3);return new T.CanvasTexture(c)})();
 const octGeo=new T.CircleGeometry(.4,8,TAU/16),stopMat=new T.MeshBasicMaterial({map:stopTex}),backMat=new T.MeshLambertMaterial({color:0x8d9291});
 const right=(dx,dz)=>[-dz,dx];
 function multiJoint(x,z,maxd){let best=null,bd=maxd;for(const j of joints.values()){if(j.ss.length<3)continue;const d=Math.hypot(j.x-x,j.z-z);if(d<bd){bd=d;best=j}}return best}
 /* real props */
 const realTrees=[];
 for(const p of data.props||[]){const {x,z,t}=p;
  if(t==='tree'){if(free(x,z,.7)){tree(x,z,5.2+rand()*4.6);realTrees.push(p);claim(x,z,9)}}
  else if(t==='lamp')lamp(x,z);
  else if(t==='hydrant'){if(!free(x,z,.3))continue;const k=knockable(x,z,.24,g=>{for(const [y,w,h] of [[.3,.26,.6],[.66,.2,.14],[.42,.4,.12]]){const m=new T.Mesh(cube,hydMat);m.scale.set(w,h,y===.42?.14:w);m.position.y=y;g.add(m)}});k.hydrant=true}
  else if(t==='bench'){if(!free(x,z,.4))continue;const q=nearest(x,z),yaw=Math.atan2(q.x-x,q.z-z);box(x,.42,z,1.6,.08,.5,0x7b5f45,yaw+Math.PI/2);box(x-Math.sin(yaw)*.24,.72,z-Math.cos(yaw)*.24,1.6,.5,.07,0x7b5f45,yaw+Math.PI/2);box(x,.2,z,1.3,.4,.08,0x3d4144,yaw+Math.PI/2);addPost(x,z,.55)}
  else if(t==='flag'){if(blocked(x,z))continue;box(x,4.5,z,.12,9,.12,0xb9bcbd);instance(ico,x,9.1,z,.14,.14,.14,0xd9c27a);flags.push([x,z]);addPost(x,z,.14)}
  else if(t==='bollard'){if(onRoad(x,z,-.5))continue;box(x,.48,z,.22,.96,.22,0x4a4e52);box(x,.86,z,.24,.08,.24,0xd8c36a);addPost(x,z,.16)}
  else if(t==='bin'){if(!free(x,z,.3))continue;knockable(x,z,.3,g=>{const m=new T.Mesh(cube,binMat);m.scale.set(.5,.9,.5);m.position.y=.45;m.castShadow=true;g.add(m)})}
  else if(t==='cabinet'){if(!free(x,z,.3))continue;box(x,.65,z,.9,1.3,.5,0x7d8a80);addPost(x,z,.5)}
  else if(t==='fountain'){disc(solid,x,z,2.6,.3,0x9aa3a0);disc(solid,x,z,2.2,.36,0x6d9aa6);box(x,.75,z,.5,1.5,.5,0xa9a79c);addPost(x,z,2.6)}
  else if(t==='bus'){if(blocked(x,z))continue;let q=nearest(x,z),dx=x-q.x,dz=z-q.z,l=Math.hypot(dx,dz)||1,px=q.x+dx/l*(q.seg.w/2+1.1),pz=q.z+dz/l*(q.seg.w/2+1.1);if(blocked(px,pz))continue;knockable(px,pz,.1,g=>{pole(g,2.7);board(g,label('BUS','#2a5f8f','#ffffff',1.6),0,2.4,0,.5,.32,Math.atan2(dx,dz)+Math.PI/2,true)})}
  else if(t==='stop'){const q=nearest(x,z),j=multiJoint(x,z,45);if(!q||!j)continue;let dx=j.x-x,dz=j.z-z,l=Math.hypot(dx,dz);if(l<1)continue;dx/=l;dz/=l;const r=right(dx,dz),px=q.x+r[0]*(q.seg.w/2+1.2),pz=q.z+r[1]*(q.seg.w/2+1.2);if(blocked(px,pz)||onRoad(px,pz,.3))continue;
   knockable(px,pz,.1,g=>{pole(g,2.5);const f=new T.Mesh(octGeo,stopMat);f.position.set(-dx*.045,2.3,-dz*.045);f.rotation.y=Math.atan2(-dx,-dz);g.add(f);const bk=new T.Mesh(octGeo,backMat);bk.position.set(dx*.045,2.3,dz*.045);bk.rotation.y=Math.atan2(dx,dz);g.add(bk)});
   const s=q.seg,tt=q.t*s.len,side=((s.dx*dx+s.dz*dz)>0?-1:1);strip(s,.45,.093,0xd8d2bf,paint,tt-.22,tt+.22,side*s.w/4);stops.push({x:q.x,z:q.z,dx,dz,j})}
  else if(t==='railx'){const q=nearest(x,z);if(!q||q.dist>4)continue;const s=q.seg,ux=s.dx/s.len,uz=s.dz/s.len;for(const sd of [-1,1]){const px=q.x+uz*sd*(s.w/2+1.3)+ux*sd*3.5,pz=q.z-ux*sd*(s.w/2+1.3)+uz*sd*3.5;if(blocked(px,pz))continue;
    knockable(px,pz,.12,g=>{pole(g,3.4);for(const a of [.62,-.62]){const m=new T.Mesh(cube,xMat);m.scale.set(1.5,.2,.04);m.position.y=3.1;m.rotation.set(0,Math.atan2(ux,uz),0);m.rotateZ(a);g.add(m)}})}}}
 /* signals: surveyed junctions get mast arms; each approach has heads facing its traffic */
 const sigLights=[],sigJoints=new Set();
 for(const p of (data.props||[]).filter(p=>p.t==='signal')){const j=multiJoint(p.x,p.z,32);if(j)sigJoints.add(j)}
 let sigN=0;for(const j of sigJoints){const main=j.ss.reduce((a,b)=>a.w>b.w?a:b),ax=main.dx/main.len,az=main.dz/main.len,sig={x:j.x,z:j.z,r:j.w/2+2.2,ax,az,off:(sigN++*7.3)%26,state:['r','r'],lights:[]};signals.push(sig);j.signal=sig;
  for(const s of j.ss){if(s.w<7||s.len<4)continue;const atA=jkey(s.a)===jkey([j.x,j.z]);if(s.road.oneway&&((atA&&s.road.oneway===1)||(!atA&&s.road.oneway===-1)))continue;
   const ux=(atA?1:-1)*s.dx/s.len,uz=(atA?1:-1)*s.dz/s.len,dx=-ux,dz=-uz,r=right(dx,dz),R=sig.r,group=Math.abs(dx*ax+dz*az)>.707?0:1;
   let px,pz,extra=-1;for(const e of [0,2.5,5,8,11.5]){px=j.x+dx*R+r[0]*(s.w/2+1.4+e);pz=j.z+dz*R+r[1]*(s.w/2+1.4+e);if(!blocked(px,pz)&&!onRoad(px,pz,.5)){extra=e;break}}if(extra<0)continue;
   const lats=s.road.oneway?[0]:s.w>=15?[s.w/4,s.w/10]:[s.w/4],reach=s.w/2+1.4+extra-Math.min(...lats)+.6,yawArm=Math.atan2(-r[0],-r[1]),yaw=Math.atan2(dx,dz);
   box(px,3.4,pz,.24,6.8,.24,0x474c4f);box(px,.25,pz,.5,.5,.5,0x3a3e41);box(px-r[0]*reach/2,6.55,pz-r[1]*reach/2,.15,.15,reach,0x474c4f,yawArm);addPost(px,pz,.26);
   for(const lat of lats){const hx=j.x+dx*R+r[0]*lat,hz=j.z+dz*R+r[1]*lat;box(hx,5.85,hz,.44,1.26,.34,0x2b2a26,yaw);[6.24,5.85,5.46].forEach((y,ci)=>{temp.position.set(hx-dx*.19,y,hz-dz*.19);temp.rotation.set(0,yaw,0);temp.scale.set(.26,.26,.05);temp.updateMatrix();sigLights.push({m:temp.matrix.clone(),sig,group,ci})})}
   const tt=atA?R+.6:s.len-R-.6,side=atA?1:-1;if(s.len>R*2+4)strip(s,.5,.093,0xd8d2bf,paint,tt-.25,tt+.25,s.road.oneway?0:side*s.w/4-(side*0))}}
 /* street-name blades at named junctions */
 let blades=0;for(const j of joints.values()){if(j.ss.length<3||blades>150)continue;const real=s=>s.name&&!/^(Access road|Alley)$/.test(s.name);const a=j.ss.filter(real).reduce((m,s)=>!m||s.w>m.w?s:m,null);if(!a)continue;const b=j.ss.find(s=>real(s)&&s.name!==a.name);if(!b)continue;
  const out=s=>{const atA=jkey(s.a)===jkey([j.x,j.z]),k=(atA?1:-1)/s.len;return [s.dx*k,s.dz*k]},ua=out(a),ub=out(b);let px=j.x+ua[0]*(b.w/2+1.7)+ub[0]*(a.w/2+1.7),pz=j.z+ua[1]*(b.w/2+1.7)+ub[1]*(a.w/2+1.7);
  if(!free(px,pz,.5)){px=j.x-ua[0]*(b.w/2+1.7)+ub[0]*(a.w/2+1.7);pz=j.z-ua[1]*(b.w/2+1.7)+ub[1]*(a.w/2+1.7);if(!free(px,pz,.5))continue}if(!claim(px,pz,7))continue;blades++;
  const short=n=>n.replace(/^(North|South|East|West) /i,m=>m[0]+' ').replace(/ Street$/i,' St').replace(/ Avenue$/i,' Ave').replace(/ Drive$/i,' Dr').replace(/ Road$/i,' Rd').replace(/ Boulevard$/i,' Blvd');
  knockable(px,pz,.1,g=>{pole(g,3.3);board(g,label(short(a.name),'#1f5c43','#ffffff',5.2,'#ffffff'),0,3.14,0,1.55,.3,Math.atan2(ua[0],ua[1])+Math.PI/2,true);board(g,label(short(b.name),'#1f5c43','#ffffff',5.2,'#ffffff'),0,2.8,0,1.55,.3,Math.atan2(ub[0],ub[1])+Math.PI/2,true)})}
 /* fill-in lamps and trees where the survey is silent */
 for(const s of segments){if(s.len<14||s.w<7.5)continue;const ux=s.dx/s.len,uz=s.dz/s.len,nx=uz,nz=-ux;
  for(let i=12,n=0;i<s.len-8;i+=44,n++){const side=s.road.oneway?-s.road.oneway:n%2?1:-1;lamp(s.a[0]+ux*i+nx*(s.w/2+.9)*side,s.a[1]+uz*i+nz*(s.w/2+.9)*side)}
  for(let i=8+rand()*12;i<s.len-5;i+=22+rand()*20){const side=rand()>.5?1:-1,off=s.w/2+4+rand()*3,x=s.a[0]+ux*i+nx*off*side,z=s.a[1]+uz*i+nz*off*side;if(free(x,z,1.8)&&claim(x,z,9))tree(x,z,5.4+rand()*4)}}
 for(const pts of woods){const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),n=Math.min(26,Math.floor(polyArea(pts)/70));for(let k=0;k<n;k++){const x=x0+rand()*(x1-x0),z=z0+rand()*(z1-z0);if(inside(x,z,pts)&&free(x,z,1.5)&&claim(x,z,9))tree(x,z,5+rand()*5)}}

 /* ---------- build meshes ---------- */
 for(const [mat,b] of batches){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.computeVertexNormals();const mesh=new T.Mesh(g,mat);const flatMat=mat===solid||mat===unlit||mat===paint||mat===asphalt;mesh.castShadow=!flatMat;mesh.receiveShadow=true;scene.add(mesh)}
 for(const {geo,mat,list} of inst.values()){const mesh=new T.InstancedMesh(geo,instMats[mat],list.length);list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tmpColor.set(color))});mesh.frustumCulled=false;mesh.castShadow=mat!=='lamp'&&mat!=='unlit';mesh.receiveShadow=mat==='solid'||mat==='leaf';scene.add(mesh)}
 /* lamp light pools */
 const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,214,150,.95)');r.addColorStop(.35,'rgba(255,196,120,.42)');r.addColorStop(1,'rgba(255,180,100,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
 const poolMat=new T.MeshBasicMaterial({map:glowTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2});
 const flat=new T.PlaneGeometry(1,1);flat.rotateX(-Math.PI/2);
 const pools=new T.InstancedMesh(flat,poolMat,Math.max(1,lamps.length));lamps.forEach((l,i)=>{temp.position.set(l.x,.11,l.z);temp.rotation.set(0,0,0);temp.scale.set(19,1,19);temp.updateMatrix();pools.setMatrixAt(i,temp.matrix)});pools.frustumCulled=false;pools.visible=false;scene.add(pools);
 const haloMat=new T.PointsMaterial({map:glowTex,size:2.6,sizeAttenuation:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 const haloGeo=new T.BufferGeometry();haloGeo.setAttribute('position',new T.Float32BufferAttribute(lamps.flatMap(l=>[l.x,l.y,l.z]),3));const halos=new T.Points(haloGeo,haloMat);halos.frustumCulled=false;halos.visible=false;scene.add(halos);
 /* signal lights */
 const sigMesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),Math.max(1,sigLights.length));sigLights.forEach((l,i)=>{sigMesh.setMatrixAt(i,l.m);sigMesh.setColorAt(i,tmpColor.set(0x241c1a));l.sig.lights.push([i,l.group,l.ci])});sigMesh.frustumCulled=false;scene.add(sigMesh);
 const LIT=[0xff3d30,0xffc437,0x4dea83],DIM=[0x3a1512,0x3a2c10,0x10351c];
 function signalsUpdate(t){let dirty=false;for(const s of signals){const c=(t+s.off)%26,st=[c<10?'g':c<12.5?'y':'r',c<13?'r':c<23?'g':c<25.5?'y':'r'];if(st[0]===s.state[0]&&st[1]===s.state[1])continue;s.state=st;dirty=true;for(const [i,g,ci] of s.lights){const on='ryg'[ci]===st[g];sigMesh.setColorAt(i,tmpColor.set(on?LIT[ci]:DIM[ci]))}}if(dirty&&sigMesh.instanceColor)sigMesh.instanceColor.needsUpdate=true}
 function signalAt(x,z){for(const s of signals)if(Math.abs(s.x-x)<9&&Math.abs(s.z-z)<9)return s;return null}
 const signalColor=(s,dx,dz)=>s.state[Math.abs(dx*s.ax+dz*s.az)>.707?0:1];
 function stopAt(x,z,dx,dz){for(const s of stops)if(Math.abs(s.j.x-x)<7&&Math.abs(s.j.z-z)<7&&s.dx*dx+s.dz*dz>.6)return s;return null}
 /* flags */
 const flagTex=(()=>{const c=document.createElement('canvas');c.width=96;c.height=52;const g=c.getContext('2d');for(let i=0;i<13;i++){g.fillStyle=i%2?'#f1ece1':'#a8372f';g.fillRect(0,i*4,96,4)}g.fillStyle='#2b3c66';g.fillRect(0,0,40,28);g.fillStyle='#f1ece1';for(let i=0;i<5;i++)for(let k=0;k<4;k++)g.fillRect(4+i*7,3+k*6,2,2);return new T.CanvasTexture(c)})();
 const flagMat=new T.MeshLambertMaterial({map:flagTex,side:T.DoubleSide}),flagMeshes=flags.map(([x,z])=>{const g=new T.PlaneGeometry(2.3,1.25,6,1);g.translate(1.15,0,0);const m=new T.Mesh(g,flagMat);m.position.set(x,8.2,z);scene.add(m);return m});
 /* knock-downs and hydrant jets */
 const jetGeo=new T.CylinderGeometry(.5,.14,1,8,1,true);jetGeo.translate(0,.5,0);const jetMat=new T.MeshBasicMaterial({color:0xbfe1ee,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide});
 const qa=new T.Quaternion(),axis=new T.Vector3();
 function knock(post,dx,dz){const k=post.knock;if(!k||post.dead)return null;post.dead=true;const l=Math.hypot(dx,dz)||1;k.ax=dz/l;k.az=-dx/l;k.fall=1;if(k.hydrant){const m=new T.Mesh(jetGeo,jetMat);m.position.set(post.x,.2,post.z);scene.add(m);jets.push({m,t:0,x:post.x,z:post.z})}return k}
 function update(dt,time,wind){signalsUpdate(time);
  for(const k of knockables)if(k.fall===1&&k.ang<1.5){k.ang=Math.min(1.5,k.ang+dt*(2.5+k.ang*5));axis.set(k.ax,0,k.az);qa.setFromAxisAngle(axis,k.ang);k.g.quaternion.copy(qa).multiply(k.base);if(k.ang>=1.5)k.fall=2}
  for(let i=jets.length-1;i>=0;i--){const j=jets[i];j.t+=dt;const life=Math.min(1,j.t*2)*Math.max(0,Math.min(1,(26-j.t)/3));j.m.scale.set(1+Math.sin(time*23)*.12,(7+Math.sin(time*9)*.7)*life+.01,1+Math.cos(time*19)*.12);if(j.t>26){scene.remove(j.m);jets.splice(i,1)}}
  for(let i=0;i<flagMeshes.length;i++){const m=flagMeshes[i],pos=m.geometry.attributes.position;for(let v=0;v<pos.count;v++){const x=pos.getX(v);pos.setZ(v,Math.sin(time*(3+wind*4)-x*2.4+i)*x*.11*(.4+wind))}pos.needsUpdate=true;m.rotation.y=.6+Math.sin(time*.3+i)*.3}}
 /* nearest wall hit along a ray, for the camera */
 function raycast(x0,z0,x1,z1){let best=1;const dx=x1-x0,dz=z1-z0,seen=new Set();for(const k of [key(x0,z0),key(x1,z1),key((x0+x1)/2,(z0+z1)/2)]){if(seen.has(k))continue;seen.add(k);for(const b of buildGrid.get(k)||[]){const p=b.pts;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],ex=c[0]-a[0],ez=c[1]-a[1],den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;const t=((a[0]-x0)*ez-(a[1]-z0)*ex)/den,u=((a[0]-x0)*dz-(a[1]-z0)*dx)/den;if(t>0&&t<best&&u>=0&&u<=1)best=t}}}return best}
 return {scene,camera,ground,solid,segments,nearest,blocked,polys,roadWidth,project,colliders,knock,update,raycast,lamps,pools,poolMat,halos,haloMat,lampMat:instMats.lamp,facadeMats,asphalt,signals,signalAt,signalColor,stopAt,stops,jets,
  counts:{lamps:lamps.length,signals:signals.length,stops:stops.length,knockables:knockables.length,trees:realTrees.length,buildings:polys.length}};
}
const hydMat=new THREE.MeshLambertMaterial({color:0xb5382d}),binMat=new THREE.MeshLambertMaterial({color:0x3c4a45}),xMat=new THREE.MeshLambertMaterial({color:0xe9e6dc}),flags=[];
window.cityWorld=cityWorld;
})();
