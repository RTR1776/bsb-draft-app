// Neon Comet is a self-contained, fictional light-gun cabinet. It only acts on
// the animated stars in the cabinet, and never receives the city's geometry.
const playfield=$('cometCanvas'),arcade=playfield.getContext('2d');
let round=null;
// Friendly asynchronous score challenges. No name or account travels in the URL.
function challengeScore(hash){
 const m=/^#comet-([1-9][0-9]{1,5})$/.exec(hash);
 return m&&+m[1]%50===0?+m[1]:0
}
$('challenge').onclick=()=>{
 if(round?.over&&round.score)copyGameLink($('challenge'),'#comet-'+round.score)
};
function openComet(){
 keys.clear();modal='comet';$('comet').hidden=false;
 $('hud').hidden=$('touch').hidden=true;
 $('challenge').hidden=true;$('challenge').textContent='Copy challenge link';
 round={time:30,target:round?.target||0,combo:0,score:0,hits:0,gun:0,shots:[],particles:[],x:.5,y:.5,playing:false,over:false,cool:0,stars:[],tick:0};
 for(let i=0;i<7;i++)spawnOrb(i,true);
 $('cometExit').focus();cometPanel()
}
function leaveComet(){
 $('comet').hidden=true;$('hud').hidden=$('touch').hidden=false;
 round=null;close();tickHUD=99;cameraSnap=true;hud()
}
function spawnOrb(i,initial=false){
 const r=round;
 let x,y;
 for(let j=0;j<30;j++){
  x=.085+rand()*.83;y=.2+rand()*.47;
  if(!r.stars.some(o=>Math.hypot((o.x-x)*innerWidth,(o.y-y)*innerHeight)<Math.min(innerWidth,innerHeight)*.158))break
 }
 r.stars[i]={x,y,vx:(rand()-.5)*.29,vy:(rand()-.5)*.19,hue:[187,326,49][i%3],life:initial?1:0,angle:rand()*6.28};
}
function cometPanel(){
 const r=round;
 $('cometStats').textContent=String(Math.ceil(r.time)).padStart(2,'0')+'s   ·   '+r.score.toLocaleString()+' pts   ·   '+(r.target?'Goal '+r.target.toLocaleString():'Best '+(saved.comet||0).toLocaleString());
 $('cometGun').textContent=r.gun?'Prism  ✧':'Pulse  ◉';
 $('cometHint').textContent=r.over?(r.target?r.score>r.target?'You beat it!':r.score===r.target?'A tie!':'Try to beat '+r.target.toLocaleString():r.hits+' hits')+'  •  Play again':!r.playing?(r.target?'Beat '+r.target.toLocaleString()+' points  •  Tap a star':'Tap a star to start  •  30 seconds'):r.combo>=2?r.combo+' hit streak':r.gun?'Prism  ·  wide burst':'Pulse  ·  double points';
}
function swapComet(){if(!round)return;round.gun=1-round.gun;cometPanel()}
function castLight(){
 const r=round;if(!r||r.cool>0)return;
 if(r.over){openComet();return}
 const m=Math.min(innerWidth,innerHeight),x=r.x,y=r.y;
 r.playing=true;r.cool=r.gun?.32:.14;
 const hue=r.gun?308:176;
 r.shots.push({x,y,hue,life:1});
 let hits=0;
 for(let i=0;i<r.stars.length;i++){
  const o=r.stars[i],d=Math.hypot((x-o.x)*innerWidth,(y-o.y)*innerHeight);
  if(d>m*(r.gun?.132:.066)||o.life<.42)continue;
  hits++;r.combo++;r.hits++;r.score+=(r.gun?50:100)*Math.min(5,1+Math.floor(r.combo/4));
  for(let k=0;k<21;k++){
   const a=rand()*Math.PI*2,v=.051+rand()*.35;
   r.particles.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,hue:o.hue,life:1})
  }
  spawnOrb(i);
  if(!r.gun)break
 }
 if(!hits)r.combo=0;
 ping(hits?[440+r.combo%8*38,880]:[154]);cometPanel()
}
function cometFrame(dt){
 const r=round,g=arcade,w=innerWidth,h=innerHeight,m=Math.min(w,h);
 const dpr=Math.min(1.65,window.devicePixelRatio||1);
 if(playfield.width!==Math.floor(w*dpr)||playfield.height!==Math.floor(h*dpr)){
  playfield.width=Math.floor(w*dpr);playfield.height=Math.floor(h*dpr)
 }
 g.setTransform(dpr,0,0,dpr,0,0);
 const t=r.tick+=dt;r.cool=Math.max(0,r.cool-dt);
 if(!r.over){
  r.x=clamp(r.x+dt*.77*(+isDown('d','arrowright')-isDown('a','arrowleft')),0,1);
  r.y=clamp(r.y+dt*.77*(+isDown('s','arrowdown')-isDown('w','arrowup')),0,1);
  const sec=Math.ceil(r.time);if(r.playing)r.time=Math.max(0,r.time-dt);
  if(r.time===0){
   r.over=true;$('challenge').hidden=!r.score;saved.comet=Math.max(saved.comet||0,r.score);save();ping([392,494,588,784])
  }
  if(sec!==Math.ceil(r.time))cometPanel()
 }
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#050a24');sky.addColorStop(.59,'#371452');sky.addColorStop(.76,'#c64c73');sky.addColorStop(1,'#071127');
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<210;i++){
  g.fillStyle='rgba(197,245,255,'+(.49+.36*Math.cos(i+t))+')';
  g.fillRect(((i*i*193)%1001)/1001*w,(i*.618%1)*.74*h,1.6,1.6)
 }
 const line=(x,y,X,Y,c,thick)=>{g.lineWidth=thick;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
 g.fillStyle='#151034';g.fillRect(0,.735*h,w,.27*h);
 for(let i=-15;i<=15;i++)line(w*.5+i*w*.014,h*.735,w*.5+i*w*.19,h,'#934cda',1);
 for(let i=0;i<14;i++){
  const y=h*(.735+.265*Math.pow((i+t*.71)%14/14,3));line(0,y,w,y,'#914ed9',1)
 }
 for(const o of r.stars){
  if(r.playing&&!r.over){
   o.life=Math.min(1,o.life+dt*3.69);
   o.x+=o.vx*dt;o.y+=o.vy*dt;
   if(o.x<.083||o.x>.917)o.vx*=-1;
   if(o.y<.189||o.y>.683)o.vy*=-1
  }
  const R=m*.052*o.life,c='hsl('+o.hue+',96%,65%)';
  g.save();g.translate(o.x*w,o.y*h);g.rotate(o.angle+t*.57);
  g.shadowColor=c;g.shadowBlur=R*.64;g.lineWidth=Math.max(1.5,R*.073);g.strokeStyle=c;
  for(let k=0;k<3;k++){
   g.beginPath();g.arc(0,0,R,0,1.76);g.stroke();g.rotate(2.09439)
  }
  const shine=g.createRadialGradient(-R*.22,-R*.27,0,0,0,Math.max(1,R*.78));
  shine.addColorStop(0,'#fff');shine.addColorStop(.32,c);shine.addColorStop(.8,'#270e49');shine.addColorStop(1,c);
  g.beginPath();g.arc(0,0,R*.77,0,6.284);g.fillStyle=shine;g.fill();
  g.fillStyle='white';g.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4;g.lineTo(Math.sin(a)*R*(j%2?.129:.521),Math.cos(a)*R*(j%2?.129:.521))}g.fill();g.restore()
 }
 for(const o of r.particles){
  o.life-=dt*1.72;o.x+=o.vx*dt*m/w;o.y+=o.vy*dt*m/h;o.vy+=dt*.42;
  g.fillStyle='hsla('+o.hue+',100%,76%,'+Math.max(0,o.life)+')';g.fillRect(o.x*w,o.y*h,4,4)
 }
 r.particles=r.particles.filter(o=>o.life>0);
 const gunX=w*.52+(r.x-.5)*w*.28,gunY=h-.135*m+r.cool*.17*m;
 for(const shot of r.shots){
  const color='hsla('+shot.hue+',100%,62%,'+shot.life+')';
  line(gunX,gunY,shot.x*w,shot.y*h,color,shot.life*12);line(gunX,gunY,shot.x*w,shot.y*h,'white',shot.life*2.5);
  shot.life-=dt*6
 }
 r.shots=r.shots.filter(o=>o.life>0);
 g.save();g.translate(gunX,gunY);g.scale(m,m);g.rotate((r.x-.5)*.45);
 for(const s of [-1,1]){
  g.fillStyle='#141733';g.strokeStyle=r.gun?'#fc77ff':'#8effef';g.lineWidth=.004;
  g.beginPath();g.moveTo(s*.122,.23);g.lineTo(s*.074,.03);g.lineTo(s*.04,-.029);g.lineTo(0,.023);g.lineTo(0,.24);g.fill();g.stroke();
  for(let i=0;i<4;i++)line(s*(.029+i*.006),.042+i*.018,s*(.058+i*.008),.063+i*.018,g.strokeStyle,.007)
 }
 g.beginPath();g.arc(0,.038,.025,0,6.29);g.fillStyle=g.strokeStyle;g.fill();g.restore();
 g.lineWidth=1.5;g.strokeStyle='white';g.beginPath();g.arc(r.x*w,r.y*h,r.gun?.13*m:.022*m,0,6.29);g.stroke();
 g.fillStyle='white';g.fillRect(r.x*w-1,r.y*h-1,3,3)
}
function aimAt(e){if(round){round.x=e.clientX/innerWidth;round.y=e.clientY/innerHeight}}
playfield.onpointermove=aimAt;playfield.onpointerdown=e=>{aimAt(e);castLight()};
$('cometExit').onclick=leaveComet;$('cometGun').onclick=swapComet;
$('cometHint').onclick=()=>{if(round?.over)openComet();else castLight()};
function cometKey(e,k,down){
 if(k==='tab'||(k==='enter'||k===' ')&&e.target===$('challenge'))return;
 e.preventDefault();if(!down){keys.delete(k);return}keys.add(k);
 if(e.repeat)return;
 if(k==='escape'||k==='e')leaveComet();
 else if(k==='q')swapComet();
 else if(k===' '||k==='enter')castLight()
}
