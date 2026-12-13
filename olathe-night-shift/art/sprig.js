// Draw a transp​arent, forked leafy spray. Coordinates are on a 512 px square.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
let seed=4089;function u(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const c=createCanvas(512,512),g=c.getContext('2d');
function stem(x,y,X,Y,t) {
 g.lineWidth=t;g.strokeStyle='#755b40';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
}
function leaf(x,y,a,l,k){
 g.save();g.translate(x,y);g.rotate(a);g.scale(l,l*(.23+.24*u()));
 const tone=(r)=>'rgb('+[r*.70,r*.93,r*.32].map(v=>Math.floor(v)).join(',')+')';
 for(const side of [-1,1]){
  g.beginPath();g.moveTo(0,0);
  g.bezierCurveTo(.14,-.94*side,.48,-.89*side,1,0);
  g.quadraticCurveTo(.63,.055*side,0,0);g.fillStyle=tone((side===1?1.09:.9)*k);g.fill();
 }
 g.restore()
}
function twig(x,y,L,a,d,w){
 let X=x,Y=y;
 const n=d===0?6:5;
 for(let i=0;i<n;i++){
  a+=(u()-.5)*.32;let p=X,q=Y;
  X+=L*Math.cos(a)/n;Y+=L*Math.sin(a)/n;
  stem(p,q,X,Y,Math.max(.9,(1-.74*i/n)*w));
  if(d>0){
   for(let t of [-1,1])if(u()>.13||d===2)twig(X,Y,L*(.52+.23*u())*(1-.49*i/n),a+t*(.58+.64*u()),d-1,w*.4)
  }else{
   for(let t of [-1,1])leaf(X,Y,a+t*(.52+u()*.93),16+u()*24,(108+u()*100)*(1.12-Y*.00064));
  }
 }
 if(!d)leaf(X,Y,a,32,180+40*u())
}
g.translate(13,107);g.scale(.77,.80);twig(246,498,345,-1.57,2,7);
fs.writeFileSync('sprig.png',c.toBuffer('image/png'))
