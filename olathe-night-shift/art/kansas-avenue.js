 // South Kansas Avenue runs north along decreasing Z. The business directory uses address
 // order; footprint numbers refer to the bundled OSM extract. See LOCATIONS.md for sources.
 function kansasAvenue(){
  const east=Math.PI/2,west=-east,ink=0x22292a,ivory=0xeee8da,limestone=0xd1c2a9,
    bronze=0xa07841,steel=0x4c5956,red=0x9c372c,blue=0x165970,oak=0x875337;
  let seed=103;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ring=new T.TorusGeometry(.5,.052,6,24);
  function line(a,b,d,col,g=tube){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a)),length=v.length();
   const r=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
   instance(g,...a.map((p,i)=>(p+b[i])/2),d,length,d,col,r.y,r.x,r.z);
  }
  // Repeating bonded masonry for painted storefronts, with narrow recessed mortar joints.
  function bond(rgb,joint){
   const c=document.createElement('canvas');c.width=c.height=512;
   const g=c.getContext('2d');g.fillStyle=joint;g.fillRect(0,0,512,512);
   for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
    const v=(rand()-.5)*18,x=i*64+(j%2)*32,y=j*512/24;
    g.fillStyle='rgb('+rgb.map(n=>n+v).join(',')+')';g.fillRect(x+.85,y+1,62.5,19.8);
    g.fillStyle='#1a161334';g.fillRect(x+1,y+19,62,1.7);g.fillStyle='#fff6dd37';g.fillRect(x+1,y+1,62,1.2)
   }
   const m=architecture.clone();m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;
   m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.anisotropy=4;return m
  }
  const pale=bond([222,221,211],'#babbb6'),slate=bond([55,58,60],'#626366'),clay=bond([147,77,58],'#b9a494');
  // Carry the same material around side elevations instead of automatic window tiles.
  const finishes=new Map();
  for(const [i,h,mat] of [[450,4.22,pale],[452,3.78,clay],[35,4.47,clay],[36,4.06,pale],
   [37,5.13,clay],[38,4.17,pale],[39,4.36,clay],[40,4.79,slate],[41,4.52,clay],
   [42,4.15,pale],[43,4.66,clay],[44,4.52,clay],[45,4.48,clay],[7,15.68,clay],[136,4.68,pale]]){
   const b=data.buildings[i];b.shopHeight=h;finishes.set(b,mat)
  }
  function wall(f,u,y,v,w,h,m){
   const p=f.pt;quad(m,p(u-w/2,y-h/2,v),p(u+w/2,y-h/2,v),p(u+w/2,y+h/2,v),p(u-w/2,y+h/2,v),0xffffff,[0,0,w/2,0,w/2,h/2,0,h/2])
  }
  function shade(f,u,w,y,c,drop=.49,depth=1.03){
   const p=f.pt,b=f.block;
   quad(architecture,p(u-w/2,y,.11),p(u+w/2,y,.11),p(u+w/2,y-drop,depth),p(u-w/2,y-drop,depth),c);
   for(const x of [u-w/2,u+w/2]){
    tri(architecture,p(x,y,.11),p(x,y-drop,.11),p(x,y-drop,depth),c);
    line(p(x,y,.11),p(x,y-drop,depth),.041,ink)
   }
   b(u,y-drop-.1,depth,w,.206,.072,c);b(u,y-drop-.205,depth+.022,w,.035,.043,ink)
  }
  function bay(f,u,w,door=false,base=.17,h=2.61,depth=.15,tint=0x34494e){
   const b=f.block,p=f.pt,y=base+h/2;
   b(u,y,depth,w,h,.082,ink);
   const axis=Math.abs(p(1,0,0)[0]-p(0,0,0)[0])>.5;
   const glass=(U,Y,W,H,col,mat)=>box(...p(U,Y,depth+.058),W,H,.034,col,axis?0:east,mat);
   const n=door?(w>1.72?2:1):Math.max(1,Math.round(w/1.24)),d=w/n;
   for(let j=0;j<n;j++){
    const x=u-w/2+d*(j+.5);
    glass(x,y-.218,d-.093,h-.57,tint,districtWindows);
    glass(x,base+h-.247,d-.085,.364,0x718288,glazing);
    b(x,base+h-.48,depth+.098,d,.054,.065,ink);
    if(door){
     b(x,base+.137,depth+.108,d-.077,.216,.054,steel);
     b(x+(j?-1:1)*d*.365,base+1.076,depth+.15,.045,.55,.069,limestone)
    }else{
     b(x,base+.081,depth+.093,d-.03,.131,.051,ink);
     b(x-d*.4,y+.067,depth+.088,.022,h-.84,.012,0x798588)
    }
   }
   b(u,base-.043,depth+.025,w+.12,.076,.273,limestone)
  }
  function cap(f,w,y,c=limestone){
   f.block(0,y+.1,.03,w,.27,.39,c);f.block(0,y-.099,.12,w,.104,.305,ink);
   f.block(0,y+.243,.035,w+.04,.065,.475,c)
  }
  function pad(x,z,w,d,y=.057,c=0xb5aea0){
   box(x,y-.04,z,w,.08,d,c);
   for(let j=1;j<Math.ceil(d/2.22);j++)box(x,y+.003,z-d/2+j*d/Math.ceil(d/2.22),w,.006,.017,0x827c6f)
  }
  function sconce(f,u,y){
   f.block(u,y,.26,.145,.55,.163,ink);
   box(...f.pt(u,y,.369),.097,.366,.095,0xffdfa0,0,districtLight)
  }
  // 226, south of the house. White brick, three black hoods, raised walk and mailbox bank.
  {
   const f=front(2.846,207.05,west),b=f.block;
   pad(-2.39,207.05,10.59,10.32,.084,0xb8b2a9);
   cap(f,10.35,4.22,ink);
   for(const u of [-3.34,3.34]){
    bay(f,u,1.232,false,1.055,2.14);
    shade(f,u,1.69,3.47,ink,.524,.743);
    b(u,1.962,.277,1.16,.058,.056,ink)
   }
   bay(f,0,2.13,true,.651,2.65);
   shade(f,0,2.823,3.722,ink,.616,1.29);
   f.label('226',0,2.946,.281,.631,.269,'#1c282d','#fffdfa');
   f.label('AppleCore',1.942,1.872,.194,1.22,.415,'#eeeee5','#38513d');
   b(0,.316,.375,2.884,.632,.79,0xb5aa9b);
   for(let i=0;i<4;i++)b(0,.079*(4-i),.975+i*.412,2.88,.158*(4-i),.42,0xb5aa9b);
   for(const u of [-1.343,1.343]){
    line(f.pt(u,1.64,.675),f.pt(u,1.144,2.41),.041,ink);
    for(const [v,y] of [[.705,1.641],[2.39,1.148]])line(f.pt(u,.141,v),f.pt(u,y,v),.048,ink)
   }
   barrier(1.46,207.05,2.87,2.92);
   for(const u of [-3.31,3.31]){
    b(u,.312,1.677,3.25,.51,2.94,0xb2a48c);
    wall(f,u,.3,3.155,3.25,.47,pale);
    b(u,.574,1.676,3.29,.081,2.99,limestone);b(u,.62,1.702,3.087,.02,2.74,0x867157);
    for(let j=0;j<6;j++)bush(...f.pt(u+rand()*2.2-1.1,.714,1+rand()*1.3),.341,.295,.351,0x43532e,j);
    barrier(1.17,207.05+u,2.98,3.25)
   }
   const m=front(-3.5,204.05,west);
   m.block(0,.451,0,.103,.88,.102,ink);m.block(0,1.191,0,.983,.885,.394,ink);
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    m.block((i-1)*.31,.884+j*.201,.205,.285,.176,.026,0x394044);
    m.block((i-1)*.31+.077,.884+j*.201,.224,.036,.033,.021,ivory)
   }
   post(-3.5,204.05,.45)
  }
  // 218. The mapped envelope includes an open canopy. Keep its columns solid but leave the lane clear.
  {
   const f=front(1.477,165.51,west),b=f.block;
   pad(-2.917,165.62,8.821,12.05);
   box(5.254,.024,178.57,25.47,.042,15.16,0x6a6964);
   for(let i=0;i<3;i++)box(-2.39,.054,175.04+i*3.23,5.19,.009,.081,ivory);
   cap(f,11.73,3.78,ink);
   bay(f,-2.86,4.295,false,.634,2.56);bay(f,.24,1.25,true,.164,3.03);bay(f,3.038,3.872,false,.634,2.56);
   b(0,3.445,.586,12.01,.385,1.45,ink);
   f.label('218',.247,3.464,1.32,.809,.335,'#202729','#fffbef');
   for(const u of [-5.338,5.327])sconce(f,u,2.368);
   const side=front(6.23,171.49,0);
   for(const u of [-2.687,2.8])bay(side,u,2.47,false,1.059,1.68);
   box(6.23,3.713,173.969,10.573,.374,6.086,ink);
   box(6.23,3.475,173.969,10.51,.109,6.041,ivory);
   for(const x of [2.06,6.58,10.36]){
    box(x,1.774,176.028,.151,3.48,.151,steel);post(x,176.028,.154);
    box(x,3.407,174.359,.714,.058,.338,0xffebc0,0,districtLight)
   }
   for(const z of [160.133,170.92])planter(.585,z)
  }
  // 213–219, across Kansas Avenue. Addresses increase toward the south (negative local U).
  {
   const f=front(-31.272,179.45,east),b=f.block;
   cap(f,27.744,4.47);pad(-28.866,179.375,5.19,28.16);
   const units=[[8.7,10.12,'213','FAITH JOURNEY',0x314949,'#284349'],[.861,5.445,'215','',0x835939,'#624129'],[-5.124,6.341,'217','LAS COMADRES',0xa13729,'#952c23'],[-11.055,5.22,'219',"MIKE’S BARBER SHOP",0x203948,'#192f40']];
   for(const [u,w,no,name,col,bg] of units){
    const dw=w>8?2.096:1.164,a=(w-.882-dw)/2;
    wall(f,u,2.226,.068,w,4.37,no==='219'?pale:clay);
    bay(f,u,dw,true,.19,2.65,.168);
    for(const s of [-1,1]){
     const m=u+s*(dw+a)/2;
     bay(f,m,a-.083,false,.475,2.364,.167);
     b(u+s*(w/2-.215),2.233,.188,.345,4.28,.327,col);
     b(u+s*(w/2-.215),.385,.197,.41,.649,.4,limestone)
    }
    b(u,3.244,.726,w-.2,.147,1.38,col);
    if(name)f.label(name,u,3.828,.278,w-.645,.796,bg,'#fff4d9');
    f.label(no,u,2.588,.354,.649,.245,'#203337','#fffbed');
    if(no==='213'){
     b(u+3.078,1.708,.341,.077,1.269,.073,ivory);b(u+3.078,1.934,.347,.711,.084,.079,ivory);
     for(const s of [-1,1])planter(-30.1,179.45-u+s*1.976)
    }
    if(no==='217'){
     // Fabric valance, produce boxes and a hanging transfer sign.
     for(let i=0;i<21;i++)b(u+(i-10)*.286,3.065,1.409,.287,.293,.075,[red,ivory,0x186045][i%3]);
     for(const s of [-1,1]){
      const k=u+s*1.82;b(k,.409,.68,1.7,.594,.83,oak);
      for(let j=0;j<3;j++)b(k,.248+j*.159,1.12,1.731,.088,.047,0xc58a51);
      for(let j=-4;j<5;j++)instance(bun,...f.pt(k+j*.167,.731+rand()*.077,.935),.189,.176,.19,s===1?0x7e9c38:0xdd732a);
      barrier(-30.603,179.45-k,.928,1.72)
     }
    }
    if(no==='219'){
     const p=f.pt;
     for(let i=0;i<15;i++)instance(tube,...p(u+1.047,1.61+i*.067,.584),.201,.07,.201,[ivory,red,ivory,blue][i%4]);
     for(const y of [1.51,2.631])instance(bun,...p(u+1.047,y,.584),.262,.23,.262,ivory);
     b(u+1.047,2.088,.398,.129,1.188,.382,ink);
     f.label('BARBER',u-1.353,1.61,.312,1.268,.407,'#e9dec1','#a2392d')
    }
   }
  }
  // INSERT WEST
  // INSERT LAUNDRY
  // Northwest corner of Loula. Third Street Social's dark raised arch and pale stone bands.
  {
   const f=front(-29.551,73.35,east),b=f.block,p=f.pt;
   pad(-27.84,73.29,3.634,34.17);
   const w=33.91;
   cap(f,w,5.13,ink);
   for(const s of [-1,1]){
    const u=s*11.01;
    b(u,.473,.12,11.68,.833,.45,limestone);
    bay(f,u,10.834,false,.865,3.33);
    shade(f,u,11.144,4.48,ink,.284,1.174);
    for(let j=-2;j<=2;j++){
     const t=u+j*2.137;
     b(t,3.166,.272,.02,.908,.032,bronze);
     instance(bun,...p(t,2.733,.301),.25,.307,.25,0xffdb96,0,0,0,districtLight);
     b(t,1.291,.272,1.514,.073,.084,oak)
    }
    b(s*16.619,2.58,.136,.571,5.129,.425,ink)
   }
   wall(f,0,3.324,.235,10.596,6.648,slate);
   for(let i=0;i<32;i++){
    const u=-5.3+i*.33125,v=u+.33125,curve=a=>6.654+1.454*(1-(a/5.3)**2),h=curve(u),k=curve(v);
    quad(slate,p(u,6.635,.235),p(v,6.635,.235),p(v,k,.235),p(u,h,.235),0xffffff,[u/2,3.318,v/2,3.318,v/2,k/2,u/2,h/2]);
    quad(architecture,p(u,h,.28),p(v,k,.28),p(v,k,-.34),p(u,h,-.34),limestone);
    line(p(u,h,.26),p(v,k,.26),.157,limestone,cube)
   }
   for(const u of [-4.897,-1.64,1.64,4.897]){
    wall(f,u,2.241,.414,.76,4.481,slate);
    for(const y of [.458,1.43,2.984])b(u,y,.39,.864,y<1?.865:.118,.321,limestone);
    sconce(f,u,3.342)
   }
   for(const u of [-3.235,0,3.235])bay(f,u,2.36,true,.154,3.56,.34);
   b(0,4.275,1.297,10.71,.224,2.545,ink);
   b(0,4.151,1.297,10.697,.041,2.534,bronze);
   for(const u of [-4.45,0,4.45])line(p(u,5.16,.271),p(u,4.391,2.46),.045,ink);
   f.label('THIRD STREET SOCIAL',0,5.957,.291,9.48,.976,'#353639','#fffaeb');
   f.label('EST. 2026',0,7.049,.297,1.719,.377,'#36383a','#fff3cf');
   f.label('135',0,3.44,.501,.746,.282,'#1f2d31','#faf4db');
   // Return along Loula, clear of the corner crossing.
   const side=front(-46.15,90.78,0);
   for(let j=-2;j<=2;j++){
    bay(side,j*5.69,4.953,false,.71,3.45);
    shade(side,j*5.69,5.194,4.338,ink,.196,.86)
   }
   cap(side,32.89,5.13,ink);
   for(const z of [67.52,79.249])planter(-28.72,z)
  }
  // Historic lot widths between the restaurant and Park. Unverified tenants are left unnamed.
  for(const [i,x,z,w,ht,canvas,no] of [[40,-29.047,41.065,18.07,4.79,0x282f2e,''],[39,-29.048,28.24,7.53,4.36,0x325049,''],
   [38,-29.042,21.2,6.3,4.17,0x5a3232,'117'],[41,-29.046,14.397,7.12,4.52,0x324654,'115'],[42,-29.043,7.484,6.536,4.15,0x403f36,'113'],[43,-29.13,-.389,9.153,4.66,0x223d42,'111']]){
   const f=front(x,z,east),b=f.block,n=i===40?3:1;
   cap(f,w,ht);pad(-27.813,z,2.933,w);
   for(let j=0;j<n;j++){
    const d=w/n,u=d*(j-(n-1)*.5);
    bay(f,u-d*.275,1.37,true,.128,2.849);
    bay(f,u+.813,d-2.455,false,.595,2.381);
    b(u+.813,.382,.143,d-2.323,.423,.368,limestone);
    for(let m=0;m<3;m++)b(u+.814,1.992+m*.179,.261,d-2.618,.031,.012,0x968e78);
    if(i===38||i===42||i===43)shade(f,u,d-.77,3.696,canvas,.414,.944);
    else b(u,3.144,.678,d-.286,.239,1.217,canvas);
    for(const s of [-1,1]){
     const a=u+s*(d*.5-.195);
     b(a,1.883,.135,.319,3.763,.281,canvas);b(a,.331,.151,.365,.565,.36,limestone);
     sconce(f,a,2.235)
    }
    if(no)f.label(no,u-d*.275,2.746,.308,.705,.235,'#223134','#fff3d1')
   }
   if(i===43)f.label('PETTLON  &  GINIE',0,4.097,.25,5.629,.622,'#254447','#fff3d7');
   if(i===40)for(const u of [-6,0,6])b(u,4.382,.129,3.888,.176,.183,limestone)
  }
  // 101–105: the long one-storey corner strip and its Park Street return.
  {
   const f=front(-28.665,-29.042,east),b=f.block;
   cap(f,39.089,4.52);pad(-27.224,-29.042,3.035,39.321);
   b(0,3.37,.777,39.07,.197,1.678,ink);
   for(let i=-2;i<=2;i++){
    const u=i*7.756;
    bay(f,u-2.047,1.561,true,.177,2.805);bay(f,u+1.083,4.452,false,.596,2.38);
    b(u+1.083,.354,.149,4.581,.421,.264,limestone);
    b(u+3.68,1.747,.178,.324,3.289,.423,limestone);
    f.label(['105','103','101','101','101'][i+2],u-2.047,2.728,.274,.647,.273,'#263536','#fff8df');
    for(let k=-1;k<=1;k++)b(u+1.08+1.16*k,2.288,.261,1.033,.533,.047,0x898b7e)
   }
   f.label('THE CUTTING ROOM',8.39,3.991,.184,6.55,.818,'#362e2c','#fff6db');
   const n=front(-52.366,-48.67,Math.PI);
   for(let j=-2;j<=2;j++)bay(n,j*8.083,6.764,false,.817,2.18,Math.abs(j)<1?.23:1.146);
   cap(n,47.04,4.51);pad(-52.03,-49.941,46.85,3.927);
   for(let j=0;j<4;j++)box(-62.12-j*3.3,1.8,-48.144,.428,3.54,1.34,0x694237)
  }
  // Administration Building. Brick wings, limestone water table, recessed glass and clock tower.
  function arch(f,u,y,r,h,v){
   const p=f.pt,b=f.block;
   b(u,y+h/2,v,2*r,h,.097,ink);
   for(let k=-2;k<=2;k++){
    const a=u+k*r*.391;
    for(let j=0;j<3;j++)pane(f,a,y+h*(j+.5)/3,.368*r,h/3-.059,v+.073,j%2?0x344a53:0x49606b)
   }
   for(let j=0;j<20;j++){
    const q=(k,R,V)=>p(u+R*Math.cos(k*Math.PI/20),y+h+R*Math.sin(k*Math.PI/20),V);
    tri(architecture,p(u,y+h,v+.091),q(j,r,v+.091),q(j+1,r,v+.091),0x364857);
    quad(architecture,q(j,r,v+.114),q(j,r+.243,v+.114),q(j+1,r+.243,v+.114),q(j+1,r,v+.114),limestone);
    if(j%4===0)line(p(u,y+h,v+.117),q(j,r,v+.117),.061,ink)
   }
   b(u,y+h,v+.115,r*2+.58,.157,.221,limestone);
   b(u,y,v+.101,r*2+.4,.23,.23,limestone)
  }
  {
   const f=front(7.162,4.854,west),b=f.block;
   cap(f,64.44,15.761);
   for(const y of [1.434,5.24,9.438,13.635])b(0,y,.039,64.56,y===1.434?2.84:.28,.376,limestone);
   for(let j=-4;j<=4;j++){
    const u=j*4.128;
    for(let k=0;k<3;k++){
     const y=4.051+k*4.171;
     b(u,y,-.801,3.402,2.228,.145,ink);
     for(let i=-1;i<=1;i++)pane(f,u+i*1.103,y,1.043,2.08,-.705,0x43545a)
    }
    b(u-1.989,8.053,-.482,.575,13.579,1.258,0x934b38)
   }
   for(const u of [-25.68,25.68])arch(f,u,3.01,3.053,8.22,.28);
   for(const s of [-1,1]){
    const side=front(36.442,s<0?-22.067:36.657,s<0?Math.PI:0),c=side.block;
    for(let i=0;i<3;i++){
     const y=4.212+i*4.108;
     for(const e of [-1,1])officeWindows(side,e*11.723,y,3,1.71,1.491,2.27,.126)
    }
    if(s<0){
     const g=front(36.267,-22.184,Math.PI);
     arch(g,0,7.368,3.579,2.984,.193);
     for(const u of [-1.397,0,1.397])bay(g,u,1.281,true,.244,3.341,.452);
     g.label('JOHNSON COUNTY',0,4.456,.317,6.78,.675,'#814232','#ffefd3');
     const p=g.pt;
     tri(architecture,p(-7,15.764,.197),p(7,15.764,.197),p(0,19.984,.197),limestone);
     for(const k of [-1,1])line(p(k*7.293,15.635,.245),p(0,19.997,.245),.263,ivory,cube);
     pad(36.258,-34.223,13.883,24.033,.095);
     for(let i=0;i<2;i++)for(const e of [-1,1])planter(36.258+e*6,-44.53+i*6.54)
    }
   }
   for(const [x,z,w] of [[18.81,-32.898,9.384],[61.872,-45.213,13.739]]){
    const n=front(x,z,Math.PI);arch(n,0,2.79,2.88,8.716,.209);cap(n,w,15.693)
   }
   // The square shaft has four illuminated faces. Hands follow the game clock.
   const tx=61.98,tz=-38.022;
   box(tx,18.992,tz,8.012,7.236,8.012,0x944735);
   for(const y of [16.316,17.712,22.149,22.783])box(tx,y,tz,8.636,.426,8.636,limestone);
   for(let i=0;i<4;i++){
    const a=i*east,n=front(tx+Math.sin(a)*4.031,tz+Math.cos(a)*4.031,a),p=n.pt;
    n.block(0,20.01,.078,4.221,4.157,.213,ink);
    instance(tube,...p(0,20.01,.209),3.685,.128,3.685,0xffe9ac,0,i%2?0:Math.PI/2,i%2?Math.PI/2:0,districtLight);
    for(let j=0;j<12;j++){
     const t=j*Math.PI/6;
     line(p(1.46*Math.sin(t),20.01+1.46*Math.cos(t),.303),p(1.754*Math.sin(t),20.01+1.754*Math.cos(t),.303),.089,ink,cube)
    }
    const q=new T.Group();q.position.set(...p(0,20.01,.342));q.rotation.y=a;scene.add(q);
    for(const [L,period] of [[1.029,720],[1.337,60]]){
     const hand=new T.Mesh(new T.BoxGeometry(.115,L,.073).translate(0,L/2,0),solidClock);
     q.add(hand);clockHands.push({hand,period})
    }
    tri(architecture,n.pt(-4.47,23,.088),n.pt(4.47,23,.088),[tx,27.997,tz],0x4d5a55)
   }
   instance(tube,tx,28.44,tz,.116,1.448,.116,bronze);
   // The western forecourt, trees and low retaining walls along the trail.
   // The lawn and north walk return around the two projecting wings.
   box(1.608,.007,.1,11.21,.058,79.97,0x7c8b50);
   box(35.7,.013,-39.1,79.64,.052,31.94,0x788649);
   pad(35.41,-50.38,79.828,3.65,.085);
   pad(2.16,-43.54,3.668,14.148,.078);
   pad(36.258,-47.465,9.69,4.397,.082);
   for(const x of [4.77,10.87,25.31,48.23,51.8,71.64])tree(x,-45.42,7.8+rand()*2.49);
   for(const x of [8.6,23.3,48.703,61.795]){
    box(x,.221,-47.41,7.243,.405,.615,0x904331);
    box(x,.449,-47.41,7.284,.089,.695,limestone);
    barrier(x,-47.41,7.28,.66);
    for(let j=-3;j<=3;j++)bush(x+j*.976,.533,-46.696,.83,.69,.63,0x496532,j)
   }
   pad(1.106,4.52,3.11,84.012,.068);
   for(const z of [-24.41,-7.3,9.82,27.04]){
    box(3.969,.214,z,.552,.458,14.921,0x905040);
    box(3.969,.46,z,.656,.071,14.979,limestone);barrier(3.969,z,.59,14.954);
    tree(5.04,z,8.751);tree(5.21,z+4.641,7.737)
   }
   for(const z of [-36.9,-41.9])tree(17.74,z,8.65);
   pad(18.97,68.612,48.61,48.91,.023,0x747470);
   for(const z of [48.42,60.91,76.31,87.24])for(let j=0;j<13;j++)box(1.12+j*3.012,.037,z,.099,.015,5.48,0xd9d7c7)
  }
  // Separated two-way bikeway on the east side, with breaks at Loula and Park.
  function lantern(x,z,flowers){
   const pole=(h,y,d,col=ink)=>instance(tube,x,y,z,d,h,d,col);
   pole(5.34,2.716,.114);pole(.766,.443,.294);
   for(const [y,d] of [[.156,.424],[.777,.312],[.911,.241],[4.91,.199],[5.213,.154]])pole(.124,y,d);
   for(const side of [-1,1]){
    const at=t=>[x,5.017+.322*Math.sin(t*Math.PI)+t*.265,z+side*1.143*t];
    for(let j=0;j<6;j++)line(at(j/6),at((j+1)/6),.057,ink);
    const Z=z+side*1.143;
    instance(pot,x,5.01,Z,.329,.419,.329,0xffdfa1,0,0,0,districtLight);
    instance(pot,x,5.279,Z,.446,.136,.446,ink,0,Math.PI);
    instance(tube,x,4.799,Z,.303,.071,.303,ink);
    for(const s of [-1,1])instance(tube,x,5.014,Z+s*.119,.029,.42,.029,ink);
    if(flowers){
     const c=z+side*.593;
     line([x,3.671,z],[x,3.671,c],.043,ink);
     for(const j of [-1,1])line([x,3.68,c],[x,3.077,c+j*.238],.022,ink);
     instance(pot,x,2.977,c,.589,.365,.589,0x504033);
     bush(x,3.097,c,.447,.339,.457,0x324b1d);
     for(let j=0;j<24;j++){
      const t=j*2.4,r=.238+.159*rand();
      instance(bun,x+Math.cos(t)*r,3.195-.438*rand(),c+Math.sin(t)*r,.131,.139,.124,[0xf6e9c5,0xc62740,0x984585,0xed6249][j%4])
     }
    }
   }
   post(x,z,.19);lamps.push({x,z,h:5.01})
  }
  for(const [a,b] of [[-47.79,93.935],[115.127,216.065]]){
   const m=(a+b)/2,d=b-a;
   box(-10.778,.082,m,2.904,.021,d,0x686968);
   box(-12.679,.154,m,.879,.164,d,0xc6b6a2);
   box(-12.679,.241,m,.55,.014,d,0x985542);
   for(let z=a+.39;z+1.44<b;z+=3.314)box(-10.778,.101,z+.74,.076,.013,1.47,0xe4b249);
   for(let z=a+6.078;z<b-2;z+=24.5){
    for(const s of [-1,1]){
     const x=-10.778+s*.73;
     for(const t of [-1,1])instance(ring,x,.112,z+t*.865,.529,.529,.529,ivory,0,Math.PI/2);
     const mark=(x1,z1,x2,z2)=>line([x+x1,.112,z+s*z1],[x+x2,.112,z+s*z2],.053,ivory);
     mark(0,-.874,.184,.09);mark(.184,.09,0,.873);mark(0,-.874,-.193,-.242);mark(-.193,-.242,.184,.09);mark(-.193,-.242,0,.621);
     mark(0,1.466,0,2.232);for(const j of [-1,1])mark(0,2.25,j*.235,1.974)
    }
   }
   for(let z=a+1;z<b-1;z+=4.2)box(-5.896,.044,z,3.109,.061,4.174,0xb8b4ac);
   for(let z=a+2.593;z<b-1;z+=4.128)box(-26.929,.093,z,1.723,.025,4.102,0xbfb9a9)
  }
  for(const z of [-38, -14, 10, 34, 58, 82, 119, 142, 162, 182, 212])lantern(-12.711,z,true);
  for(const z of [-43,-8,29,53,88,120,156,198])lantern(-26.57,z,false);
  for(const z of [-33,4,33,55,83,115,148,158,214]){
   tree(-7.917,z,7.88+rand());box(-7.917,.091,z,1.084,.119,2.332,0x5e6540)
  }
  for(const z of [121.2,127.4,133.6,139.8,146,152.2,158.4]){
   box(-45.048,.012,z,36.597,.056,6.185,0x6d706e);
   for(let j=0;j<6;j++)box(-36.922-j*3.147,.049,z,.085,.012,5.076,ivory)
  }
  for(const z of [118.91,135.17,151.391])tree(-29.12,z,8.5);
  for(const [x,z,text] of [[-26.96,95.71,'W  LOULA  ST'],[-26.92,-49.82,'W  PARK  ST']]){
   post(x,z,.142);instance(tube,x,1.989,z,.087,3.872,.087,steel);
   for(const a of [0,Math.PI/2]){
    const y=a===0?3.817:3.372;
    box(x,y,z,3.431,.448,.073,0x214837,a);
    for(const dir of [a,a+Math.PI])front(x,z,dir).label(a===0?'S  KANSAS  AVE':text,0,y,.043,3.411,.43,'#174c3b','#fffced')
   }
  }
  // Plantings and service alley behind the businesses opposite 222.
  box(-49.227,.009,198.291,36.221,.057,9.078,0x696763);
  box(-60.79,.015,183.99,2.819,.081,36.291,0x707942);
  for(const z of [164,173,182,191,197,203,211])tree(-60.71,z,7.63+rand()*3.08);
  for(const z of [164,168,172,176,180,184,188,192,196,200,204,208,212]){
   box(-59.68,.852,z,.127,1.718,4.016,0x79614a);
   box(-59.52,.949,z,.176,1.896,.174,0x604b37)
  }
  barrier(-59.68,188,.255,52);
  // Johnson County Square. The art garden sits north of the curved walk.
  // Model the metal faces and deep, painted returns separately, including the two holes.
  function squareGarden(){
   const pearl=0xf7f3ea, path=0xd3cbbd,steel=0x333f44,stone=0xd4bd91;
   const enamel=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:42,specular:0x484441});
   parkLights.push(enamel);
   function oval(x,z,w,d,y,c){
    const at=a=>[x+w*Math.cos(a),y,z+d*Math.sin(a)];
    for(let i=0;i<48;i++)tri(architecture,[x,y,z],at((i+1)*TAU/48),at(i*TAU/48),c)
   }
   // Shift the perimeter slightly with the street grid.
   const turf=document.createElement('canvas');turf.width=turf.height=384;
   const gc=turf.getContext('2d');gc.fillStyle='#818f4d';gc.fillRect(0,0,384,384);
   gc.fillStyle='#4c66282a';gc.fillRect(0,0,192,384);
   for(let i=0;i<21000;i++){
    gc.fillStyle=['#cad28766','#344d2f59','#a3a4547a','#5b60215e'][i%4];
    gc.fillRect(rand()*384,rand()*384,1+rand()*2,rand()*6+2)
   }
   const lawn=architecture.clone();lawn.map=new T.CanvasTexture(turf);lawn.map.wrapS=lawn.map.wrapT=T.RepeatWrapping;lawn.map.anisotropy=4;lawn.map.colorSpace=T.SRGBColorSpace;
   quad(lawn,[-7,.044,-205],[-8,.044,-54],[80,.044,-54],[78,.044,-205],0xffffff,[0,0,0,24,13,24,13,0]);
   pad(36.2,-56.77,88.66,4.21,.067);
   pad(36.9,-203.61,85.12,4.12,.079);
   pad(-4.05,-129.817,3.92,145.21,.073);
   pad(77.79,-129.914,4.3,144.41,.069);
   const promenade=t=>[36-25.5*Math.sin(Math.PI*t)+4.1*t,-53.31-149.1*t];
   for(let i=0;i<86;i++){
    const edge=(n,u,h)=>{
     const t=n/86,[x,z]=promenade(t),s=(-25.5*Math.PI*Math.cos(t*Math.PI)+4.1)/149.1,
       d=u/Math.hypot(1,s);return [x+d,h,z+s*d]
    };
    for(const [lo,hi,c] of [[-4.56,-4.2,0x867c71],[-4.2,4.2,i%3?path:0xcec6b9],[4.2,4.56,0x867c71]])
     quad(architecture,edge(i,lo,.085),edge(i,hi,.085),edge(i+1,hi,.085),edge(i+1,lo,.085),c);
    quad(architecture,edge(i,-4.2,.09),edge(i,4.2,.09),edge(i+.016,4.2,.09),edge(i+.016,-4.2,.09),0x938c84);
    if(i%6===3&&i<65){
     const [x,,z]=edge(i,-5.4,0);
     instance(tube,x,1.59,z,.127,3.12,.127,steel);post(x,z,.14);
     instance(tube,x,3.474,z,.259,1.44,.259,0xfff0c7,0,0,0,districtLight);
     lamps.push({x,z,h:3.62})
    }
   }
   // A broad crossing leads from the approach on Kansas to the performance lawn.
   pad(22.197,-175.121,53.3,5.218,.096);
   pad(60.42,-173.76,36.741,4.468,.094);
   for(let i=0;i<26;i++)box(-2+i*1.904,.099,-175.121,.026,.006,5.23,0x8e8781);
   oval(15,-182.41,11.89,4.942,.111,0x9f8562);
   oval(15,-182.41,11.671,4.755,.116,0x775842);
   for(let i=0;i<7;i++){
    const x=5.68+2.82*i,z=-187.47+.019*(x-15)**2;
    box(x,.369,z,2.733,.526,1.325,stone,.033*(15-x));barrier(x,z,2.716,1.33)
   }
   const makeLetter=(x,z,twist,tilt)=>{
    const a=Math.cos(twist),s=Math.sin(twist);
    return (u,y,v)=>{
     const U=u+tilt*(y-1.37);
     return [x+a*U+s*v,.147+y,z-s*U+a*v]
    }
   };
   const depth=.6096, H=2.7432;
   function glyph(p,pts,col){
    const vertex=(i,v)=>p(...pts[i],v);
    const tris=T.ShapeUtils.triangulateShape(pts.map(([x,y])=>new T.Vector2(x,y)),[]);
    for(const [a,b,c] of tris){
     tri(enamel,vertex(a,depth),vertex(b,depth),vertex(c,depth),pearl);
     tri(enamel,vertex(c,-depth),vertex(b,-depth),vertex(a,-depth),pearl)
    }
    for(let i=0;i<pts.length;i++){
     const j=(i+1)%pts.length;
     quad(enamel,vertex(i,depth),vertex(j,depth),vertex(j,-depth),vertex(i,-depth),col)
    }
   }
   const j=new T.Shape();
   j.moveTo(-.576,H);j.lineTo(.765,H);j.quadraticCurveTo(1.245,H,1.214,2.375);
   j.quadraticCurveTo(1.161,2.035,.819,2.012);j.lineTo(.819,1.027);
   j.bezierCurveTo(.819,-.393,-1.268,-.324,-1.303,.836);
   j.bezierCurveTo(-1.287,1.304,-.681,1.367,-.508,.962);
   j.bezierCurveTo(-.383,.627,-.095,.73,-.095,1.02);
   j.lineTo(-.095,2.012);j.lineTo(-.576,2.012);
   j.bezierCurveTo(-1.193,2.012,-1.15,H,-.576,H);
   glyph(makeLetter(9.385,-182.31,-.074,-.214),j.getPoints(12).slice(0,-1).reverse().map(v=>[v.x,v.y]),0xffda19);
   barrier(9.38,-182.31,2.678,1.284);
   for(const [k,x,z,color,angle,lean] of [[1,13.033,-182.24,0xea3746,-.07,.083],[2,16.827,-182.529,0x19b568,.025,-.069],[3,20.536,-182.4,0x137eba,.133,.102]]){
    const p=makeLetter(x,z,angle,lean),arc=k===2?.575:0;
    const v=(i,inner,side)=>{
     const t=arc+(TAU-2*arc)*i/64;
     return p((inner?.606:1.524)*Math.cos(t),H/2+(inner?.764:H/2)*Math.sin(t),side*depth)
    };
    for(let i=0;i<64;i++){
     for(const f of [1,-1])quad(enamel,v(i,0,f),v(i+1,0,f),v(i+1,1,f),v(i,1,f),pearl);
     for(const d of [0,1])quad(enamel,v(i,d,1),v(i,d,-1),v(i+1,d,-1),v(i+1,d,1),color)
    }
    if(arc)for(const i of [0,64])quad(enamel,v(i,0,1),v(i,0,-1),v(i,1,-1),v(i,1,1),color);
    barrier(x,z,2.99,1.316)
   }
   // Low stage, curved wings and swept metal roof, open toward the lawn.
   pad(44.18,-182.94,27.234,15.561,.545,0xc0afa0);
   box(44.18,.287,-183,27.191,.516,15.56,0x978577);barrier(44.18,-183,27.191,15.56);
   for(let i=0;i<3;i++)box(44.18,.08+.069*i,-174.28-.341*i,16.9,.16+.138*i,.36,0xcdbfaf);
   for(let i=0;i<24;i++){
    const pt=(u,t,h)=>[44.18+u,5.531+.0144*u*u+.779*t+h,-191.576+17.22*t-.015*u*u];
    const a=i*1.231-14.772,b=a+1.231;
    quad(architecture,pt(a,0,.136),pt(a,1,.136),pt(b,1,.136),pt(b,0,.136),0x737982);
    quad(architecture,pt(a,0,0),pt(b,0,0),pt(b,1,0),pt(a,1,0),i%2?0xbab4aa:0xc5bfb5);
    for(const t of [0,1])quad(architecture,pt(a,t,-.076),pt(a,t,.189),pt(b,t,.189),pt(b,t,-.076),0xd5d6d3);
    line(pt(a,0,-.066),pt(a,1,-.066),.086,steel,cube);
    if(i%3===0)box(44.18+a,pt(a,.76,-.183)[1],pt(a,.76,0)[2],.445,.182,.354,0xffffcc,0,districtLight)
   }
   for(let i=-10;i<=10;i++){
    const x=44.18+i*1.047,z=-189.626+.028*(x-44.18)**2,h=5.214+.015*(x-44.18)**2;
    box(x,.469+h/2,z,1.071,h,.47,i%2?0xe3e0d5:0xeae7df,-.055*(x-44.18));
    if(i%3===0)box(x,.829,z+.734,.331,.455,.427,steel)
   }
   for(const s of [-1,1]){
    box(44.18+s*10.336,3.88,-182.68,.846,6.788,7.917,0xd3d1c6);
    for(let i=0;i<4;i++)box(44.18+s*9.82,2.59,-181.337+i*.086,.79,.637,.68,0x222629)
   }
   // History Plaza, eight interpretive panels, fountain and seating grove.
   pad(38.77,-69.66,48.28,22.63,.102,0xc9bfb0);
   for(let i=0;i<8;i++){
    const x=(i<4?16.76:46.792)+(i%4)*4.339,z=i<4?-75.43:-63.629;
    box(x,.814,z,.161,1.49,.164,steel);box(x,1.36,z,1.386,1.01,.148,0x5a6264);
    box(x,1.65,z+.078,1.207,.124,.027,ivory);box(x-.353,1.253,z+.079,.504,.518,.024,0x888580);
    for(let k=0;k<6;k++)box(x+.232,1.054+k*.078,z+.079,.549,.026,.024,0xc4c5b9);
    barrier(x,z,1.389,.18)
   }
   for(const [x,z] of [[20,-68],[26,-68],[48,-73.97]]){
    box(x,.281,z,2.55,.416,1.754,stone);box(x,1.222,z,1.654,1.571,.881,0xa7a18e);
    box(x,1.4,z+.453,.802,.624,.039,0x554d39);barrier(x,z,2.55,1.754)
   }
   const basin=new T.CylinderGeometry(.5,.5,1,48);
   for(const [r,y,h,c] of [[7.9,.333,.49,stone],[7.13,.581,.036,0x51818a],[2.361,.799,.48,0x898275],[1.62,1.18,.44,0x786d5a]])
    instance(basin,38.139,y,-69.416,r,h,r,c);
   for(let k=0;k<12;k++){
    const a=k*TAU/12;
    for(let i=0;i<9;i++){
     const pt=t=>[38.139+Math.cos(a)*(1.028+2.11*t),1.146-t*.52+3.77*t*(1-t),-69.416+Math.sin(a)*(1.028+2.11*t)];
     line(pt(i/9),pt((i+1)/9),.031,0xabcdda)
    }
   }
   barrier(38.139,-69.416,7.87,7.87);
   for(const x of [54.59,62.21,69.94])for(const z of [-87,-96,-105]){
    oval(x,z,1.553,1.546,.065,0x755642);tree(x,z,5.548+rand()*1.42);seat(x,z+2.43)
   }
   for(const [x,z,h] of [[2,-87,13],[3,-112,11],[1,-144,14],[71,-136,12],[72,-165,10],[6,-196,6],[61,-192,7],[70,-190,7],[73,-180,8],[74,-70,8],[11,-61,9],[64,-69,9]])tree(x,z,h);
   for(const x of [1.53,28.52,59.302,69.415]){
    const z=-176.9;
    instance(tube,x,1.808,z,.191,3.502,.191,steel);instance(tube,x,4.107,z,.306,1.698,.306,0xffe9bc,0,0,0,districtLight);
    lamps.push({x,z,h:4.107});post(x,z,.167)
   }
   for(let i=0;i<66;i++){
    const x=-.953+rand()*.55,z=-61.8-i*1.552;
    bush(x,.343,z,.594,.433,.834,i%3?0x536729:0x73823c,i)
   }
   for(const z of [-63,-86,-114,-139,-164,-196])lantern(-7.45,z,true);
   for(const x of [2,10,18,26,34,42,50,58,66,74])seat(x,-199.52);
  }
  squareGarden();
  return finishes
 }
