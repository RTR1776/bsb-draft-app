  // Model in metres. Positive local V faces the road. North side looks south.
  function surface(w,h,draw,lit=false){
   const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
   const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   return lit?new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}):new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,vertexColors:true})
  }
  function speckle(g,w,h,amp){
   const im=g.getImageData(0,0,w,h);
   for(let i=0;i<im.data.length;i+=4){
    const v=(rand()+rand()-1)*amp;
    im.data[i]+=v;im.data[i+1]+=v;im.data[i+2]+=v
   }
   g.putImageData(im,0,0)
  }
  function skin(f,u,y,v,w,h,m){
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);
   mesh.position.set(...f.pt(u,y,v));
   const vec=f.pt(0,0,1),o=f.pt(0,0,0);
   mesh.rotation.y=Math.atan2(vec[0]-o[0],vec[2]-o[2]);scene.add(mesh);
   return mesh
  }
  // Remember the real pane so a collision can take it out of its frame.
  const clearPane=new T.MeshPhongMaterial({color:0x96bbc3,transparent:true,opacity:.18,shininess:115,specular:0xabbec8,side:T.DoubleSide,depthWrite:false});
  function windowGlass(f,u,y,v,w,h){
   const pane=skin(f,u,y,v,w,h,clearPane);
   breakables.push({pane,w,h})
  }
  const lap=surface(512,512,(c,w,h)=>{
   for(let j=0;j<16;j++){
    const g=c.createLinearGradient(0,j*32,0,j*32+32);
    for(const [k,col] of [[0,'#716f69'],[.067,'#c1c1bb'],[.235,'#e1e1dc'],[.87,'#f8f8f6'],[1,'#fff']])g.addColorStop(k,col);
    c.fillStyle=g;c.fillRect(0,j*32,w,32);
   }
   speckle(c,w,h,9)
  });
  const shingle=surface(768,512,(g,w,h)=>{
   for(let j=0;j<16;j++)for(let i=-1;i<12;i++){
    const x=64*i+(j*23)%64,y=32*j,l=164+68*rand();
    g.fillStyle='rgb('+[l,l-3,l-7].join(',')+')';g.fillRect(x,y,64,32);
    g.fillStyle='#241e1557';g.fillRect(x,y,64,4);g.fillRect(x,y,1,32);
    g.fillStyle='#fff3da30';g.fillRect(x,y+30,64,2)
   }
   speckle(g,w,h,51)
  });
  const turf=surface(512,512,(g,w,h)=>{
   g.fillStyle='#849057';g.fillRect(0,0,w,h);
   for(let j=0;j<55;j++){
    g.fillStyle=j%2?'#53442317':'#d9c97a1b';
    g.beginPath();g.arc(rand()*w,rand()*h,rand()*75,0,TAU);g.fill()
   }
   for(let j=0;j<38000;j++){
    const x=w*rand(),y=h*rand();
    g.fillStyle=['#273b3577','#f3df8680','#848348a0','#4c692eaa'][j%4];
    g.fillRect(x,y,1+rand()*1.8,rand()*6+1)
   }
   speckle(g,w,h,29)
  });
  const soft=surface(128,128,g=>{
   const grad=g.createRadialGradient(64,64,3,64,64,64);
   grad.addColorStop(0,'#1f1b16a1');grad.addColorStop(.54,'#221e1d66');grad.addColorStop(1,'#31292000');
   g.fillStyle=grad;g.fillRect(0,0,128,128)
  },true);soft.transparent=true;soft.depthWrite=false;
  const softTile=new T.PlaneGeometry(1,1);
  function shadeBelow(x,z,w,d,y=.067){
   instance(softTile,x,y,z,w,d,1,0xffffff,0,-Math.PI/2,0,soft)
  }
  function ground(x,z,w,d,h=.021,c=0xffffff){
   quad(turf,[x-w/2,h,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2],[x-w/2,h,z-d/2],c,[0,0,w/6,0,w/6,d/6,0,d/6])
  }
  const ash=0x55504b,cream=0xf0ebde,slab=0xb8b1a4,midnight=0x263739;
  function oakTree(x,z,h){
   tree(x,z,h);shadeBelow(x,z,h*.91,h*.89,.039);
   for(let i=0;i<4;i++){
    const a=i*1.57+h;
    line([x,.33,z],[x+.47*Math.cos(a),.025,z+.47*Math.sin(a)],.122,0x645444)
   }
  }
  const trunk=(x,z)=>{const branch=data.roads.find(r=>r.osmId===129482824).points;
   for(let i=1;i<branch.length;i++){
    const [a,b]=branch[i-1],[c,d]=branch[i];
    if(x>=c)return b+(d-b)*(x-a)/(c-a)
   }return -248
  };
  function wallSheet(f,u,y,v,w,h,color){
   const p=f.pt;
   quad(lap,p(u-w/2,y-h/2,v),p(u+w/2,y-h/2,v),p(u+w/2,y+h/2,v),p(u-w/2,y+h/2,v),color,[0,0,w/2.8,0,w/2.8,h/2.66,0,h/2.66])
  }
  function roof(f,u,z,w,d,base,rise,color,hip=0,fill=cream){
   const p=f.pt;
   function panel(a,b,c,e,width,height){
    quad(shingle,a,b,c,e,color,[0,0,width/3.55,0,width/3.55,height/2.6,0,height/2.6])
   }
   const top=base+rise,a=p(u,top,z-hip),b=p(u,top,z-d+hip);
   line(a,b,.118,color,cube);
   for(const s of [-1,1]){
    const x=u+s*w/2,A=p(x,base,z),B=p(x,base,z-d);
    panel(A,B,b,a,d,Math.hypot(w/2,rise));
    line(A,B,.159,cream,cube);
    line(p(x,base-.086,z),p(x,base-.086,z-d),.087,ash);
    for(const [y,Q,T] of [[z,A,a],[z-d,B,b]]){
     line(Q,T,.137,hip?color:cream,cube);
     if(!hip)line(p(x,base-.133,y),p(u,top-.143,y),.09,0xdad4c6,cube)
    }
   }
   for(const [v,tip] of [[z,a],[z-d,b]]){
    if(hip)tri(shingle,p(u-w/2,base,v),p(u+w/2,base,v),tip,color,[0,0,w/3.55,0,w/7.1,Math.hypot(hip,rise)/2.6]);
    else{
     const q=v===z?v-.132:v+.132;
     tri(lap,p(u-w/2,base-.055,q),p(u+w/2,base-.055,q),p(u,top,q),fill,[0,0,w/2.8,0,w/5.6,rise/2.66]);
     if(rise>1.08){
      const y=base+rise*.47;
      f.block(u,y,q,.578,.456,.07,cream);
      for(let i=0;i<6;i++)f.block(u,y+i*.058-.155,q+.047,.454,.036,.049,ash)
     }
    }
    f.block(u,base-.054,v,w,.142,.174,cream)
   }
  }
  function sash(f,u,y,w,h,n=1,shutters=false){
   const b=f.block;
   b(u,y,.052,w+.185,h+.191,.141,0x746d61);b(u,y,.106,w+.141,h+.137,.09,cream);
   for(let j=0;j<n;j++){
    const U=u+(j-(n-1)*.5)*w/n,W=w/n-.076;
    const v=f.pt(U,y,.164);
    box(...v,W,h-.047,.042,rand()<.53?0x465963:0x344348,Math.atan2(f.pt(0,0,1)[0]-f.pt(0,0,0)[0],f.pt(0,0,1)[2]-f.pt(0,0,0)[2]),districtWindows);
    b(U,y,.202,W,.06,.052,cream);b(U,y+h*.26,.193,.028,h*.486,.032,cream);
    for(let k=0;k<3;k++)b(U,y+h*.39-k*.047,.189,W,.029,.014,0xaba69c);
    if(rand()>.72)b(U-W*.314,y-h*.238,.19,W*.24,h*.415,.026,0xcac4ad)
   }
   b(u,y-h/2-.075,.146,w+.323,.105,.271,cream);
   if(shutters)for(const s of [-1,1])b(u+(w*.5+.288)*s,y,.089,.381,h+.097,.072,0x314343)
  }
  function cottage([x,z,w,d,ref,levels,siding,shape,porch],idx){
   const side=z<trunk(x)?1:-1,a=side===1?0:Math.PI,face=z+side*d/2;
   const f=front(x,face,a),b=f.block,p=f.pt,t=levels===2?6.008:3.216,foundation=.39;
   const roofCol=[0x635f5a,0x514e49,0x827b71,0x695d55,0x6e716e][idx%5];
   b(0,.214,-d/2,w,.42,d,0x9e998f);
   wallSheet(f,0,(t+.396)/2,.002,w,t-.396,siding);
   wallSheet(front(x,z-side*d/2,a+Math.PI),0,(t+.396)/2,0,w,t-.396,siding);
   for(const s of [-1,1]){
    const g=front(x+s*w/2,z,s*east);
    wallSheet(g,0,(t+.396)/2,0,d,t-.396,siding);
    for(const k of [-1,1]){
     g.block(k*(d/2-.047),t*.5,.031,.149,t,.101,cream);
     sash(g,k*d*.263,1.963,1.016,1.39);
     if(levels===2)sash(g,k*d*.263,4.705,1.012,1.314)
    }
    b(s*(w*.5-.032),t*.5,.058,.127,t,.09,cream);
    b(s*(w*.5-.196),t*.5,.147,.098,t,.113,0xc5c5bb)
   }
   b(0,t-.088,-d/2,w+.798,.15,d+.706,0xd5cbbd);
   if(shape==='ranch')roof(front(x+side*(w/2+.437),z,a+east),0,0,d+.775,w+.874,t,Math.min(d*.257,2.96),roofCol,0,siding);
   else roof(f,0,.423,w+.899,d+.881,t,Math.min(3.01,w*(shape==='hip'?.206:.253)),roofCol,shape==='hip'?Math.min(d*.34,w*.437):0,siding);
   const entry=({515:-.84,606:.511,522:1.89,708:.54})[ref]??(idx%3-1)*.654;
   const frame=({515:0x325557,606:0x584a36,522:0x872f27,708:0xecdfcb})[ref]??[0x793e30,0x4a5d55,0x3b4951][idx%3];
   b(entry,1.495,.094,1.25,2.325,.163,cream);b(entry,1.484,.197,1.034,2.171,.098,frame);
   b(entry,2.04,.255,.743,.696,.029,0x35454d);
   for(const e of [-.203,.203])for(const h of [.745,1.305])b(entry+e,h,.242,.331,.475,.026,frame);
   b(entry+.37,1.428,.304,.068,.122,.08,bronze);
   const windows=ref===522?[[-4.39,1.44],[-.76,1.49],[4.007,1.451]]:ref===606?[[3.141,1.729]]:ref===708?[[-5.408,1.148],[2.85,1.132]]:[[-w*.272,Math.min(2.295,w*.19)],[w*.27,Math.min(2.216,w*.19)]];
   for(const [u,W] of windows)sash(f,u,1.886,W,1.54,W>1.6?2:1,idx%5===0);
   if(levels===2)for(const k of [-1,1])sash(f,k*w*.225,4.709,1.708,1.321,2);
   if(porch===4||porch===5){
    const width=porch===4?4.68:3.103,X=porch===4?-2.56:-3.102;
    const g=front(x+X*side,face+side*.697,a);
    g.block(0,1.626,-.404,width,3.18,.81,siding);
    wallSheet(g,0,1.785,.02,width,2.914,siding);
    sash(g,0,1.825,porch===4?2.331:1.39,1.644,porch===4?2:1);
    roof(g,0,.408,width+.714,5.549,3.202,1.295,roofCol,0,siding);
    if(porch===4){
     b(-5.846,1.38,.084,2.707,2.509,.131,0x918679);
     for(let i=0;i<8;i++)b(-5.846,.385+i*.293,.189,2.651,.277,.085,0xc2b49e);
     b(-6.07,2.7,0,3.406,.247,1.162,ash)
    }
   }
   const U=porch===2?0:porch===3?1.93:porch===4?2.393:porch===5?2.118:entry;
   const W=porch===2?w*.777:porch===3?6.81:porch===4?5.297:porch===5?8.216:porch?Math.min(w*.627,5.913):2.053;
   const D=porch?2.1:.837;
   b(U,.231,D/2,W,.449,D,0x9e9488);b(U,.443,D/2,W+.112,.095,D+.06,0xc5bbae);
   for(let j=0;j<2;j++)b(entry,.082*(2-j),D+.233+j*.418,1.836,.164*(2-j),.452,slab);
   if(porch){
    const q=porch===3||ref===515;
    if(q)roof(f,U,D+.361,W+.518,D+.678,2.917,1.442,roofCol,0,siding);
    else{
     const y0=ref===606?3.434:3.225;
     quad(shingle,p(U-W/2-.29,2.859,D+.286),p(U+W/2+.29,2.859,D+.286),p(U+W/2+.29,y0,-.379),p(U-W/2-.29,y0,-.379),roofCol,[0,0,W/3,0,W/3,1,0,1])
    }
    b(U,2.755,D-.003,W+.568,.247,.333,cream);
    for(const s of [-1,1]){
     const u=U+s*(W/2-.182);
     b(u,1.639,D-.173,.146,2.401,.142,cream);
     b(u,.559,D-.173,.217,.264,.228,cream);
     if(porch===3){b(u,.875,D-.173,.466,.849,.469,0x945241);b(u,1.314,D-.173,.51,.076,.501,limestone)}
     if(porch===2||porch===5){
      const lo=s<0?u:entry+.784,hi=s<0?entry-.784:u;
      for(const h of [.64,1.341])b((hi+lo)/2,h,D-.16,hi-lo,.066,.086,ref===515?ink:cream);
      for(let t=lo+.111;t<hi;t+=.19)b(t,.991,D-.164,.038,.702,.038,ref===515?ink:cream)
     }
     post(...[p(u,0,D-.173)[0],p(u,0,D-.173)[2],.161])
    }
    b(entry+.867,2.14,.258,.201,.341,.147,0xffdf9d,true)
   }
   if(idx%3===0){b(w*.302,t+1.008,-d*.627,.727,3.16,.87,0x974f36);b(w*.302,t+2.706,-d*.627,.819,.216,.953,limestone)}
   shadeBelow(x,z,w+7,d+7,.047);
   const curb=trunk(x)+side*-10.55,dist=side*(curb-face);
   if(dist>4&&dist<43){
    const L=dist-D;
    b(entry,.038,D+L/2,1.372,.063,L,slab);
    for(let t=1.2;t<L;t+=1.38)b(entry,.072,D+t,1.366,.008,.022,ash);
    if(ref===606)b(-4.02,.036,dist/2,6.896,.06,dist+.4,0xbfb4a5);
    else if([515,522,405,559,704,511,708,802,830].includes(ref))b(-(w/2+1.764),.032,(dist-5)/2,3.052,.054,dist+5,slab);
    for(const s of [-1,1])for(let j=0;j<4;j++){
     const q=p(U+s*(W*.461+rand()),.393,D+rand());
     bush(...q,.441,.419,.483,j%2?0x5c7138:0x2e5327,j);
     if(ref===522||idx%4===0)for(let k=0;k<6;k++)instance(bun,q[0]+rand()*.527-.26,.711+rand()*.235,q[2]+rand()*.424,.102,.093,.102,k%2?0xf4bd3e:0xe8dbbf)
    }
    if(idx%2===1||ref===522){
     const v=p(w*.318,.1,dist*.661);oakTree(v[0],v[2],6.4+rand()*6.8)
    }
   }
  }
  // Park loop and the path west of North Iowa use the county trail centerlines.
  function ribbon(points,width,h,col,mat=architecture){
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<.04)continue;
    strip({a,b,dx,dz,len},width,h,col,mat);
    if(j>1)disc(...a,width/2,h+.0008,col)
   }
  }
  function westEnd(){
   ground(-795,-231,1120,261,.016);
   ground(-270,-232,310,222,.017);
   for(const t of data.west.trails)ribbon(t,2.66,.074,0xc6bca9);
   const sf=data.roads.find(r=>r.osmId===129482824);
   for(let j=1;j<sf.points.length;j++){
    const a=sf.points[j-1],b=sf.points[j],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    for(const s of [-1,1]){
     if(s>0&&b[0]<-440)continue;
     const n=Math.ceil(d/2.55);
     for(let k=0;k<n;k++){
      const x=a[0]+(b[0]-a[0])*(k+.5)/n,z=trunk(x)+10.019*s;
      if(segments.some(q=>q.name!==sf.name&&project(x,z,q).dist<q.w/2+1))continue;
      box(x,.032,z,d/n-.018,.047,2.091,0xb5aca0,-Math.atan((a[1]-b[1])/(a[0]-b[0])))
     }
    }
   }
   // The split approaches flare at Marion and Parker. Add dedicated lane arrows.
   for(const s of segments){
    if(s.road.extension||!s.road.oneway||s.a[0]> -1002||s.len<16)continue;
    const u=s.dx/s.len,v=s.dz/s.len,a=Math.atan2(u,v);
    for(const k of [-1,1])for(let j=2;j<s.len-1;j+=10)strip(s,.121,.098,0xe5dfcb,architecture,j,Math.min(j+3,s.len),k*s.w/6);
    if(s.len>42)for(const k of [-1,0,1]){
     const x=s.b[0]-u*17+v*k*s.w/3,z=s.b[1]-v*17-u*k*s.w/3;
     box(x,.106,z,.24,.013,3.094,cream,a);
     for(const side of [-1,1])box(x+.949*u+.297*v*side,.108,z+.949*v-.297*u*side,.219,.013,1.354,cream,a-side*.46)
    }
   }
   for(const x of [-1248,-1191,-1101,-1051]){
    box(x,.11,-247.97,x===-1191?33:22,.193,2.426,slab);
    box(x,.21,-247.97,x===-1191?32.8:21.8,.019,1.887,0x886852)
   }
   // Timber utilities along the older lots, with sag between spans.
   let prev;
   for(const x of [-243,-277,-310,-345,-382,-414,-447,-485,-507,-546,-578,-602,-637,-667,-696,-733,-769,-794,-831,-874,-899,-928,-961,-991]){
    const z=trunk(x)-12.54;
    post(x,z,.18);instance(tube,x,4.91,z,.27,9.85,.27,0x73503a);
    box(x,9.016,z,.149,.177,2.98,oak);
    for(const off of [-1.25,0,1.25]){
     instance(tube,x,9.2,z+off,.144,.321,.144,0x455249);
     if(prev){
      const at=u=>[x+(prev[0]-x)*u,9.29+.44*(off===0)-.892*Math.sin(Math.PI*u),z+(prev[1]-z)*u+off];
      for(let j=0;j<7;j++)line(at(j/7),at((j+1)/7),.026,0x393734,cube)
     }
    }
    if(Math.abs(x)%3===1)instance(tube,x+.312,7.542,z,.626,.957,.626,0xabab9d);
    prev=[x,z]
   }
   for(const side of [-1,1])for(const x of [-184,-262,-340,-405,-484,-557,-635,-701,-772,-848,-934,-1000,-1086,-1180,-1256]){
    const z=trunk(x)+side*(x< -1012?16:9.469);
    const S=0x666d70;
    post(x,z,.17);instance(pot,x,4.41,z,.208,8.76,.208,S,0,Math.PI);
    instance(tube,x,.31,z,.386,.611,.386,ink);
    const at=t=>[x,7.986+1.271*Math.sin(1.67*t),z-side*t*3.807];
    for(let j=0;j<7;j++)line(at(j/7),at((j+1)/7),.095,S);
    const q=at(1);
    box(...q,.413,.158,.89,ink);box(q[0],9.146,q[2],.364,.082,.829,0xffce88,0,districtLight);
    lamps.push({x,z:q[2],h:9.14})
   }
   // Fairview Community Garden, fenced growing rows and a garden shed.
   for(let i=0;i<10;i++)for(let j=0;j<3;j++){
    const x=-345.9-i*3.581,z=-253.8-j*8.419;
    box(x,.145,z,2.788,.252,7.319,oak);box(x,.279,z,2.516,.053,7.062,0x614634);
    for(let k=0;k<7;k++)bush(x+.697*(k%2?1:-1),.513,z-3+k,.537,.315+rand()*.277,.5,[0x48622c,0x6d8032,0x2c5a31][i%3],k)
   }
   for(let j=0;j<16;j++){
    const x=-383+j*2.71;
    box(x,.738,-248,.112,1.476,.112,0x604534);
    for(const h of [.593,1.269])box(x+1.325,h,-248,2.752,.118,.09,0x886447)
   }
   barrier(-361.34,-248,43.6,.184);
   front(-362.1,-247.71,0).label('FAIRVIEW COMMUNITY GARDEN',0,1.164,0,5.618,.697,'#304e37','#fff8dd');
   // Railroad crossing at the west edge of the county campus.
   for(const [x,z,s] of [[-112.5,-216,-1],[-131.2,-235.4,1]]){
    post(x,z,.235);instance(tube,x,2.719,z,.166,5.409,.166,steel);
    const f=front(x,z,east*s),b=f.block;
    for(const k of [-1,1]){
     line(f.pt(-1,4.378+k*.517,0),f.pt(1,4.378-k*.517,0),.183,cream,cube);
     instance(tube,...f.pt(.47*k,3.229,.11),.594,.171,.594,ink,0,0,Math.PI/2);
     instance(tube,...f.pt(.47*k,3.229,.223),.336,.082,.336,0x7b1e17,0,0,Math.PI/2);
     b(.47*k,3.427,.287,.449,.061,.287,ink)
    }
    b(0,1.101,.115,.667,.722,.555,0x858880);
    for(let j=0;j<15;j++)b(.41,1.646+j*.475,.157,.167,.477,.109,j%2?red:ivory)
   }
   for(const x of [-124.8,-120.1]){
    box(x,.092,-225.6,2.813,.04,18.113,0x4b4642);
    for(const s of [-1,1])box(x+s*.711,.129,-225.6,.109,.047,18.113,0x99938d)
   }
   for(const [x,z,name] of [[-229,-237,'WALNUT'],[-331,-237,'PINE'],[-434,-239,'IOWA'],[-527,-253,'LINCOLN'],[-621,-255,'LOGAN'],[-721,-255,'CLINTON'],[-820,-255,'MONROE'],[-920,-256,'TROOST'],[-1020,-264,'MARION'],[-1238,-268,'PARKER']]){
    if(x> -535)continue;
    post(x,z,.18);instance(tube,x,3.784,z,.178,7.56,.178,steel);
    line([x,7.32,z],[x,7.32,z+11],.171,steel);
    front(x,z+2.53,east).label('N  '+name+'  ST',0,6.737,.114,4.716,.826,'#1d5642','#fff');
    for(const u of [6.63,10.73]){
     box(x,6.63,z+u,.46,1.512,.672,ink);
     for(let j=0;j<3;j++){
      const y=7.108-.48*j;
      instance(tube,x+.254,y,z+u,.365,.136,.365,[0x6f211d,0x7f5e1f,0x75e895][j],0,0,east,j===2?districtLight:solid);
      box(x+.334,y+.194,z+u,.37,.043,.399,ink)
     }
    }
   }
   for(const [x,z] of [[-1201,-228],[-1239,-228],[-1201,-268]]){
    post(x,z,.134);instance(tube,x,3.977,z,.251,7.933,.251,0x575b5c);
    const way=z< -240?1:-1;
    box(x,7.835,z+8*way,.238,.225,16,steel);
    for(let j=0;j<3;j++){
     const Z=z+(6+j*4)*way;
     box(x,6.964,Z,.48,1.52,.712,ink);
     for(let k=0;k<3;k++)instance(tube,x-.259,7.43-k*.458,Z,.346,.107,.346,k===2?0x74ec97:k===1?0x89652c:0x641c14,0,0,east,k===2?districtLight:solid)
    }
    front(x,z+3.1*way,-east).label('N PARKER ST',0,7.15,.157,4.114,.884,'#165540','#fff')
   }
   // Canopy follows the creek. Preserve the open lawn between the trail and Santa Fe.
   for(let j=0;j<63;j++){
    const x=-1009+rand()*326;
    oakTree(x,-162+rand()*29+Math.sin(x/46)*9,9+rand()*8)
   }
   for(const [x,z] of [[-303,-270],[-270,-263],[-264,-202],[-308,-201],[-374,-190],[-428,-199],[-459,-200],[-480,-175],[-557,-184],[-621,-203],[-646,-190],[-664,-195],[-728,-210],[-758,-185],[-847,-211],[-948,-214],[-1121,-206],[-1174,-203],[-1200,-175],[-257,-274],[-315,-265],[-578,-291],[-638,-280],[-794,-297],[-852,-271],[-897,-274]]){
    if(!data.west.homes.some(([X,Z,w,d])=>Math.abs(x-X)<w*.5+1.1&&Math.abs(z-Z)<d*.5+1.1))oakTree(x,z,7+rand()*6.73)
   }
   for(let x=-1013;x< -452;x+=8+rand()*9){
    if(segments.some(s=>project(x,-327,s).dist<7))continue;
    oakTree(x,-331-rand()*18,10+rand()*9)
   }
   data.west.homes.forEach(cottage);
   parkDepot();retail();
  }
  function parkDepot(){
   const f=front(-774,-193.71,.536),b=f.block,p=f.pt;
   b(0,.136,0,10.42,.205,6.38,slab);
   for(const s of [-1,1]){
    for(const u of [-4.69,0,4.69]){
     b(u,1.738,s*2.567,.279,3.39,.279,0x5f3926);
     b(u,.634,s*2.567,.672,1.07,.672,0x965337);
     b(u,1.192,s*2.567,.748,.113,.748,limestone);
     const q=p(u,0,s*2.567);post(q[0],q[2],.342)
    }
    for(let i=-4;i<=4;i++)line(p(i*1.31,3.23,s*3.451),p(i*1.31,5.339,0),.144,oak,cube);
    b(0,3.221,s*2.658,11.1,.312,.257,0x66351b);
    quad(shingle,p(-5.861,3.368,s*3.594),p(5.861,3.368,s*3.594),p(5.861,5.445,0),p(-5.861,5.445,0),0x966347,[0,0,4,0,4,2,0,2]);
    for(const u of [-2.372,2.372]){
     b(u,.985,s*1.132,2.478,.105,.882,oak);
     for(const e of [-1,1])b(u,.583,s*1.132+e*.673,2.478,.113,.246,oak)
    }
   }
   // Timber locomotive, stack, cab, carriage, ties, hubs and cowcatcher.
   const x=-748.4,z=-204.45;
   for(const [w,h,c] of [[19,.09,0xbda886],[18,.102,0x466e35]])instance(basinGeo,x,h,z,w,.025,w*.658,c);
   for(let k=-5;k<=5;k++)box(x+k,.139,z,.281,.122,3.033,oak);
   for(const s of [-1,1]){
    box(x,.233,z+s*.886,11.647,.103,.102,steel);
    for(let k of [-3.764,-2.482,-1.067,1.778,3.35]){
     instance(basinGeo,x+k,.733,z+s*.984,1.058,.245,1.058,0x232727,0,east);
     instance(basinGeo,x+k,.733,z+s*1.133,.71,.092,.71,red,0,east);
     instance(basinGeo,x+k,.733,z+s*1.197,.326,.121,.326,0xe6b147,0,east)
    }
   }
   box(x-1.942,1.137,z,5.329,.291,2.208,0x923025);
   instance(basinGeo,x-2.927,1.857,z,1.462,3.52,1.462,ink,0,0,east);
   instance(basinGeo,x-4.749,1.857,z,1.322,.193,1.322,red,0,0,east);
   instance(basinGeo,x-4.859,1.857,z,1.084,.146,1.084,ink,0,0,east);
   instance(pot,x-3.85,2.822,z,.763,.923,.763,ink);instance(tube,x-3.85,3.327,z,.812,.168,.812,red);
   for(const u of [-.55,2.721]){
    box(x+u,1.272,z,2.448,.758,1.954,0xa22c18);
    for(const s of [-1,1])for(const e of [-1,1])box(x+u+s*1.042,2.105,z+e*.879,.127,1.754,.132,0xb4762f);
    box(x+u,2.989,z,2.76,.21,2.297,ink);
   }
   for(let i=0;i<10;i++)line([x-4.52,1.166,z-1.024+i*.224],[x-5.36,.343,z-1.398+i*.311],.16,ink,cube);
   barrier(x-.5,z,9.444,2.271);
   pad(-814,-212,16,12,.061,0x737371);
   for(let i=0;i<5;i++)box(-821+i*3.47,.074,-209.45,.084,.019,5.6,cream);
   const marker=front(-790.71,-223,Math.PI);
   for(const u of [-1.966,1.966])marker.block(u,.964,0,.216,1.846,.319,oak);
   marker.block(0,1.272,0,4.902,1.22,.238,0x4e3123);
   marker.label('CALAMITY LINE PARK',0,1.286,.133,4.788,1.148,'#374533','#f9ecc9');
   barrier(-790.71,-223,4.902,.313)
  }
  const basinGeo=new T.CylinderGeometry(.5,.5,1,32);
  function retail(){
   function lot(x,z,w,d,striped=true){
    box(x,.022,z,w,.044,d,0x69696b);
    if(striped)for(let i=-w/2+1;i<w/2;i+=3.22)for(const k of [-1,1])box(x+i,.055,z+k*(d/2-3.52),.073,.012,5.536,0xeedcb3)
   }
   lot(-185,-249.11,33.6,15.422,false);lot(-772,-277.9,57.71,40.683);
   lot(-867.13,-294.475,76.09,55.337);lot(-944,-294.22,56.878,52.1);lot(-989,-292,32.34,68.18,false);
   lot(-1119,-321.58,161.5,94.495);lot(-1091,-176.07,59.648,95);
   lot(-1279,-193,76,59);lot(-83.4,-284,33.4,95);
   const title=(f,txt,u,y,v,w,h,bg,fg='#f9f1dd')=>{
    const m=surface(1024,160,(g,W,H)=>{
     g.fillStyle=bg;g.fillRect(0,0,W,H);
     g.fillStyle=fg;g.font='bold 106px DejaVu Sans, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,512,85,974)
    },true);
    skin(f,u,y,v,w,h,m)
   };
   for(let j=0;j<data.west.shops.length;j++){
    const [x,z,w,d,id,name]=data.west.shops[j],s=z>-230?-1:1,
     h=[5.53,4.018,4.68,5.121,3.67,5.799,4.297,5.6,6.78,5.201,7.231,5.771,6.8,7.2,4.08][j],
     f=front(x,z+s*d*.5,s===1?0:Math.PI),b=f.block,p=f.pt;
    const tint=[0x41434a,0x393b43,0x7a3e2e,0x744438,0x2b4568,0x153966,0xa52325,0x233d5a,0x315448,0x196346,0xb72624,0x493d35][j]||ink;
    const paint='#'+tint.toString(16).padStart(6,'0');
    for(const [u,Z,A,W] of [[x,z+s*d*.5,s===1?0:Math.PI,w],[x,z-s*d*.5,s===1?Math.PI:0,w],[x+w/2,z,east,d],[x-w/2,z,west,d]])
     wall(front(u,Z,A),0,h/2,.001,W,h,j===5||j===10||j===8||j===11?clay:pale);
    b(0,h-.116,-d/2,w+.07,.209,d+.076,0x747775);
    b(0,.29,-d/2,w+.054,.55,d+.039,0x978c7e);
    cap(f,w+.21,h,ink);
    for(let i=0;i<Math.floor(w/10);i++){
     const u=-w/2+4.7+i*10;
     b(u,h+.394,-d*.6,2.815,.851,1.858,0x817d72);b(u,h+.844,-d*.6,2.91,.074,1.929,0xafafa3);
     for(let k=-3;k<=3;k++)b(u+k*.285,h+.424,-d*.6+.95,.151,.511,.037,0x514e4b)
    }
    if([0,1,2,3,7].includes(j)){
     const count=Math.floor((w-2.7)/4.374);
     for(let i=0;i<count;i++){
      const u=-w/2+2.797+i*4.326;
      b(u,1.932,.091,3.86,3.84,.191,ink);
      for(let k=0;k<9;k++){
       b(u,.38+k*.391,.192,3.646,.377,.054,k===5?0x3c5156:0xbbbcb7);
       if(k===5)for(let m=-2;m<=2;m++)b(u+m*.704,2.336,.247,.057,.379,.033,cream)
      }
      b(u,3.923,.33,1.061,.101,.512,0xffedbf,true)
     }
     bay(f,w/2-1.334,1.401,true);
    }else{
     const n=Math.max(1,Math.floor(w/5));
     for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5),ww=w/n;
      b(u-ww*.5+.16,h*.49,.151,.337,h*.974,.423,limestone);
      const door=i===Math.floor(n/2)||j===8&&i%3===0;
      bay(f,u,door?2.221:ww-.69,door,door?.139:.532,door?3.196:2.82,.181,0x37505a);
      if(!door)for(let k=0;k<3;k++)b(u,2.777+k*.077,.327,ww-.797,.036,.037,0x7f9191);
      if(j===8||j===10||j===5)shade(f,u,ww-.335,3.827,tint,.452,1.138)
     }
     b(0,3.464,.735,w,.196,1.739,ink);
     for(const u of [-w*.4,-w*.18,w*.18,w*.4])b(u,3.352,.945,.572,.047,.431,0xffdb9b,true)
    }
    if(name){
     let W=Math.min(w*.86,Math.max(6.42,name.length*.841)),H=Math.min(h*.234,1.476);
     const Y=h-H*.5-.214;
     b(0,Y,.316,W+.176,H+.15,.288,ink);
     title(f,name.toUpperCase(),0,Y,.473,W,H,paint);
     if(j===5||j===10||j===11||j===8||j===4){
      const X=x+(j===8?-19:4),Z=j===11?-217:j===10?-215:j===8?-276:trunk(x)-16.49;
      box(X,1.365,Z,4.941,2.74,.813,0xa2937c);
      for(const a of [east*.736,-east*.736,Math.PI]){
       const t=front(X,Z,a);
       t.block(0,2.221,0,5.743,1.518,.132,tint);
       title(t,name.toUpperCase(),0,2.221,.099,5.719,1.482,paint)
      }
      barrier(X,Z,5.84,1.795)
     }
    }
   }
   // NE fuel station island is diagonal to the crossroads.
   const fuel=front(-1163.38,-314.25,-.78);
   const f=fuel.block,p=fuel.pt;
   f(0,5.048,0,39.75,.579,9.423,cream);
   for(const [i,c] of [0x167650,0xcb2d27,0xff9d21].entries())f(0,5.067+i*.158,0,39.911,.159,9.52,c);
   for(const u of [-15.03,-5.01,5.01,15.03]){
    f(u,2.436,0,.524,4.755,.57,cream);f(u,.23,0,1.33,.44,5.043,slab);
    for(const s of [-1,1]){
     f(u,1.182,s*1.577,1.051,1.739,.565,0x236345);
     f(u,1.533,s*1.91,.944,.752,.125,cream);f(u,1.54,s*1.99,.492,.286,.09,ink);
     f(u,4.735,s*2.432,.957,.117,1.04,0xfff0ca,true);
     const v=p(u,0,s*1.37);post(v[0],v[2],.924)
    }
   }
   // Northwest brick corner and the strip of drive-up bays near Troost.
   for(const x of [-882,-874,-866]){
    box(x,2,-296.3,.383,3.917,.432,cream);post(x,-296.3,.271)
   }
   box(-874,4.126,-296.3,20,.46,9.11,0x334958);
   for(const x of [-922,-905,-893,-884,-866,-849,-834,-819,-983,-959,-1041,-1064,-1105,-1154,-1188]){
    const z=x< -1015?-274.1:-260.71;
    ground(x,z,5,4,.059);
    for(let k=-2;k<3;k++)bush(x+k*.81,.57,z,.649,.584,.649,0x516438,k)
   }
  }
  westEnd();
  // INSERT HEDGE
