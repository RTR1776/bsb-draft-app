  // 223 S Kansas. Glazed storefront, open room, modeled stainless steel appliances.
  {
   const f=front(-31.58,207.95,east),b=f.block,p=f.pt;
   const wallPaint=0xe7e4d8,tile=0xbab7ac,trim=0x172d3a,alu=0xb3b9b9,turquoise=0x178da6;
   const eastPane=(u,y,v,w,h,d,c,mat)=>box(...p(u,y,v),w,h,d,c,east,mat);
   const floor=surface(512,512,(g,W,H)=>{
    g.fillStyle='#918d85';g.fillRect(0,0,W,H);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     g.fillStyle=rand()>.8?'#cec7b0':'#dfdcd2';g.fillRect(i*64+1,j*64+1,62.8,62.8)
    }
    speckle(g,W,H,18)
   });
   const washGlow=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x34302a});
   const chrome=new T.MeshPhongMaterial({color:0xffffff,shininess:76,specular:0xc1c9cc,emissive:0x161c20});
   const surround=front(-62.299,207.95,west);
   wall(surround,0,2.079,0,9.081,4.158,pale);
   for(const s of [-1,1]){
    wall(front(-46.95,207.95+s*4.553,s===1?0:Math.PI),0,2.061,.001,30.723,4.122,pale);
    eastPane(4.384*s,1.693,-15.251,.258,3.19,30.47,wallPaint,chrome);
    b(s*4.348,.602,-15.216,.367,.937,30.451,turquoise);
    b(s*4.333,1.171,-15.221,.392,.075,30.464,0xe7b047);
    wall(f,s*4.217,2.092,.04,.675,4.192,pale);
    b(s*4.167,.443,.082,.772,.798,.165,0x4d4943)
   }
   b(0,3.673,-15.385,9.119,.879,30.742,wallPaint);
   b(0,1.615,-18.91,8.87,3.238,.2,wallPaint);
   b(0,.071,-15.357,9.119,.14,30.727,slab);
   quad(floor,p(-4.44,.146,.07),p(4.44,.146,.07),p(4.44,.146,-18.83),p(-4.44,.146,-18.83),0xffffff,[0,0,2.41,0,2.41,5.38,0,5.38]);
   cap(f,9.176,4.141,trim);pad(-28.866,207.96,5.63,9.22);
   // Glazed entry, transom, metal drip cap and corner bricks.
   const rails=[-3.887,-2.014,-.086,1.845,2.044,3.487,3.901];
   for(const u of rails)b(u,1.644,.031,.084,3.06,.149,trim);
   b(-.926,.182,.064,5.98,.096,.157,trim);
   for(const y of [2.61,3.102])b(0,y,.064,7.886,.096,.157,trim);
   for(let i=1;i<rails.length;i++){
    const u=(rails[i]+rails[i-1])/2,W=rails[i]-rails[i-1];
    if(i!==5)windowGlass(f,u,1.388,.063,W-.065,2.334);
    windowGlass(f,u,2.849,.075,W-.066,.414);
    if(i!==5)b(u,.316,.047,W-.062,.179,.115,trim);
    if(i<4){
     b(u,.382,.129,W,.071,.217,limestone);
     b(u,.992,.09,W-.038,.059,.018,turquoise);b(u,.928,.089,W-.038,.018,.018,cream)
    }
   }
   // A sliding entrance and a clear sill. Keep it separate from static glazing.
   f.label('223',2.767,2.855,.144,.825,.321,'#193345','#fffbeb');
   f.label('OPEN DAILY',.831,1.667,.123,.871,.291,'#1b435a','#fff8dd');
   const door=new T.Group();door.name='Laundry entry';scene.add(door);
   door.position.set(-31.383,.146,205.1845);
   const doorPart=(z,y,d,h,m)=>{
    const part=new T.Mesh(new T.BoxGeometry(.05,h,d),m);part.position.set(0,y,z);door.add(part)
   };
   const doorFrame=new T.MeshPhongMaterial({color:0x214458,specular:0x536173});
   for(const v of [-.661,.661])doorPart(v,1.2,.068,2.4,doorFrame);
   for(const y of [.11,1.014,2.37])doorPart(0,y,1.31,y<.2?.22:.062,doorFrame);
   doorPart(0,1.27,1.25,2.13,clearPane);doorPart(.506,1.26,.055,.549,chrome);
   const backdrop=new T.Group();backdrop.name='Spin room';scene.add(backdrop);
   // Machines at the far wall and the folding tables frame a clear route down the aisle.
   const booth=front(-49.49,206.24,east),B=booth.block;
   B(0,1.159,-.219,2.072,2.063,.977,0x0c2033);
   B(0,1.482,.279,1.893,1.313,.244,0x16232f);
   B(0,2.234,.032,2.083,.419,1.209,ink);
   B(0,.965,.508,2.053,.167,.76,0x15202b);
   B(0,.842,.885,2.03,.078,.05,0x32c7cb,true);
   for(const side of [-1,1]){
    B(side*.994,1.268,.079,.092,2.206,1.176,0x351f52);
    B(side*.938,1.541,.648,.041,1.819,.039,side>0?0x54efeb:0xfb4896,true);
    B(side*.64,1.128,.758,.063,.178,.054,steel);
    instance(bun,...booth.pt(side*.64,1.23,.758),.121,.121,.121,0xef3c3c);
    for(let k=0;k<3;k++)instance(tube,...booth.pt(side*(.189+.112*k),1.059,.731),.082,.048,.082,[0xead54f,0xf33277,0x32e6ff][k],0,0,0,districtLight)
   }
   booth.label('NEON COMET',0,2.236,.655,1.887,.315,'#1c1435','#ffcf78');
   const display=surface(768,432,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#120d31');grad.addColorStop(1,'#591c61');g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.fillStyle='#b4feff';for(let k=0;k<234;k++)g.fillRect(k*k%w,(k*179)%h,2,3);
    for(let j=0;j<14;j++){const r=Math.sqrt(19600-(j*19-124)**2);g.fillStyle=j<7?'#ffe478':'#ff757d';g.fillRect(384-r,40+j*18,r*2,14)}
    g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ff36b3';g.shadowBlur=21;g.font='italic 900 87px DejaVu Sans';g.fillStyle='#fff8fe';g.fillText('NEON COMET',384,228,722);
    g.font='bold 39px DejaVu Sans';g.shadowColor='#50fffb';g.fillStyle='#93fffb';g.fillText('PRESS START',384,358)
   },true);
   skin(booth,0,1.58,.434,1.801,1.002,display);
   const rear=front(-50.271,210.25,east);
   rear.label('WASH   /   DRY   /   FOLD',0,2.551,.094,3.096,.484,'#155470','#fffcdb');
   for(const u of [-1.04,.08,1.24]){
    rear.block(u,.995,.412,.984,1.678,.645,0x32657a);
    rear.block(u,.995,.74,.83,1.488,.055,0x243847);
    for(let k=0;k<4;k++){
     rear.block(u,.421+k*.336,.796,.792,.031,.089,0x98b1ac);
     for(let j=0;j<5;j++)rear.block(u+(j-2)*.15,.565+k*.336,.797,.115,.242,.091,[0xdb6046,0x5f9ad4,0xffeea7,0xfab048][(j+k)%4])
    }
   }
   for(let i=0;i<5;i++){
    const X=-35.523-i*2.823;
    front(X,204.99,0).label('0'+(i+1)+'    •    WASH',0,2.827,.009,1.722,.295,'#18738c','#fff0cd');
    front(X,210.91,Math.PI).label('0'+(i+1)+'    •    DRY',0,2.827,.009,1.722,.295,'#18738c','#fff0cd')
   }
   for(let i=0;i<8;i++){
    b(0,3.218,-1.41-i*2.32,8.39,.038,.051,0xa7a8a5);
    b(-3.191+i*.911,3.218,-9.399,.031,.039,18.73,0xa7a8a5);
   }
   for(const [x,z,c] of [[-33.96,207.62,0xffebcf],[-39.46,208.11,0xd7f3ff],[-45.05,207.8,0xffe6c1],[-48.21,206.21,0xb36aff]]){
    const pt=new T.PointLight(c,0,6.1,1.7);pt.position.set(x,2.886,z);backdrop.add(pt)
   }
   backdrop.visible=false;
   const fascia=surface(1536,192,(g,W,H)=>{
    const G=g.createLinearGradient(0,0,0,H);G.addColorStop(0,'#c6d6d9');G.addColorStop(.35,'#fffcf1');G.addColorStop(1,'#d2dfdc');
    g.fillStyle=G;g.fillRect(0,0,W,H);g.textBaseline='middle';g.textAlign='center';
    g.fillStyle='#195782';g.font='italic bold 105px DejaVu Sans';g.fillText('Xtreme Suds & Spin',678,101,962);
    g.fillStyle='#187a98';g.font='bold 52px DejaVu Sans';g.fillText('LAUNDRY',1342,104,310);
    g.fillStyle='#207399';g.fillRect(70,22,108,137);
    g.fillStyle='#e6f4f5';g.fillRect(77,30,94,18);
    for(const [r,c] of [[43,'white'],[34,'#3aafcf'],[21,'#195b87']]){
     g.beginPath();g.arc(124,102,r,0,TAU);g.fillStyle=c;g.fill()
    }
    g.strokeStyle='#dfab3a';g.lineWidth=8;g.beginPath();g.ellipse(125,120,91,36,-.36,0,Math.PI*1.04);g.stroke();
   },true);
   b(0,3.645,.174,9.113,1.035,.411,trim);
   skin(f,0,3.647,.388,8.951,.931,fascia);
   b(0,3.143,.65,9.371,.119,1.377,trim);
   b(0,3.052,1.338,9.391,.111,.067,blue);
   for(let k=-8;k<=8;k++)b(k*.548,3.227,.71,.02,.048,1.286,steel);
   for(const u of [-2.774,0,2.774])b(u,3.071,.729,1.74,.056,.159,0xfff2d5,true);
   for(let j=0;j<6;j++)for(const u of [-2.63,.203,2.69]){
    b(u,3.174,-1.683-j*2.869,.472,.095,2.12,0x979896);
    b(u,3.109,-1.683-j*2.869,.417,.054,2.011,0xfff8e8,true)
   }
   function machine(g,U,Y,V,double,index){
    const q=g.pt,B=g.block;
    const yaw=Math.atan2(q(0,0,1)[0]-q(0,0,0)[0],q(0,0,1)[2]-q(0,0,0)[2]);
    const plate=(u,y,v,w,h,d,c,m=chrome)=>box(...q(U+u,Y+y,V+v),w,h,d,c,yaw,m);
    plate(0,.601,-.411,.924,1.205,.808,0xc9d0cf);
    plate(0,1.168,-.38,.937,.091,.856,0xe3e4df);
    plate(0,.129,.001,.898,.136,.061,0x434949);
    plate(0,1.004,.019,.872,.205,.056,0x263337);
    plate(-.252,1.012,.055,.256,.104,.03,0x566367);
    plate(.067,1.026,.056,.147,.076,.021,index%3?0x7bd8e0:0x91ed98,districtLight);
    for(let k=0;k<3;k++)plate(.21+.063*k,1.023,.068,.037,.042,.023,k===2?red:alu);
    const radial=(v,d,D,c)=>instance(basinGeo,...q(U,Y+.555,V+v),d,D,d,c,0,Math.abs(yaw)<.01?east:0,Math.abs(yaw)<.01?0:east,chrome);
    radial(.058,.717,.111,0x2b3437);radial(.121,.622,.049,0x586770);radial(.149,.548,.044,0x13272c);
    instance(ring,...q(U,Y+.555,V+.167),.667,.667,.667,0xe1e5de,yaw,0,0,chrome);
    instance(ring,...q(U,Y+.555,V+.18),.543,.543,.543,0x88999a,yaw,0,0,chrome);
    for(let k=0;k<9;k++){
     const a=k*.372+.08;
     instance(bun,...q(U+Math.cos(a)*.191,Y+.573-Math.sin(a)*.191,V+.178),.122,.083,.031,[0x41575e,0x667576,0x9a9f94,0x406676][(index+k)%4],yaw)
    }
    plate(.326,.553,.171,.059,.207,.056,0x1e292c);
    if(double)machine(g,U,Y+1.233,V,false,index+1)
   }
   for(let k=0;k<4;k++)machine(f,-3.218+k*.953,.167,-2.29,false,k);
   for(const s of [-1,1]){
    const g=front(-41.48,207.95+s*3.34,s===1?Math.PI:0);
    for(let k=-6;k<=6;k++)machine(g,k*.941,.161,0,true,k+6)
   }
   for(const u of [-1,1]){
    b(u,.996,-7.61,1.42,.108,4.1,cream);
    for(const z of [-9.286,-5.89])b(u,.541,z,1.302,.89,.114,steel)
   }
   // Rolling wire cart and molded waiting chairs.
   for(let i=0;i<8;i++)b(.799+.134*i,.813,-1.052,.015,.549,.713,alu);
   for(let i=0;i<6;i++)b(1.263,.562+.099*i,-.689,1.044,.018,.023,alu);
   b(1.262,.529,-1.03,1.079,.058,.72,steel);
   for(const u of [.876,1.659]){
    b(u,.368,-.892,.043,.341,.086,steel);instance(basinGeo,...p(u,.244,-.824),.161,.068,.161,ink,0,0,east)
   }
   for(let i=0;i<3;i++){
    const u=-2.886+.62*i;
    b(u,.612,-.902,.56,.104,.467,blue);b(u,.821,-1.123,.557,.44,.083,blue);
    b(u,.393,-.902,.074,.442,.32,steel)
   }
   // A glowing neon tube at the end of the washer bank.
   const neon=surface(384,160,(g,w,h)=>{
    g.fillStyle='#122730';g.fillRect(0,0,w,h);
    g.strokeStyle='#65caff';g.shadowBlur=13;g.shadowColor='#469bfc';g.lineWidth=5;g.beginPath();g.ellipse(192,80,183,72,0,0,TAU);g.stroke();
    g.strokeStyle='#ff725a';g.shadowColor='#ff391c';g.lineWidth=4;g.textAlign='center';g.font='italic bold 92px DejaVu Sans';g.strokeText('OPEN',192,111,294)
   },true);
   skin(f,-2.91,2.022,-.218,1.437,.604,neon);
   for(const u of [-3.453,-2.36])b(u,2.728,-.23,.012,.825,.011,ink);
   for(const u of [-4.079,4.079]){
    b(u,1.659,.151,.268,.612,.267,steel);b(u,1.678,.237,.196,.419,.248,0xf9d79c,true);
    const q=p(u,0,.69);post(q[0],q[2],.164);instance(tube,q[0],.626,q[2],.19,1.124,.19,0xe2ae39)
   }
   for(const z of [200.16,217.041])oakTree(-48.117,z,8.619);
   const apron=front(-26.76,207.95,east);
   for(let k=0;k<3;k++)apron.block(-1.016,.361+k*.159,-.23,2.487,.091,.516,0x62594b);
   for(const k of [-1,1]){apron.block(-1.016+k,.244,-.237,.091,.477,.457,ink);post(-26.99,208.966-k,.154)}
   shadeBelow(-27.01,208.962,1.48,3.699,.122);
   for(let i=0;i<9;i++)box(-27.23,.116,191+i*3.827,.103,.022,3.493,cream,.724);
   // Interior pools and sill shadows preserve depth even with shadows disabled.
   for(const u of [-2.43,.72,2.61])shadeBelow(-34.32,207.95-u,2.478,2.774,.159);
  }
