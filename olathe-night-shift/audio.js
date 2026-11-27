/* All sound is synthesised in the browser: engine, tyres, impacts, weather, ambience and the radio. */
(function(){
'use strict';
function createAudio(){
 let ctx=null,master,noiseBuf,on=false,radio=false,nextBeat=0,beat=0;
 const V={};let ambientT=4,trainT=50,stepT=0,hornOn=false,lastGear=1;
 const now=()=>ctx.currentTime;
 function noiseSrc(){const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.start(0,Math.random()*2);return s}
 function loopNoise(type,freq,q){const s=noiseSrc(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type=type;f.frequency.value=freq;f.Q.value=q||.7;g.gain.value=0;s.connect(f).connect(g).connect(master);return {f,g}}
 function init(){if(ctx)return;ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;master.connect(comp).connect(ctx.destination);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.985*b+.15*w;d[i]=w*.6+b*1.6}
  /* engine: two detuned saws and a sub through a low-pass that opens with revs */
  const ef=ctx.createBiquadFilter();ef.type='lowpass';ef.frequency.value=220;ef.Q.value=1.4;const eg=ctx.createGain();eg.gain.value=0;ef.connect(eg).connect(master);
  const mk=(type,det,vol)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.detune.value=det;g.gain.value=vol;o.connect(g).connect(ef);o.start();return o};
  V.eng=[mk('sawtooth',0,.5),mk('sawtooth',14,.35),mk('square',-1200,.4)];V.ef=ef;V.eg=eg;
  V.road=loopNoise('lowpass',420,.5);V.skid=loopNoise('bandpass',1500,5);V.rain=loopNoise('highpass',2400,.4);V.roof=loopNoise('bandpass',520,.8);V.wind=loopNoise('bandpass',340,1.6);V.jet=loopNoise('highpass',1800,.5);V.traffic=loopNoise('lowpass',160,1.2);
  const h1=ctx.createOscillator(),h2=ctx.createOscillator(),hg=ctx.createGain();h1.type=h2.type='square';h1.frequency.value=415;h2.frequency.value=349;const hf=ctx.createBiquadFilter();hf.type='lowpass';hf.frequency.value=2300;hg.gain.value=0;h1.connect(hf);h2.connect(hf);hf.connect(hg).connect(master);h1.start();h2.start();V.horn=hg;
  const so=ctx.createOscillator(),sf=ctx.createBiquadFilter(),sg=ctx.createGain();so.type='sawtooth';sf.type='bandpass';sf.frequency.value=1100;sf.Q.value=.9;sg.gain.value=0;so.connect(sf).connect(sg).connect(master);so.start();V.siren={o:so,g:sg}}
 const env=(g,t,peak,dur,a=.008)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur)};
 function tone(hz,t,dur,vol,type='sine',slide=0,dest=master){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,hz*slide),t+dur);env(g,t,vol,dur);o.connect(g).connect(dest);o.start(t);o.stop(t+dur+.05)}
 function burst(t,dur,vol,type,f0,f1,q=.8){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,vol,dur);s.connect(f).connect(g).connect(master);s.start(t,Math.random()*1.5);s.stop(t+dur+.05)}
 const ok=()=>ctx&&on;
 const A={get enabled(){return on},get radio(){return radio},
  toggle(){init();ctx.resume();on=!on;master.gain.setTargetAtTime(on?.9:0,now(),.05);return on},
  setRadio(v){radio=v;return radio},
  ping(notes=[440,660]){if(!ok())return;notes.forEach((hz,i)=>tone(hz,now()+i*.105,.22,.07))},
  crash(power){if(!ok())return;const t=now(),p=Math.min(1,power/16);burst(t,.18+p*.5,.25+p*.75,'lowpass',2600+p*2500,180);tone(95-p*30,t,.25+p*.3,.5+p*.4,'sine',.45);
   for(let i=0;i<2+p*5;i++)tone(240+Math.random()*900,t+Math.random()*.06,.08+Math.random()*.2,.05+p*.09,'square',.7);
   if(p>.5)for(let i=0;i<9;i++)tone(2600+Math.random()*4200,t+.05+Math.random()*.5,.05+Math.random()*.1,.03+Math.random()*.03,'triangle')},
  scrape(power){if(!ok())return;burst(now(),.16,Math.min(.3,.05+power*.04),'bandpass',900+Math.random()*900,400,3)},
  clang(){if(!ok())return;const t=now();for(const f of [523,811,1307,1750])tone(f*(1+Math.random()*.03),t,.5,.07,'square',.985);burst(t,.12,.3,'highpass',1800,900)},
  thud(){if(!ok())return;tone(70,now(),.18,.35,'sine',.5);burst(now(),.08,.2,'lowpass',500,120)},
  door(open){if(!ok())return;const t=now();burst(t,.06,.3,'lowpass',open?900:500,120);tone(open?130:85,t,.11,.34,'sine',.6);if(!open)burst(t+.05,.05,.14,'bandpass',2200,1200,2)},
  ignition(){if(!ok())return;const t=now();for(let i=0;i<5;i++)tone(60+i*6,t+i*.085,.07,.22,'sawtooth',1.3)},
  thunder(delay,power=1){if(!ok())return;const t=now()+delay;burst(t,.5,.6*power,'lowpass',2500,300);burst(t+.08,3.6+Math.random()*2,.75*power,'lowpass',260,45);tone(48,t,2.4,.35*power,'sine',.6)},
  chime(count){if(!ok())return;const t=now();for(let i=0;i<Math.min(count,4);i++)for(const [m,v,d] of [[1,.1,2.4],[2.76,.035,1.3],[5.4,.02,.7]])tone(392*m,t+i*1.05,d,v,'sine')},
  horn(v){hornOn=v},
  honk(vol=.5,pitch=1){if(!ok())return;const t=now();for(const f of [392,311])tone(f*pitch,t,.34,.06*vol,'square',1)},
  splash(){if(!ok())return;burst(now(),.5,.2,'highpass',1200,3000)},
  update(dt,s){if(!ctx)return;const t=now(),set=(p,v,k=.08)=>p.setTargetAtTime(v,t,k),live=on&&s.playing;
   /* engine */
   const sp=Math.abs(s.speed),gear=Math.min(5,1+Math.floor(sp/8.2)),rpm=s.inCar?(900+(sp-(gear-1)*8.2)/8.2*3300*(gear===1?1:.72)+(gear>1?1400:0)+s.throttle*500+s.rev*2600):0;
   if(gear!==lastGear){lastGear=gear}
   const base=rpm/60*1.02*(s.heavy?.82:1);V.eng.forEach(o=>set(o.frequency,Math.max(18,base),.06));set(V.ef.frequency,170+rpm*.26+s.throttle*500,.1);set(V.eg.gain,live&&s.inCar&&!s.dead?.05+s.throttle*.07+Math.min(.04,sp*.0012):0,.09);
   set(V.road.g.gain,live&&s.inCar?Math.min(.2,sp*.0055)*(1+s.wet*.8):0,.15);set(V.road.f.frequency,300+sp*22+s.wet*900,.2);
   set(V.skid.g.gain,live&&s.inCar?Math.min(.28,s.skid*.05)*(1-s.wet*.55):0,.05);set(V.skid.f.frequency,1100+sp*22+Math.random()*120,.05);
   set(V.rain.g.gain,live?s.rain*(s.inCar?.07:.15):0,.5);set(V.roof.g.gain,live&&s.inCar?s.rain*.16:0,.5);
   set(V.wind.g.gain,live?.012+s.wind*.07+(s.inCar?Math.min(.05,sp*.0012):0):0,.6);set(V.wind.f.frequency,260+s.wind*380+Math.sin(t*.45)*90+sp*6,.5);
   set(V.jet.g.gain,live?s.jet*.2:0,.2);set(V.traffic.g.gain,live?s.traffic*.16:0,.25);set(V.traffic.f.frequency,110+s.traffic*240,.25);
   set(V.horn.gain,live&&hornOn?.11:0,.012);set(V.siren.g.gain,live?(s.siren||0)*.1:0,.15);const ph=(t*.62)%1;set(V.siren.o.frequency,640+620*(ph<.5?ph*2:2-ph*2),.03);
   if(!live)return;
   /* ambience */
   if(!s.inCar&&s.walking){stepT-=dt*(s.running?2.1:1.25);if(stepT<=0){stepT=.5;burst(t,.05,s.wet>.3?.16:.09,'lowpass',s.wet>.3?2200:700+Math.random()*300,200)}}
   if((ambientT-=dt)<0){const calm=s.rain<.15&&s.wind<.7;
    if(s.night>.6&&calm&&!s.cold){ambientT=.25+Math.random()*.5;const f=3900+Math.random()*500,v=(s.inCar?.006:.016);for(let i=0;i<3;i++)tone(f,t+i*.055,.035,v,'sine')}
    else if(s.night<.3&&calm){ambientT=1.5+Math.random()*4;const f=2200+Math.random()*1800,v=s.inCar?.008:.022,n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)tone(f*(1+Math.random()*.15),t+i*.11,.09,v,'sine',1.25+Math.random()*.3)}
    else ambientT=2}
   if((trainT-=dt)<0){trainT=70+Math.random()*120;const v=.028;for(const [st,d] of [[0,1.5],[1.9,1.5],[3.8,.55],[4.7,2.6]])for(const f of [311,370,466,554])tone(f*.5,t+st,d,v,'sawtooth',1,V.wind.f)}
   /* radio */
   if(radio&&s.inCar&&!s.modal){if(nextBeat<t)nextBeat=t+.03;while(nextBeat<t+.13){const b=nextBeat,step=beat%16,root=[55,65.406,43.654,48.999][Math.floor(beat/16)%4];
     if(step%4===0)tone(112,b,.18,.085,'sine',.37);if(step%4===2)burst(b,.05,.03,'highpass',6000,0);
     if(step%2===0)tone(root*(step===10?1.5:1),b,.23,.045,'triangle');if(step===0)for(const m of [2,2.3784,2.9966])tone(root*m,b,1.9,.012,'sawtooth');
     const ix=[2,5,8,11,14].indexOf(step);if(ix>=0)tone(root*[4,4.7568,5.9932,7.1272,5.9932][ix],b,.29,.026,'sine');beat++;nextBeat+=.16129}}}};
 return A}
window.createAudio=createAudio;
})();
