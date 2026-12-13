  // From Parker to Persimmon. Keep the corridor's two separate carriageways.
  function throughHedge(){
   const extension=segments.filter(s=>s.road.extension);
   const avenue=extension.filter(s=>s.name==='West Santa Fe Street');
   function center(x,side){
    for(const s of avenue){
     if(s.dx*side<0||x<Math.min(s.a[0],s.b[0])||x>Math.max(s.a[0],s.b[0]))continue;
     return s.a[1]+(x-s.a[0])*s.dz/s.dx
    }
    return side<0?-256:-244
   }
   function openSite(x,z,gap){
    return !extension.some(q=>project(x,z,q).dist<q.w*.5+gap)&&
     !data.hedge.homes.some(([u,v,w,d])=>Math.abs(x-u)<w*.5+gap&&Math.abs(z-v)<d*.5+gap)&&
     !data.hedge.blocks.some(([u,v,w,d])=>Math.abs(x-u)<w*.5+gap&&Math.abs(z-v)<d*.5+gap)
   }
   ground(-2330,-277,2178,570,-.012);
   for(const stream of data.hedge.water){
    ribbon(stream,5.8,.011,0x485c49);ribbon(stream,4,.013,0x547676)
   }
   for(const s of avenue){
    const n=s.road.lanes||2,v=s.w/n;
    for(let j=1;j<n;j++){
     const o=v*j-s.w/2;
     for(let u=1.85;u<s.len-1.5;u+=11.88)strip(s,.134,.081,0xe9e3cf,solid,u,Math.min(s.len-.2,u+3.62),o)
    }
    strip(s,.155,.081,0xe5ac42,solid,0,s.len,s.w/2-.21);
    strip(s,.122,.083,0xdfd8cb,solid,0,s.len,-s.w/2+.22);
    // Fine tyre wear on the travelled lanes.
    for(let j=0;j<n;j++)for(const q of [-.815,.815]){
     strip(s,.387,.056,0x484b52,pavement,0,s.len,v*(j+.5)-s.w/2+q)
    }
   }
   const crosses=[[-1475,'WEST MARKET'],[-1780,'SAXONY DR'],[-2014,'OLATHE VIEW RD'],[-2167,'NORMANDY ST'],[-2369,'JANELL DR'],[-2530,'HEDGE LN'],[-2832,'S HEDGE LN'],[-3150,'PERSIMMON DR']];
   for(let x=-1249;x> -3240;x-=5){
    const north=center(x,-1),south=center(x,1);
    if(crosses.some(([X])=>Math.abs(x-X)<16)||Math.abs(x+2270)<9||Math.abs(x+1604)<5)continue;
    const w=south-north-(x> -1476?11.75:8.23);
    if(w>.52){
     box(x,.091,(north+south)/2,5.01,.177,w,0xb0a699);
     box(x,.182,(north+south)/2,4.984,.026,w-.308,w>2?0x768246:0xa77c66)
    }
   }
   for(const [x,name] of crosses){
    for(const side of [-1,1]){
     const Z=center(x,side),z=Z+side*10.65,X=x+side*10.27;
     for(let j=-3;j<=3;j++)box(X-side*.8,.105,Z+j*1.058,2.51,.018,.578,cream);
     const f=front(X,z,side<0?east:west);
     const s=side<0?1:-1;
     f.label(name,side<0?-2.85:-2.85,6.491,.175,5.4,.867,'#175644','#fffaef');
     post(X,z,.201);instance(tube,X,3.607,z,.231,7.214,.231,steel);
     line([X,7.147,z],[X,7.147,z+s*13.366],.215,steel);
     for(const j of [8.73,12.5]){
      f.block(-j,6.412,0,.583,1.45,.536,ink);
      for(let i=0;i<3;i++){
       const y=6.868-i*.454;
       instance(tube,...f.pt(-j,y,.291),.337,.085,.337,[0x771712,0x5e4816,0x67ffbd][i],0,0,east,i===2?districtLight:solid);
       f.block(-j,y+.187,.357,.412,.037,.244,ink)
      }
     }
    }
   }
   function light(x,z,k){
    const a=[x,8.13,z],b=[x,9.945,z+k*3.74];
    post(x,z,.17);instance(pot,x,4.28,z,.247,8.448,.247,0x656968,0,Math.PI);
    for(let i=0;i<7;i++){
     const at=t=>[x,a[1]+1.815*Math.sin(t*1.57),z+k*t*3.74];
     line(at(i/7),at((i+1)/7),.116,steel)
    }
    box(...b,.49,.153,1.08,ink);box(x,9.839,b[2],.415,.069,.961,0xffebbd,0,districtLight);
    lamps.push({x,z:b[2],h:9.81})
   }
   for(const side of [-1,1]){
    for(let x=-1325-(side>0?21:0);x> -3250;x-=67.61){
     const z=center(x,side)+side*8.21;
     if(openSite(x,z,.61))light(x,z,-side)
    }
   }
   // Houses face the nearest side street. Rear elevations have garden fences,
   // decks and upper windows where Santa Fe runs behind the subdivision.
   const siding=[0xe2dace,0xcac6af,0xb0b6ac,0xcac3b6,0x9daab2,0xe3e3dc,0xb1a68c,0x778d98];
   for(const [x,z,w,d,a,id] of data.hedge.homes){
    const W=a%2?d:w,D=a%2?w:d,angle=a*east;
    const f=front(x+Math.sin(angle)*D/2,z+Math.cos(angle)*D/2,angle),b=f.block;
    const paint=siding[id%siding.length],height=(x<-2420?id%3!==0:id%5===1)?5.688:3.096;
    shadeBelow(x,z,w*1.45,d*1.44,.023);
    b(0,.184,-D*.5,W+.119,.353,D+.123,0x968879);
    b(0,height-.045,-D*.5,W+.668,.208,D+.667,ivory);
    roof(f,0,.393,W+.76,D+.786,height,Math.min(2.95,W*.23),[0x635654,0x564f4c,0x545156,0x716251][id%4],id%3===1?Math.min(W,D)*.29:0,paint);
    for(let k=0;k<4;k++){
     const A=angle+k*east,U=k%2?D:W,V=k%2?W:D;
     const g=front(x+Math.sin(A)*V/2,z+Math.cos(A)*V/2,A),b=g.block;
     wallSheet(g,0,(height+.27)/2,0,U,height-.27,paint);
     for(const s of [-1,1]){
      b(s*(U/2-.053),height*.5,.013,.109,height,.073,ivory);
      for(let l=0;l<height-2.2;l+=2.55){
       const p=s*U*.259;
       if(k===0&&s===-1&&!l)continue;
       const size=k===0?1.84:1.17;
       b(p,1.721+l,.046,size+.167,1.467,.089,ivory);
       box(...g.pt(p,1.72+l,.098),size,1.28,.035,id%3?0x364c57:0x5a666a,A,districtWindows);
       b(p,1.725+l,.129,size+.1,.046,.04,cream);
       b(p,1.725+l,.12,.054,1.352,.046,cream)
      }
     }
    }
    const garage=Math.min(4.931,W*.431);
    b(-W*.254,1.378,.128,garage,2.607,.126,cream);
    for(let i=0;i<6;i++)b(-W*.254,.329+i*.424,.204,garage-.1,.027,.023,0x9d978b);
    b(.394,1.364,.157,1.153,2.284,.254,id%2?0x564034:0x294048);
    b(.397,1.745,.294,.676,.759,.039,0x4b656a);
    b(.422,.197,.636,2.157,.365,1.544,slab);
    b(.429,2.675,.685,2.42,.176,1.859,ivory);
    for(const sign of [-1,1])b(.429+1.11*sign,1.479,1.486,.112,2.367,.112,ivory);
    if(id%3===1)b(.35*W,height+.745,-D*.75,.852,2.303,.964,0x946a54);
    if(Math.abs(z+250)<56){
     const side=z< -250?-1:1,F=center(x,side)+side*12.67;
     if(Math.abs(z-F)>d*.5+1.41&&openSite(x,F,1.15)){
      box(x,1.006,F,w+.112,1.869,.109,0xa18263);
      for(let k=-w*.5;k<w*.5;k+=.183)box(x+k,1.01,F,.162,1.911,.149,k%2>0?0x987358:0x927358);
      for(let k=-w*.5;k<=w*.5;k+=2.64)box(x+k,1.029,F,.154,2.058,.213,0x806048)
     }
    }
    const side=id%2?1:-1,X=x+(w/2+1.84)*side,Z=z+(rand()-.5)*d;
    if(openSite(X,Z,.7))oakTree(X,Z,6.5+rand()*6.54)
   }
   function lot(x,z,w,d){
    box(x,.008,z,w,.035,d,0x6c6964);
    for(let j=0;j<Math.floor(d/16.21);j++)for(let k=0;k<Math.floor((w-1)/3.09);k++){
     const X=x-w*.5+1.34+3.09*k,Z=z-d*.5+5.6+j*16.21;
     box(X,.036,Z,.086,.011,5.681,0xe6dac0);
     if(k%7===1)box(X+1.48,.071,Z-2.47,1.844,.142,.237,slab);
     if(k%9===3&&j%3===0)light(X,Z-3.94,1)
    }
   }
   for(const args of [[-1296,-122,92,68],[-1381,-218,89,28],[-1451,-199,49,43],[-1512,-217,38,32],[-1534,-281,66,21],[-1413,-401,156,52],[-2245,-324,61,89],[-2717,-334,176,105],[-2908,-156,83,22],[-2878,-165,21,59]])lot(...args);
   for(const [i,[x,z,w,d,h,name]] of data.hedge.blocks.entries()){
    const south=z< -250,side=south?1:-1,frontZ=z+side*d/2;
    const f=front(x,frontZ,south?0:Math.PI),b=f.block;
    const c=[0x9c201a,0x156779,0x982633,0x913124,0x194369,0x196c67,0x653e36,0x134570,0x8e2921,0x32291f,0x533e33,0x504943,0x194577,0x284960,0x414347,0x494847,0x54463a][i];
    shadeBelow(x,z,w*1.28,d*1.28,.027);
    for(let k=0;k<4;k++){
     const A=(south?0:Math.PI)+k*east,U=k%2?d:w,V=k%2?w:d;
     const g=front(x+Math.sin(A)*V/2,z+Math.cos(A)*V/2,A);
     wall(g,0,h/2,.011,U,h,(i>=14||i===0||i===1||i===7)?pale:clay);
     g.block(0,h-.284,.129,U+.196,.429,.321,c)
    }
    b(0,h-.062,-d/2,w+.545,.189,d+.373,0x575755);
    for(let n=0;n<Math.min(8,w/13);n++)b(n*12-w*.5+5,h+.535,-d*.639,2.898,1.087,1.947,0x9b9e9d);
    if(i===14||i===15){
     // Long light/dark panel rhythm and two levels of vertical punched windows.
     for(let k=0;k<Math.floor(w/2);k++){
      const u=k*2-w/2+1,gray=Math.abs(u)>30;
      b(u,8.88,.365,1.976,9.25,.709,(gray?[0x645653,0x594c49,0x72615c]:[0xe9e5da,0xb9babc,0xd0ced2])[k%3]);
      if(k%3!==1)for(const y of [6.44,10.976]){
       b(u,y,.731,1.119,2.742,.088,0x21262c);
       box(...f.pt(u,y,.805),.953,2.593,.062,0x415767,0,districtWindows);
       b(u,y+.751,.863,1.033,.064,.074,0x878680)
      }
      if(k%3===0)b(u,2.03,.37,.647,4.133,.941,limestone)
     }
     if(i===14){
      b(11,3.954,2.07,30.31,.316,4.109,ivory);
      for(let k=0;k<8;k++)bay(f,-2.16+k*3.65,3.361,k===3||k===4,.176,3.277,.549,0x344c59);
      f.label('OLATHE  WEST',11,4.352,2.981,20.65,1.634,'#22384e','#eaeef6');
      for(const u of [-2,11,24])b(u,1.873,3.79,.284,3.731,.284,steel)
     }
    }else if(i===0){
     b(0,4.71,.316,46.05,.31,.605,0xd73029);
     for(let k=0;k<6;k++){
      const u=-5.5+k*4.64;
      b(u,2.033,.091,4.189,4.1,.136,0x343639);
      for(let j=0;j<5;j++){
       b(u,.475+j*.771,.187,3.937,.718,.176,0xbcbcb5);
       for(let v=-2;v<=2;v++)b(u+v*.738,.457+j*.771,.287,.649,.513,.019,j>0?0x344854:0x969d9e)
      }
     }
     bay(f,-15.15,10.95,false,.192,2.83);bay(f,-8.94,1.37,true);
     f.label('Firestone',-14.91,4.129,.737,11.181,1.987,'#f4f1e9','#b0161e');
    }else if(i===11){
     roof(f,0,.62,w+1.08,d+.828,h,4.87,0x536473);
     bay(f,0,6.6,true,.196,3.45);
     b(0,6.888,.407,.41,4.117,.415,ivory);b(0,7.531,.406,2.722,.454,.405,ivory);
    }else{
     const count=Math.min(7,Math.floor(w/3.218));
     for(let j=0;j<count;j++)bay(f,(j-(count-1)/2)*3.125,2.99,j===Math.floor(count/2),.21,2.776,.166);
     b(0,3.326,.573,3.14*count+.74,.253,1.243,c);
     if(name)f.label(name,0,h-1.32,.353,Math.min(w*.887,Math.max(8,name.length*.844)),1.29,'#'+c.toString(16).padStart(6,'0'),'#fcf4e6')
    }
   }
   const marker=(x,z,text,color,w,h)=>{
    const F=front(x,z,0);
    F.block(0,.46,0,w+.487,.87,1.09,0x877460);
    F.block(0,h*.5+.68,0,w+.13,h+.128,.6,ivory);
    F.label(text,0,h*.5+.69,.332,w,h,color,'#fff8e6');
    barrier(x,z,w+.487,1.11);shadeBelow(x,z,w*1.55,3.974)
   };
   marker(-2906,-273.8,'OLATHE  WEST','#1e3852',11.42,1.834);
   marker(-2297,-272.6,'WESTSIDE  CHURCH','#474447',8.739,1.788);
   marker(-1549,-270,'Firestone','#9e2321',6.938,1.253);
   marker(-1611.2,-270.1,'ROLLING RIDGE TRAIL','#245741',5.125,.874);
   const plaza=front(-1443,-226.09,Math.PI);
   plaza.block(0,2.408,0,8.47,4.82,.768,0x67493c);
   for(const [k,n] of ['WEST MARKET','Price Chopper','First Watch'].entries())plaza.label(n,0,3.982-k*1.381,.407,7.72,1.197,['#584130','#9d3032','#196c60'][k],'#fff8dc');
   barrier(-1443,-226.09,8.47,.768);
   // Split-rail creek bridge, trailhead and densely planted riparian strip.
   for(const side of [-1,1]){
    const z=center(-1619,side)+side*6.122;
    for(let j=0;j<14;j++)box(-1639+j*2.317,.757,z,.214,1.47,.177,0x736f68);
    for(const y of [.479,.92,1.451])box(-1624,y,z,31.38,.118,.144,0xabb2ad)
   }
   for(const [A,B,Z,D,n] of [[-1655,-1577,-423,133,78],[-1649,-1569,-222,125,70],[-1984,-1784,-318,37,69],[-2418,-2191,-429,112,43],[-3024,-2654,-290,17,41],[-3239,-3021,-196,81,62],[-1441,-1262,-319,33,33],[-3187,-3069,-465,120,27],[-2928,-2622,-176,42,28],[-2420,-1813,-227,105,83]]){
    for(let i=0;i<n;i++){
     const x=A+rand()*(B-A),z=Z+rand()*D;
     if(openSite(x,z,1.63)&&!(Math.abs(x+1603)<3||Math.abs(x+2906)<8))oakTree(x,z,7.108+rand()*8.9)
    }
   }
   for(let x=-1437;x> -3130;x-=19+rand()*15){
    const z=center(x,1)+14.774;
    if(!openSite(x,z,1.38))continue;
    for(let k=-2;k<=2;k++)bush(x+k*.799,.394,z,.664,.458,.685,0x517142,k)
   }
  }
  throughHedge();
