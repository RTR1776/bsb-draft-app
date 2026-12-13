 // 222 South Kansas. Metres in the district frame. The public entrance faces west (-X).
 function olatheGroup(){
  const trim=0xf7f4e9, ivory=0xe7e6df, shadow=0xb5b3aa, black=0x23232a,
    metal=0x343538, oak=0x875638, walnut=0x543a2a, buff=0xb8a68e;
  let seed=222;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const postAt=(x,z,lo,hi,d,c,g=tube)=>instance(g,x,(lo+hi)/2,z,d,hi-lo,d,c);
  function rod(a,b,d,c,g=tube){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a)),len=v.length();
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
   const r=new T.Euler().setFromQuaternion(q);
   instance(g,...a.map((n,i)=>(n+b[i])/2),d,len,d,c,r.y,r.x,r.z)
  }
  function texture(w,h,draw){
   const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'));
   const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
   return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,vertexColors:true})
  }
  // Staggered asphalt tabs, including the tar gap at each butt joint.
  const roof=texture(768,512,c=>{
   for(let j=0;j<16;j++)for(let i=-1;i<10;i++){
    const x=i*96+((j*53)%96),y=j*32,m=Math.floor(121+22*rnd());
    c.fillStyle='rgb('+m+','+(m-10)+','+(m-22)+')';c.fillRect(x,y,96,32);
    c.fillStyle='#221f1a44';c.fillRect(x,y,96,3);c.fillRect(x,y,1,32);
    c.fillStyle='#fff2cc33';c.fillRect(x,y+31,96,1)
   }
   const px=c.getImageData(0,0,768,512);
   for(let k=0;k<px.data.length;k+=4){let d=(rnd()-.5)*49;for(let j=0;j<3;j++)px.data[k+j]+=d}
   c.putImageData(px,0,0)
  });
  const lawn=texture(384,384,c=>{
   c.fillStyle='#79844a';c.fillRect(0,0,384,384);
   for(let i=0;i<22000;i++){
    c.fillStyle=['#b8995255','#4f602e99','#c4c88b77','#42412277'][i%4];
    c.fillRect(384*rnd(),384*rnd(),rnd()*2+.5,rnd()*6+2)
   }
  });
  // Real clapboard courses undercut the one above. Keep the joints in relief in the gables.
  function end(x,z,w,base,eave,rise,dir){
   const span=y=>w*Math.min(1,Math.max(0,(eave+rise-y)/rise));
   for(let i=0; ;i++){
    const y=base+i*.179,top=Math.min(y+.179,eave+rise);
    if(y>=top)break;
    const u=span(y),v=span(top),l=x+dir*.039,h=x+dir*.008;
    quad(architecture,[l,y,z-u],[l,y,z+u],[h,top,z+v],[h,top,z-v],i%4?ivory:0xeae9e1);
    quad(architecture,[l,y,z-u],[x,y,z-u],[x,y,z+u],[l,y,z+u],shadow)
   }
  }
  function gable(x0,x1,z,w,eave,rise){
   const peak=eave+rise,run=w+.36,low=eave-.36*rise/w;
   const U=(x1-x0)/3.04,V=Math.hypot(run,peak-low)/2.26;
   for(const side of [-1,1]){
    const edge=z+side*run;
    const face=(dy,m,c)=>quad(m,[x0,peak+dy,z],[x1,peak+dy,z],[x1,low+dy,edge],[x0,low+dy,edge],c,[0,V,U,V,U,0,0,0]);
    face(0,roof,0xffffff);face(-.153,architecture,ivory);
    for(const x of [x0,x1]){
     quad(architecture,[x,peak,z],[x,low,edge],[x,low-.185,edge],[x,peak-.185,z],black);
     rod([x,peak+.005,z],[x,low+.005,edge],.049,black,cube)
    }
    box((x0+x1)/2,low-.094,edge,x1-x0,.19,.096,trim);
    box((x0+x1)/2,low-.043,edge+side*.066,x1-x0,.125,.118,ivory);
    box((x0+x1)/2,low+.021,edge+side*.092,x1-x0,.032,.092,trim)
   }
   box((x0+x1)/2,peak+.017,z,x1-x0+.048,.059,.152,0x706356)
  }
  const mid=192.25,porch=191.0,deck=1.02;
  // Main house and narrower back room, following the mapped jogs of footprint 451.
  box(9.735,.428,mid,11.33,.86,9.38,0x948878);
  end(4.09,mid,4.69,.84,4.16,3.21,-1);end(15.39,mid,4.69,.84,4.16,3.21,1);
  for(const side of [-1,1]){
   const z=mid+side*4.69;
   for(let i=0;i<19;i++){
    const y=.84+i*.179;
    quad(architecture,[4.09,y,z+side*.039],[15.39,y,z+side*.039],[15.39,y+.179,z],[4.09,y+.179,z],ivory);
    box(9.74,y,z,11.3,.019,.078,shadow)
   }
   for(const x of [4.1,15.36])box(x,2.42,z,.166,3.25,.138,trim)
  }
  gable(3.7,15.76,mid,4.69,4.16,3.21);
  box(16.56,1.92,191.21,2.38,3.84,5.64,ivory);
  gable(15.35,18.07,191.21,2.82,3.82,1.78);
  box(4.01,5.99,mid,.113,.81,.498,trim);
  for(let i=0;i<10;i++)instance(cube,3.94,5.68+i*.068,mid,.054,.048,.377,0x8c908c,0,0,.32);
  box(3.967,5.547,mid,.168,.066,.604,trim);
  for(const x of [8.58,12.67]){
   postAt(x,193.9,6.13,6.66,.116,0x665c53);
   postAt(x,193.9,6.62,6.7,.183,0x827266)
  }
  function sash(f,u,count=2){
   const p=f.pt,b=f.block,w=count*.913+.172;
   b(u,2.749,.064,w,1.987,.114,black);
   for(let i=0;i<count;i++){
    const v=u+(i-(count-1)/2)*.913;
    b(v,2.693,.132,.815,1.691,.058,trim);
    for(const h of [2.316,3.083]){
     box(...p(v,h,.17),.038,.723,.673,0x34454b,Math.abs(p(0,0,0)[0]-p(1,0,0)[0])>.5?Math.PI/2:0,districtWindows);
     for(let j=1;j<=3;j++)b(v-.333+j*.1665,h,.195,.009,.712,.01,0x747878)
    }
    b(v,2.701,.194,.746,.055,.03,ivory)
   }
   b(u,1.753,.131,w+.025,.047,.215,shadow);b(u,3.748,.108,w+.03,.038,.172,black)
  }
  const frontWall=front(4.06,mid,-Math.PI/2);
  sash(frontWall,-2.328);sash(frontWall,2.512);
  for(const side of [-1,1]){
   const f=front(4.09,mid+side*4.73,side===1?0:Math.PI);
   for(const [u,n] of [[2.08,2],[5.84,1],[8.71,1]])sash(f,u*side,n)
  }
  // Storm door, lock set and kick plate.
  box(3.986,2.268,192.46,.136,2.512,1.197,black);
  box(3.901,2.249,192.46,.083,2.371,1.05,trim);
  box(3.846,2.403,192.46,.032,1.848,.901,0x3a4548,0,districtWindows);
  box(3.815,2.169,192.46,.04,.063,.923,shadow);
  box(3.815,1.186,192.46,.038,.187,.941,0x9b9286);
  box(3.793,2.029,192.031,.066,.268,.061,0xb69355);
  box(3.731,2.114,192.124,.095,.038,.232,0xc4a468);
  // Open timber deck with three turned columns and a white, offset front gable.
  box(3.265,.813,porch,1.698,.313,4.97,walnut);
  for(let i=0;i<13;i++)box(2.44+.13*i,deck-.032,porch,.124,.067,5.013,i%3?oak:0x966744);
  box(2.374,.908,porch,.084,.202,5.025,0x76432a);
  box(3.2,3.847,porch,1.971,.21,5.052,ivory);
  end(2.339,porch,2.527,3.829,3.987,1.608,-1);
  gable(2.063,4.75,porch,2.527,3.987,1.608);
  for(const z of [188.61,191.01,193.39]){
   postAt(2.532,z,deck,3.786,.213,trim);
   for(const [lo,hi,d] of [[1.018,1.10,.344],[1.095,1.17,.29],[1.154,1.219,.252],[3.52,3.599,.258],[3.595,3.672,.321],[3.67,3.779,.366]])postAt(2.532,z,lo,hi,d,trim);
  }
  // Black steel pickets, wooden caps, handrails and the cylindrical porch light.
  function rail(a,b,n){
   for(const [y,d,c] of [[1.14,.053,metal],[1.97,.082,oak]])rod([a[0],y,a[1]],[b[0],y,b[1]],d,c,cube);
   for(let i=1;i<n;i++)postAt(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,1.113,1.958,.028,metal)
  }
  rail([2.53,188.62],[2.53,191],17);
  for(const z of [188.625,193.399])rail([2.526,z],[4.03,z],11);
  postAt(3.19,191.06,3.651,3.756,.333,metal);
  instance(bun,3.19,3.647,191.06,.29,.151,.29,0xffecc6,0,0,0,districtLight);
  for(const x of [2.49,3.63])for(const z of [188.502,193.47])box(x,.56,z,.174,.85,.174,walnut);
  // Bends in the rainwater leaders.
  for(const [x,z,a,y] of [[4.015,197.034,197.379,3.86],[2.451,193.511,193.959,3.69],[2.46,188.473,188.036,3.69]]){
   const pts=[[x+.15,y,a],[x,y-.135,a],[x,y-.31,z],[x,.895,z],[x-.215,.774,z]];
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.088,trim,cube)
  }
  for(const [z,t] of [[189.34,.07],[190.38,-.13],[191.32,.055]]){
   const f=front(3.463,z,-Math.PI/2+t);
   f.block(0,1.467,0,.546,.063,.473,0x897d6e);
   f.block(0,1.819,-.238,.513,.469,.046,0x88857a);
   for(const u of [-.263,.263]){
    for(const v of [-.221,.219])rod(f.pt(u,1.028,v),f.pt(u,1.684,v*.79),.031,metal);
    rod(f.pt(u,1.68,.194),f.pt(u,1.68,-.221),.038,black);
    rod(f.pt(u,1.54,-.213),f.pt(u,2.082,-.253),.032,black)
   }
  }
  // Mailbox beside the steps.
  box(2.295,2.068,190.735,.488,.192,.244,0xa4a6a1);
  instance(tube,2.299,2.154,190.735,.241,.479,.241,0xb5b8b1,0,0,Math.PI/2);
  front(2.047,190.736,-Math.PI/2).label('222',0,2.102,.01,.222,.125,'#c7c7bc','#211f1e');
  const address=texture(128,448,c=>{
   c.fillStyle='#faf9ef';c.fillRect(0,0,128,448);c.fillStyle='#27262a';
   c.textAlign='center';c.font='bold 125px sans-serif';
   for(let i=0;i<3;i++)c.fillText('2',64,123+141*i)
  });
  quad(address,[2.416,2.681,193.296],[2.416,2.681,193.484],[2.416,3.326,193.484],[2.416,3.326,193.296],0xffffff);
  // Recreate the freestanding panel in the club's published drawing. No photograph is embedded.
  const panel=texture(1024,650,c=>{
   c.fillStyle='#f5efdc';c.fillRect(0,0,1024,650);
   c.fillStyle='#171719';c.textAlign='center';c.font='bold 53px sans-serif';
   c.fillText('OLATHE',139,66);c.fillText('GROUP',139,121);
   c.font='bold 43px sans-serif';c.fillText('EST.',88,578);c.fillText('1953',91,624);
   c.beginPath();c.moveTo(512,67);c.lineTo(299,446);c.lineTo(725,446);c.fill();
   for(const [str,x,y,a] of [['UNITY',312,247,-1.04],['SERVICE',728,253,1.04],['RECOVERY',513,536,0]]){
    c.save();c.translate(x,y);c.rotate(a);c.font='bold 39px sans-serif';c.fillText(str.split('').join(' '),0,0);c.restore()
   }
   c.beginPath();c.moveTo(835,607);c.lineTo(819,438);c.lineTo(775,387);c.lineTo(815,398);c.lineTo(841,416);c.lineTo(856,383);c.lineTo(926,383);c.lineTo(956,438);c.lineTo(948,607);c.fill();
   c.lineWidth=15;c.strokeStyle='#171719';c.beginPath();c.arc(949,478,46,-1.4,1.4);c.stroke();
   c.fillRect(847,374,91,13);c.beginPath();c.arc(893,366,15,0,7);c.fill()
  });
  const board=front(1.371,195.33,-Math.PI/2);
  for(const z of [194.227,196.433]){postAt(1.401,z,.22,2.645,.094,0x544f43,cube);instance(bun,1.4,2.66,z,.136,.143,.136,trim)}
  board.block(0,1.696,0,2.262,1.52,.103,0x4c463d);
  const pt=board.pt;
  quad(panel,pt(-1.096,.985,.055),pt(1.096,.985,.055),pt(1.096,2.407,.055),pt(-1.096,2.407,.055),0xffffff);
  barrier(1.389,195.33,.203,2.489);
  // Sloping lawns on either side of the split concrete walk. The driveway is to the north.
  const grass=(x1,x2,z1,z2,y1,y2)=>quad(lawn,[x1,y1,z1],[x1,y1,z2],[x2,y2,z2],[x2,y2,z1],0xffffff,[0,0,0,(z2-z1)/2,(x2-x1)/2,(z2-z1)/2,(x2-x1)/2,0]);
  grass(-7.461,2.51,186.15,191.049,.018,.635);grass(-7.461,2.51,193.345,201.3,.018,.635);
  grass(2.51,18.21,186.15,201.3,.635,.651);
  box(5.49,.006,182.22,25.67,.034,7.85,0x65615b);
  // Concrete landing, two shallow flights and the black pipe rail on the left.
  const steps=[[-7.46,-5.07,.055],[-5.07,-3.84,.164],[-3.84,-2.91,.298],[-2.91,-1.74,.435],[-1.74,1.06,.548],[1.06,1.51,.706],[1.51,1.949,.859],[1.949,2.43,1.016]];
  for(const [a,b,y] of steps){
   box((a+b)/2,y/2,192.194,b-a-.007,y,2.35,buff);
   box(a,y-.027,192.194,.054,.057,2.371,0xcebea5)
  }
  for(const [x,y] of [[-3.8,.28],[2.392,1.02]])postAt(x,191.081,y,y+.921,.044,metal);
  rod([-3.8,1.196,191.081],[2.39,1.937,191.081],.046,metal);
  barrier(.68,192.215,3.65,2.4);barrier(-.679,191.081,6.26,.071);
  // The slope is solid on foot as well as by car, except at its flat sidewalk edge.
  barrier(1.82,193.74,4.65,14.71);
  for(let i=0;i<12;i++){
   const z=190.915-i*.302;
   for(let k=0;k<2;k++)box(-2.51,.297+k*.124,z,.368,.119,.298,(i+k)%2?0xb1a28e:0x9d8f7a);
   box(-2.547,.514,z,.468,.073,.298,0xc5b298)
  }
  for(let i=0;i<290;i++){
   const x=rnd()*8.51-6.933,z=186.4+rnd()*13.5;
   if(z>190.91&&z<193.43)continue;
   const y=.015+(x+7.46)*.0619;
   for(let k=0;k<4;k++){
    const dz=rnd()*.139,h=.041+rnd()*.078;
    tri(architecture,[x,y,z+dz],[x+.02,y,z+dz+.019],[x-.03,y+h,z+dz+.046],k%2?0x8a9559:0x686f41)
   }
  }
  for(const [x,z,h] of [[-.09,190.53,.39],[.61,189.4,.51],[.66,188.54,.43],[.346,193.97,.54],[.55,196.493,.64],[1.546,197.745,.48],[-2.33,190.71,.41]]){
   bush(x,.714,z,h,h*.91,h,0x34421e,rnd()*6)
  }
  for(let i=0;i<118;i++){
   const x=.8+rnd()*.7,z=193.69+3.49*rnd(),h=.15+.414*rnd(),lean=rnd()*.551-.26;
   tri(architecture,[x,.513,z],[x+.04,.513,z+.044],[x-.16,.51+h,z+lean],i%3?0x878451:0xa99d66)
  }
  for(let i=0;i<29;i++){
   const z=197.066+i*.142;
   box(4.274,1.449,z,.094,1.778+rnd()*.052,.14,[0x996740,0x875735,0x946043,0x795337][i%4])
  }
  for(let i=0;i<92;i++)box(4.283+i*.143,1.463,201.126,.14,1.785,.093,i%2?0x8c5b39:0x765238);
  barrier(4.274,199.061,.133,4.23);barrier(10.79,201.132,13.23,.118);
  tree(19.56,197.13,11.8);tree(23.62,191.3,12.33);tree(20.54,183.85,9.25);
 }
