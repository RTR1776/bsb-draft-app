  // Lone Elm Road. Each local frame is centered on the sidewalk side of a
  // façade. +u is right, +v projects towards the street, and y is elevation.
  {
   const PI=Math.PI,half=PI/2,print=lettering(),ivory=0xf3eada,iron=0x292e32,slate=0x434a53,
    sand=0xc3a98a,coffee=0x5e4233,raven=0x154987;
   const siding=finish(matte(),`
    float dist=distance(cameraPosition,vSite);
    float line=fract(vSite.y/.169);
    float trim=1.-smoothstep(.02,.14,line);
    gl_FragColor.rgb*=1.+(1.-smoothstep(19.,55.,dist))*(.14*(line-.5)-.23*trim);
    gl_FragColor.rgb+=diffuseColor.rgb*shift*.069;
   `);
   const shingle=finish(matte(),`
    float r=floor(vSite.y*9.);
    vec2 k=vec2(floor((vSite.x+vSite.z)*3.+mod(r,3.)*.38),r);
    gl_FragColor.rgb*=.83+.3*mark(k)+.06*fract(vSite.y*9.);
   `);
   data.north.fox.parcels=[];
   function frontage(x,z,a=0){
    const c=Math.cos(a),s=Math.sin(a),p=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
    const b=(u,y,v,w,h,d,col,m=solid)=>box(...p(u,y,v),w,h,d,col,a,m);
    function panel(u,y,v,w,h,col,m=solid){
     quad(m,p(u-w/2,y-h/2,v),p(u+w/2,y-h/2,v),p(u+w/2,y+h/2,v),p(u-w/2,y+h/2,v),col)
    }
    const letters=(txt,u,y,v,w,h,fg=ivory,bg=null)=>print(txt,...p(u,y,v),w,h,a,fg,bg);
    function wall(u,y,v,w,h,d,col,m=brick){
     b(u,y,v,w,h,d,col);
     panel(u,y,v+d/2+.009,w,h,col,m);
     const [X,,Z]=p(u,0,v);
     const W=Math.abs(w*c)+Math.abs(d*s),D=Math.abs(w*s)+Math.abs(d*c);
     data.north.fox.parcels.push([X,Z,w,d,a]);
     if(Math.abs(s*c)<.01)barrier(X,Z,W,D);
     else{
      const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const [U,,V]=p(u+i*w/2,0,v+j*d/2);return [U,V]});
      const bounds={minX:X-W/2,maxX:X+W/2,minZ:Z-D/2,maxZ:Z+D/2,pts};
      index(buildGrid,bounds,bounds.minX,bounds.minZ,bounds.maxX,bounds.maxZ)
     }
    }
    const plot=(u,v,t)=>{const [X,,Z]=p(u,0,v);t(X,Z)};
    const hedge=(u,v,h=.86)=>plot(u,v,(X,Z)=>bush(X,h*.47,Z,h*1.71,h,1.21*h,pick([0x485922,0x567437,0x81853b,0x426044]),a));
    return {p,b,panel,letters,wall,plot,hedge}
   }
   function streetSign(x,z,t,u){
    post(x,z,.06);instance(tube,x,1.86,z,.087,3.72,.087,metal);
    for(const k of [0,1]){
     const y=3.48+.39*k;
     box(x,y,z,2.67,.37,.064,0x1a5946,k*half);
     for(const j of [-1,1])print(k?u:t,x+j*k*.038,y,z+j*(1-k)*.038,2.53,.31,k*half+(j<0?PI:0),0xffffff)
    }
   }
   function subdivision(x,z,a,count,planned=false,depth=12){
    const tone=planned?pick([0xd9cdbd,0xb1b2a9,0x777e80]):pick([0xb7aa98,0xa09889,0x989991,0x878881,0xb6ab9e]);
    const roof=pick([0x453f3c,0x413e3d,0x514d4a]),width=9.45;
    for(let n=0;n<count;n++){
     const u=(n-(count-1)/2)*width,mirror=n%2?-1:1;
     const X=x+u*Math.cos(a),Z=z-u*Math.sin(a);
     const {p,b,panel,wall,plot,hedge}=frontage(X,Z,a);
     const g=1.34*mirror,door=-3.09*mirror,trim=planned?0xe1ddd2:ivory;
     const color=n%3===1?(planned?0x555f68:0x9d9483):tone;
     const h=6.03+(n%2)*.24,v=n%2?.77:.2;
     wall(0,h/2,-7,width,h,12,color,siding);
     wall(g,h/2,(v-1)/2,6.15,h,1+v,color,siding);
     // Continuous main ridge, deep rakes and a projecting cross gable.
     for(const j of [-1,1]){
      const e=j*6.45-7;
      quad(shingle,p(-4.78,h,e),p(4.78,h,e),p(4.78,h+2.52,-7),p(-4.78,h+2.52,-7),roof);
      b(0,h-.07,e,9.52,.19,.14,trim);
      tri(siding,p(4.725*j,h,-13),p(4.725*j,h+2.52,-7),p(4.725*j,h,-1),color);
      const edge=g+j*3.39;
      quad(shingle,p(edge,h-.04,v+.49),p(g,h+2.18,v+.49),p(g,h+2.18,-6.37),p(edge,h-.04,-6.37),roof);
      quad(solid,p(edge,h-.04,v+.51),p(g,h+2.18,v+.51),p(g,h+1.94,v+.51),p(edge,h-.28,v+.51),trim);
      b(g+j*3.13,3.03,v+.04,.13,5.91,.18,trim);
      b(g+j*2.98,.58,v+.15,.59,1.16,.44,0x9a8066);
      panel(g+j*2.98,.59,v+.384,.59,1.16,0xa58a72,brick);
      b(g+j*2.98,1.22,v+.18,.67,.12,.53,putty);
      for(const y of [1.64,4.55]){
       b(j*2.62,y,-13.051,1.93,1.59,.12,trim);b(j*2.62,y,-13.126,1.74,1.4,.05,slate);
       b(j*2.62,y,-13.165,.09,1.44,.05,trim)
      }
     }
     tri(siding,p(g-3.16,h-.06,v+.023),p(g,h+2.12,v+.023),p(g+3.16,h-.06,v+.023),color);
     b(g,h+.72,v+.04,.84,.5,.13,trim);b(g,h+.72,v+.12,.66,.34,.08,slate);
     b(g,h-.14,v+.14,6.46,.13,.27,trim);
     function windowUnit(u,y,V,w){
      b(u,y,V+.047,w+.23,1.81,.14,trim);
      panel(u,y,V+.13,w,1.57,0xbac0c2,display);
      b(u,y-.02,V+.144,w,.068,.074,trim);
      b(u,y+.38,V+.149,.049,.77,.07,trim);
      b(u,y-.906,V+.13,w+.37,.109,.22,trim)
     }
     windowUnit(g-.91,4.56,v,1.41);windowUnit(g+.91,4.56,v,1.41);
     windowUnit(door,4.48,-1,1.36);
     b(g,1.41,v+.074,5.57,2.93,.17,trim);
     b(g,1.31,v+.17,5.19,2.63,.09,0x59504a);
     for(let k=0;k<4;k++){
      b(g,.396+k*.598,v+.224,5.01,.572,.06,0xd7cfbf);
      for(let i=-2;i<=2;i++){
       b(g+i*.978,.4+k*.598,v+.261,.878,.409,.029,k===3?0x39454a:0xbbb4aa);
       if(k!==3)b(g+i*.978,.39+k*.598,v+.28,.788,.341,.026,0xd3ccbf)
      }
     }
     b(g,2.99,v+.25,5.93,.13,.67,trim);
     b(door,1.35,-.92,1.35,2.64,.18,trim);
     b(door,1.31,-.794,1.08,2.35,.08,pick([0x563c32,0x343d41,0x66312b]));
     panel(door,1.84,-.737,.79,.93,0x66757e,display);
     b(door,2.96,.23,3.42,.28,2.54,trim);b(door,3.16,.19,3.53,.19,2.7,roof);
     b(door,.137,.41,3.09,.278,2.82,putty);
     b(door-mirror*1.12,1.51,1.23,.24,2.91,.24,trim);
     b(door-mirror*1.12,.6,1.23,.49,1.2,.49,sand);
     for(const j of [-1,1]){
      b(g+j*2.895,2.19,v+.25,.19,.48,.23,iron);
      b(g+j*2.895,2.18,v+.29,.214,.26,.242,0xffdb9e,districtLight)
     }
     b(g,.008,depth/2,5.84,.045,depth,0xc8c0b3);
     b(door,.014,depth/2+.43,1.34,.049,depth-.9,0xcec4b5);
     for(let k=3;k<depth;k+=3.1)b(g,.033,k,5.83,.009,.035,0x8e8981);
     b(g,.033,depth/2,.025,.009,depth,0x918782);
     hedge(door-mirror*1.16,2.55);hedge(door+mirror*1.19,2.34,.62);
     if(random()<.34)plot(g,5.07,(X,Z)=>park(X,Z,a));
     if(n%2===0&&depth>8)plot(door-mirror*1.25,depth-3.55,(X,Z)=>tree(X,Z,4.1+random()*2.35))
    }
   }
   // Sixteen homes on each street, shown as a future interpretation.
   for(const z of [-3519,-3564,-3608,-3652])for(const j of [-1,1]){
    for(const x of [-1135,-1087])subdivision(x,z+j*9.7,j<0?0:PI,4,true,6)
   }
   // Three pairs form a U around one uninterrupted concrete apron. The
   // backs of the wings face the lawns. The two outer gables face the road.
   function sixplex(x,z,a){
    const f=frontage(x,z,a);
    for(const j of [-1,1]){
     f.plot(j*7.68,-9.45,(X,Z)=>subdivision(X,Z,a-j*half,2,false,6.57));
     const [wx,,wz]=f.p(j*14.1,0,0),wing=frontage(wx,wz,a);
     wing.b(0,3.03,.05,11.98,6.06,.24,0xa8a094);
     wing.panel(0,3.12,.201,11.93,5.86,0xa89f90,siding);
     for(const u of [-3.01,2.65])for(const y of [1.78,4.66]){
      wing.b(u,y,.226,2.38,1.74,.16,ivory);
      wing.panel(u,y,.32,2.19,1.56,slate,display);
      wing.b(u,y,.36,.066,1.61,.057,ivory);wing.b(u,y,.37,2.23,.071,.066,ivory);
      wing.b(u,y-.87,.34,2.54,.121,.23,sand);
      for(const r of [-1,1])wing.b(u+r*1.43,y,.26,.41,1.71,.21,slate)
     }
     wing.b(0,.43,.24,12.16,.84,.38,0x94735e);
     wing.panel(0,.43,.445,12.12,.83,0x967a64,brick);
     wing.b(0,6.01,.31,12.63,.29,.45,ivory);
     for(const k of [-1,1]){
      quad(solid,wing.p(0,8.67,.54),wing.p(k*6.42,6.1,.54),wing.p(k*6.42,5.9,.54),wing.p(0,8.47,.54),ivory);
      quad(shingle,wing.p(0,8.69,.53),wing.p(k*6.42,6.11,.53),wing.p(k*6.42,6.11,-1.6),wing.p(0,8.69,-1.6),0x463f39)
     }
     tri(siding,wing.p(-6.03,6,.24),wing.p(6.03,6,.24),wing.p(0,8.59,.24),0x938e83);
     wing.b(0,7.08,.33,1.64,.73,.26,ivory);wing.b(0,7.08,.46,1.48,.51,.14,slate);
     wing.b(0,.09,1.4,11.89,.18,2.14,0x594b36);
     for(let k=-4;k<=4;k++)wing.hedge(k*1.16,1.49,.51+random()*.41);
     wing.plot(2.83*j,4.41,(X,Z)=>tree(X,Z,5.1+random()*1.36));
     f.b(j*15,.015,-19.46,10.98,.045,2.12,0xb5ad9c);
     // Short rear wings join the return pair under a lower hip.
     f.wall(j*14.45,2.76,-25.03,10.01,5.52,12.24,0xa49b89,siding);
     f.b(j*14.45,5.57,-25.03,10.43,.21,12.84,ivory);
     for(const k of [-1,1]){
      const g=j*14.45;
      quad(shingle,f.p(g+k*5.27,5.7,-18.57),f.p(g,8,-18.57),f.p(g,8,-31.49),f.p(g+k*5.27,5.7,-31.49),0x47403c);
      tri(siding,f.p(g-5.09,5.66,-18.79),f.p(g+5.09,5.66,-18.79),f.p(g,8,-18.79),0x9e968a)
     }
    }
    f.plot(0,-19.36,(X,Z)=>subdivision(X,Z,a,2,false,6.5));
    f.b(0,.003,-9.6,15.9,.028,19.5,0xc8c1b4);
    for(const q of [-1,1])f.b(q*3.59,.057,-9.72,.034,.007,18.7,0x988d7a);
    for(let k=0;k<5;k++)f.b(0,.057,-k*4.01,15.7,.004,.049,0x8d8273)
   }
   sixplex(-1062,-3720,PI);
   sixplex(-992,-3686,half);
   sixplex(-1053,-3779,0);
   sixplex(-1009,-3769,-half);
   // Additional buildings around the recreation court on the west side.
   subdivision(-1077,-3766,0,3,false,10);
   subdivision(-1169,-3780,half,3,false,13);
   subdivision(-1143,-3800,-half,2,false,9);
   subdivision(-1171,-3761,0,3,false,9);
   subdivision(-1171,-3740,PI,3,false,9);
   subdivision(-1165,-3704,half,3,false,11);
   subdivision(-1145,-3704,-half,3,false,9);
   subdivision(-1133,-3856,0,4,false,17);
   subdivision(-1138,-3897,PI,4,false,12);
   stripe(-1127,-3750,19,31,.018,0x5a8264);
   stripe(-1127,-3750,10,18,.036,0x496e77);
   for(const j of [-1,1]){
    stripe(-1127+5*j,-3750,.12,18,.044,ivory);
    stripe(-1127,-3750+9*j,10,.11,.044,ivory);
    stripe(-1127,-3750+2.7*j,10,.11,.044,ivory)
   }
   box(-1127,.54,-3750,11,.92,.063,iron);box(-1127,1,-3750,11,.078,.069,ivory);barrier(-1127,-3750,11,.15);
   for(const x of [-1196,-1189,-1182]){
    bush(x,.54,-3835,3.56,1,2.6,0x5c6a37,0)
   }
   for(const j of [-1,1]){
    const Z=-3835+j*11.9;
    const f=frontage(-1199,Z,-half);
    f.wall(0,.85,-.48,8.6,1.7,.96,0x8f7762);
    f.b(0,1.77,-.49,8.85,.22,1.23,0xd0bfa7);
    for(const k of [-1,1])f.b(k*3.93,1,-.48,.84,2,1.24,sand);
    f.letters('FOXFIELD',0,1.05,.022,6.2,.82);
    for(let k=-4;k<=4;k++)f.hedge(k,1.2,.45)
   }
   streetSign(-1103,-3725,'W 117th Ter','S Deer Run St');
   streetSign(-1204,-3824,'W 117th St','S Lone Elm Rd');
   streetSign(-1101,-3817,'W 117th St','S Deer Run St');
   // Clubhouse and outdoor pool east of the neighborhood bend.
   stripe(-844,-3737,31,46,.021,putty,sidewalk);
   stripe(-841,-3736,16,33,.05,0x4dabbc);
   for(let i=-3;i<=3;i++)box(-854,.29,-3735+i*4.2,2.17,.45,.94,ivory);
   const club=frontage(-866,-3769,-half);
   club.wall(0,2,-7,19,4,14,0xaa9278);club.b(0,4,-7,20,.67,15,slate);
   for(let k=-3;k<=3;k++)club.panel(k*2.52,2,.04,2.13,2.64,0x425557,display);
   for(const [x,z] of [[-1187,-3849],[-1185,-3821],[-1121,-3819],[-1096,-3723],[-1083,-3741],[-1040,-3743],
    [-1030,-3741],[-1080,-3684],[-1044,-3685],[-1002,-3698],[-1121,-3706],[-1190,-3782],[-1121,-3788]]){
    tree(x,z,5.7+random()*3)
   }

   // West 112th, Laverty and the crescent of brick shops on the west lot.
   for(const [x,z,w,d] of [[-1274,-4818,78,85],[-1343,-4928,83,116],[-1359,-4985,66,52],
     [-1270,-4958,69,199],[-1426,-5039,75,59],[-1324,-5043,90,44],[-1281,-4884,62,48]]){
    stripe(x,z,w,d,.009,asphalt,pavement)
   }
   function shop(x,z,a,w,d,txt,accent,material=0xa96f55,h=6.6){
    const f=frontage(x,z,a),{p,b,panel,wall,letters}=f;
    wall(0,h/2,-d/2,w,h,d,material);
    b(0,h-.14,-d/2,w+.07,.32,d+.27,sand);
    b(0,h+.06,-d/2,w+.05,.14,d+.26,coffee);
    b(0,.074,1.6,w,.134,3.51,0xbfb7ab);
    b(0,.36,.08,w,.55,.29,0xc3ab8b);
    b(0,3.74,.3,w,.21,.7,sand);
    b(0,h+.44,-d*.66,2.34,.83,2.68,0x9c9b90);
    const bays=Math.max(4,Math.round((w-1)/1.43)),step=(w-1)/bays;
    panel(0,2,.029,w-.62,3.35,slate,display);
    for(let j=0;j<=bays;j++){
     const u=-w*.5+.5+step*j;
     b(u,2,.119,.081,3.41,.14,iron);
     if(j===bays-2||j===bays-3){
      b(u+step/2,1.31,.08,step,2.62,.05,0x20353f);
      panel(u+step/2,1.55,.115,step-.17,1.97,blue,display);
      b(u+step*.5,1.09,.19,step-.13,.083,.12,putty)
     }
    }
    b(0,2.71,.115,w,.107,.14,iron);
    for(const j of [-1,1]){
     b(j*(w/2-.26),h*.5,.13,.57,h,.38,material);
     b(j*(w/2-.26),.73,.19,.69,1.47,.49,sand);
     b(j*(w/2-.26),1.5,.22,.73,.1,.55,putty);
     b(j*(w/2-.26),2.56,.38,.23,.71,.32,iron);
     b(j*(w/2-.26),2.54,.44,.24,.49,.28,0xffd798,districtLight)
    }
    quad(solid,p(-w*.442,3.97,.22),p(w*.442,3.97,.22),p(w*.442,3.19,1.61),p(-w*.442,3.19,1.61),accent);
    b(0,3.06,1.6,w*.887,.29,.083,accent);
    b(0,2.92,1.6,w*.887,.05,.093,ivory);
    if(txt){
     const W=Math.min(w*.85,1.17*txt.length);
     letters(txt,0,4.99,.118,W,1.23,iron);
     letters(txt,0,5.04,.143,W,1.23,ivory)
    }
    return f
   }
   const buddy=shop(-1270,-4799.4,PI,31.4,17.9,'',0x9f2022,0xb18f6e,7.2);
   buddy.b(0,6.16,.48,12.5,3.85,1.1,0x793226);
   buddy.b(0,8.19,.48,12.79,.31,1.32,sand);
   buddy.letters('BUDDY’S',0,6.15,1.08,10.58,2.28);
   for(const j of [-1,1])buddy.letters(j>0?'FRESH  •  MARKET':'COFFEE',10.54*j,5.1,.17,6.92,1.1);
   station(-1271.8,-4826,26,19,'Shell',marigold,3);
   for(const k of [-1,1]){
    box(-1271.8,5.22,-4826+k*9.62,26.23,.24,.11,crimson);
    box(-1271.8+13.1*k,5.22,-4826,.12,.24,19.28,crimson);

   }
   pylon(-1234,-4782,[['Shell',marigold,1.84,crimson],['BUDDY’S',0x852d27,1.64]],7.8,5.01);
   shop(-1283,-4870,0,11.2,13.8,'DUTCH BROS',0x136094,0x323d47);
   const angle=1.768,cs=Math.cos(angle),sn=Math.sin(angle);
   const patio=shop(-1380,-4894,angle,19.8,28,'',0x202b2a,0x994f36,7.77);
   // Raised parapet, dark copings, outdoor tables and a red fenced beer garden.
   patio.b(0,6.82,.25,14.6,4.55,.85,0x814735);
   patio.panel(0,6.82,.69,14.6,4.55,0x93513c,brick);
   for(let k=-11;k<=11;k++){
    const h=9.1+.87*Math.cos(k/11*half);
    patio.b(k*.623,h-.57,.25,.635,1.19,.86,0x93513c);
    patio.b(k*.623,h,.28,.65,.22,1.09,0xcabb9c)
   }
   patio.letters('AUSTIN’S',0,7.22,.77,12.7,2.13,iron);
   patio.letters('AUSTIN’S',0,7.32,.81,12.7,2.13,ivory);
   patio.letters('B A R   &   G R I L L',0,5.23,.77,8.28,.85,0xffdda1);
   patio.b(1,.073,4.52,16.1,.14,8.39,0xaa8269);
   for(const j of [-6.6,-2.8,1.2,5.18,8.78]){
    patio.b(j,1.85,8.22,.2,3.7,.2,iron);patio.plot(j,8.22,(x,z)=>post(x,z,.14));
    patio.b(j,3.64,4.43,.18,.22,7.72,iron)
   }
   for(const h of [1.1,.22,3.5])patio.b(1.07,h,8.25,15.63,.13,.16,iron);
   for(let j=-16;j<=21;j++)patio.b(j*.397,.63,8.231,.044,1.06,.05,iron);
   for(let j=-8;j<=11;j++){
    patio.b(j*.78,3.78,4.35,.23,.14,7.94,coffee);
    patio.b(j*.78,3.31,8.19,.125,.21,.125,0xffcd84,districtLight)
   }
   for(const u of [-5.24,-1.78,1.7,5.16,7.59]){
    patio.b(u,.78,5.49,1.39,.078,1.35,iron);patio.b(u,.41,5.49,.13,.76,.13,iron);
    for(const j of [-1,1]){
     patio.b(u,.46,5.49+j*1.03,.57,.1,.6,crimson);patio.b(u,.715,5.49+j*1.31,.57,.69,.08,crimson);
     for(const v of [-1,1])patio.b(u+v*.225,.234,5.49+j*1.04,.06,.47,.55,iron)
    }
   }
   const names=['COLLAB','TRUITY','Ava Rae’s Pizzeria','TALEM SALON','Performance Rehab','Prairie Liquors',
     'INSIGHT VISION','HOTWORX','SUBWAY','Bella Nails','Edward Jones','Naturally Chiropractic'];
   for(let i=0;i<names.length;i++){
    const t=14.25+i*8.73;
    shop(-1380+t*cs,-4894-t*sn,angle,8.73,26,names[i],[0x344043,0x274337,0x883b29,0x463431][i%4],
     i%3?0x956049:0xb58b6d,i%4===1?7.96:6.42)
   }
   shop(-1432,-4994,.197,17.5,15.7,'POUR COFFEEHOUSE',0x28342e);
   shop(-1442,-5041,0,21,26,'DENTAL CARE',blue,0xa88b68);
   for(const [i,txt] of ['FRY ORTHODONTICS','HOKULIA','SUNNYBROOK'].entries())
    shop(-1284+i*14,-5043,0,14,23,txt,[blue,crimson,coffee][i],0xab795a);
   pylon(-1236,-5069,[['SUNNYBROOK',coffee,1.18],['AUSTIN’S',iron,1.19],['SUBWAY',0x215633,1.08]],6.68,5.46);
   // A hedge island separates the frontage row from the circulation aisle.
   island(-1372,-4872,16,2.5,false);
   for(let i=0;i<10;i++)bush(-1379+i*1.44,.45,-4872,1.4,.91,1.34,0x607537,i);
   function parking(x,z,count,a,prob=.45){
    const f=frontage(x,z,a),w=2.97;
    for(let i=0;i<=count;i++){
     f.b(w*i,.028,0,.096,.015,5.5,0xe2dfcd);
     if(i<count&&random()<prob)f.plot(w*(i+.5),0,(X,Z)=>park(X,Z,a))
    }
   }
   for(const x of [-1318,-1325,-1343,-1350]){
    parking(x,-4887,14,half);parking(x,-4968,10,half)
   }
   for(const x of [-1241,-1259,-1266,-1287,-1294]){
    parking(x,-4897,16,half,.3);parking(x,-4962,18,half,.29)
   }
   for(const [x,z] of [[-1346,-4881],[-1346,-4946],[-1325,-4970],[-1300,-4828],[-1258,-4850],[-1263,-4950],[-1251,-5029]]){
    lantern(x,z)
   }

   // Olathe Northwest. The south façade faces College. A recessed glass
   // commons joins the athletic block to the long east classroom wing.
   const redBrick=0x9f503d,alum=0xabaea9;
   function schoolBlock(x,z,w,d,h,col){
    const f=frontage(x,z);
    f.wall(0,h/2,-d/2,w,h,d,col);
    f.b(0,h,-d/2,w+.18,.37,d+.24,alum);
    f.b(0,.47,.04,w,.87,.26,0xafa396);
    f.b(0,h-.59,.035,w,.11,.17,0x763a2c);
    for(let i=0;i<w/12-1;i++){
     const u=(i+.8)*12-w/2;
     f.b(u,h+.42,-d*.69,4.83,.9,3.88,alum);
     f.b(u,h+.79,-d*.69,4.84,.23,3.9,metal)
    }
    return f
   }
   function panes(f,x,y,w,h,n){
    f.b(x,y,.069,w+.24,h+.26,.168,iron);
    f.panel(x,y,.17,w,h,0x7595af,display);
    for(let i=1;i<n;i++)f.b(x-w/2+i*w/n,y,.227,.091,h,.12,slate);
    f.b(x,y+h*.21,.226,w,.086,.13,slate);
    f.b(x,y-h*.5-.142,.195,w+.42,.155,.42,0xcebfa8)
   }
   const gym=schoolBlock(-1084,-5263,71,92,14.7,0xa96149);
   const commons=schoolBlock(-1027,-5253,39,96,12.9,0x8a4535);
   const classes=schoolBlock(-944,-5271,127,91,12.4,0xbd795b);
   const entry=schoolBlock(-986,-5246,44,25,12.8,redBrick);
   schoolBlock(-966,-5362,64,22,9.6,0xbb795f);
   for(let j=-3;j<=3;j++){
    gym.b(j*10,7.42,.17,1,14.83,.6,0x803c2e);
    panes(gym,j*10,11.1,7.68,2.23,5)
   }
   gym.letters('R A V E N S',0,6.12,.56,28,3.5);
   for(let i=0;i<17;i++)for(const y of [2.63,6.43,10.13])panes(classes,(i-8)*7.28,y,5.31,1.82,4);
   for(let i=-4;i<=4;i++){
    const u=i*4.12;
    for(const y of [2.34,6.16,9.99])panes(commons,u,y,3.88,3.51,3);
    commons.b(u-2.06,6.37,.27,.15,12.71,.38,alum)
   }
   commons.b(0,4.44,2.38,38.6,.54,5.22,slate);
   commons.b(0,4.67,2.38,38.77,.093,5.44,alum);
   commons.b(0,4.19,2.36,38.73,.129,5.34,0x366299);
   for(let j=-4;j<=4;j++){
    commons.b(j*4.15,2.14,4.51,.19,4.28,.19,slate);
    commons.b(j*4.15,4.02,3,.45,.12,.52,0xffeaa5,districtLight)
   }
   for(let j=-2;j<=2;j++){
    const u=j*2.32;
    commons.b(u,1.65,.47,2.28,3.22,.29,raven);
    for(const k of [-1,1]){
     commons.panel(u+k*.556,1.84,.634,.969,2.29,blue,display);
     commons.b(u+k*.554,1.29,.677,.94,.084,.094,alum)
    }
   }
   commons.letters('M A I N    E N T R A N C E',0,4.45,5.05,10.64,.47);
   for(let i=-5;i<=5;i++)panes(entry,i*3.61,2.69,2.43,2.42,2);
   for(const y of [.88,4.81,11.95])entry.b(0,y,.07,44,.094,.21,0xb87e68);
   for(const [text,y,w,h] of [['OLATHE NORTHWEST HIGH SCHOOL',8.94,38.46,2.24],['21300 COLLEGE BLVD.',6.49,17.8,1.29]]){
    entry.letters(text,.06,y-.089,.076,w,h,0x492720);
    entry.letters(text,0,y,.119,w,h,0xece5dd)
   }
   stripe(-1004,-5243,98,23,.027,0xbab4a8,sidewalk);
   stripe(-975,-5181,95,75,.009,asphalt,pavement);
   stripe(-911,-5190,52,88,.009,asphalt,pavement);
   stripe(-1087,-5190,91,67,.01,asphalt,pavement);
   stripe(-1025,-5196,76,39,.009,asphalt,pavement);
   for(const [x,z,n] of [[-1015,-5209,36],[-1121,-5210,24],[-1120,-5194,24],[-1015,-5193,39],
    [-1121,-5187,24],[-1015,-5186,39],[-1113,-5159,22],[-1013,-5158,37],[-1006,-5151,32],[-1111,-5165,22]]){
    parking(x,z,n,0,.37)
   }
   for(let i=0;i<13;i++)stripe(-1038.5,-5230+i*.82,4.57,.48,.086,ivory);
   for(let i=0;i<20;i++){
    const x=-1044+i*4.12,z=-5235;
    instance(tube,x,.57,z,.249,1.14,.249,slate);post(x,z,.138);
    instance(tube,x,.95,z,.261,.083,.261,alum)
   }
   for(const j of [-1,1]){
    const x=-986+j*17.89;
    stripe(x,-5239,6.3,7.8,.065,0x584531);
    for(let i=-2;i<=2;i++)bush(x+i*1.13,.52,-5237.3,1.36,.98,1.56,0x557034,i);
    tree(x,-5240,6.1)
   }
   for(const [x,z] of [[-1046,-5198],[-952,-5177],[-1109,-5176],[-919,-5200],[-1138,-5186],[-897,-5162],
     [-1039,-5117],[-1018,-5139],[-1018,-5193],[-1019,-5210],[-1041,-5148]]){
    lantern(x,z,9.1);
    const k=x< -1030?1:-1;
    box(x+k*.91,6.03,z,1.62,3.07,.046,raven);
    box(x+k*.91,4.74,z,1.62,.34,.081,iron);
    print('ONW',x+k*.91,6.24,z+.041,1.42,.86,0,0xffffff);
    print('RAVENS',x+k*.91,5.51,z+.041,1.36,.31,0,0xffffff)
   }
   // A folded flag above the entrance walk, including the dark blue canton.
   function flag(x,z,h,us){
    post(x,z,.114);instance(tube,x,h/2,z,.157,h,.157,alum);
    instance(ico,x,h,z,.153,.153,.153,marigold);
    const p=(i,j)=>[x+i*.36,h-.31-j*.155-.23*Math.sin(i*.31),z+.17*Math.sin(i*1.24)];
    for(let i=0;i<11;i++)for(let j=0;j<13;j++)
     quad(solid,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),us?(i<5&&j<7?0x1f3558:j%2?ivory:0xb72e37):j<9?raven:iron);
    if(us)for(let i=0;i<6;i++)for(let j=0;j<5;j++){
     const [X,Y,Z]=p(.42+i*.81,.52+j*1.39);box(X,Y,Z+.02,.078,.08,.126,ivory)
    }else print('ONW',x+2,h-1.45,z+.24,3.3,.93,0,ivory)
   }
   flag(-1012,-5237,15,true);flag(-1015,-5237,12,false);
   const welcome=frontage(-1007,-5114,-.46);
   welcome.wall(0,1.5,-.65,15,3,1.3,redBrick);
   welcome.b(0,3.13,-.62,15.37,.31,1.67,sand);
   welcome.letters('OLATHE NORTHWEST',0,2.24,.048,13.41,1.02);
   welcome.letters('H I G H   S C H O O L',0,1.16,.048,8.81,.68);
   for(let i=-7;i<=7;i++)welcome.hedge(i,1,.51);
   // Athletic fields to the east. Grouped bleachers and floodlights.
   for(const x of [-741,-1352]){
    stripe(x,-5314,65,117,.012,0x597340);
    for(let i=-5;i<=5;i++)stripe(x,-5314+i*9.144,54,.112,.028,ivory);
    for(const j of [-1,1]){
     stripe(x+j*27,-5314,.129,91.45,.028,ivory);
     for(let k=0;k<8;k++)box(x+j*(35+k*.68),k*.42+.3,-5314,.68,.32,54,0xa1a7a8);
     for(const z of [-5355,-5273]){
      const X=x+j*32.1;
      instance(tube,X,9,z,.31,18,.31,metal);post(X,z,.189);
      for(let i=-2;i<=2;i++)box(X,18,z+i*.99,.64,.82,.89,0xc3cecb)
     }
    }
   }

   // Mast arms, double-sided street blades, marked approaches and stop lines.
   function junction(x,z,r,t){
    for(const a of [0,half,PI,-half]){
     const f=frontage(x,z,a),side=r-.92;
     f.plot(side,-side,(X,Z)=>post(X,Z,.15));
     f.b(side,3.89,-side,.21,7.78,.21,metal);
     f.b(.24,7.43,-side,2*side,.2,.2,metal);
     // Keep the guided 119th approach and College through lanes green.
     const through=Math.abs(Math.sin(a))>.99;
     for(const u of [r*.26,r*.563]){
      f.b(u,6.52,-side,.63,1.74,.66,iron);
      for(let j=0;j<3;j++){
       const lit=j===(through?2:0);
       instance(ico,...f.p(u,7.02-j*.506,-side+.35),.188,.189,.09,
         lit?(through?0x00e57a:0xfc4534):0x322b27,a,0,0,lit?unlit:solid)
      }
     }
     f.b(-2.08,6.89,-side,4.45,.86,.15,0x18574a);
     f.letters(Math.abs(Math.sin(a))>.5?'Lone Elm Rd':t,-2.08,6.89,-side+.091,4.17,.62);
     f.b(r*.29,.108,r+.46,r*.53,.012,.36,ivory);
     for(let k=-5;k<=5;k++)f.b(k*r*.14,.104,r-1.6,r*.07,.012,2.47,ivory)
    }
   }
   junction(-1214.5,-3471.7,11,'W 119th St');
   junction(-1221,-5097.7,18.3,'College Blvd');
   streetSign(-1207,-4754,'W 112th Ter','S Lone Elm Rd');
   // Windows and blade sign on the side of the store seen from Laverty.
   const sideStore=frontage(-1285.74,-4790.45,-half);
   sideStore.panel(0,3.52,.034,17.83,6.94,0xac8666,brick);
   sideStore.letters('BUDDY’S',0,5.43,.091,8.2,1.57,0x8c2621);
   for(let k=-2;k<=2;k++)panes(sideStore,k*2.83,2.46,2.41,2.93,2);
   const sidePub=frontage(-1391.76,-4881.41,angle-half);
   sidePub.panel(0,3.7,.076,27.91,7.4,0x99503d,brick);
   sidePub.letters('AUSTIN’S',0,5.32,.103,11.83,2.14);
   for(let i=-3;i<=3;i++)panes(sidePub,i*3.37,2.26,2.89,2.64,2);
   // Roadside plantings are deterministic and respect mapped driveways.
   function grove(x,z,h){
    if(blocked(x,z))return;
    const q=nearest(x,z);
    if(q.dist>q.seg.w*.5+3.21)tree(x,z,h)
   }
   for(const [X,Z,W,D,n] of [
    [-1304,-3900,102,829,72],[-1160,-4059,59,215,45],[-1198,-4464,20,522,38],
    [-1298,-4505,65,563,44],[-1400,-4779,158,126,39],[-1452,-4968,41,292,43],
    [-1180,-4948,43,298,37],[-960,-5040,300,49,45],[-1132,-5066,106,19,23],
    [-1052,-5422,367,45,41],[-1077,-5164,156,43,19],[-804,-5363,41,248,31],
    [-1164,-5160,61,103,19],[-1512,-5198,154,195,23],[-1280,-5155,31,129,15],
    [-501,-3374,1087,71,81],[-366,-3555,710,121,102],[-680,-3630,252,68,41],
    [-865,-3699,97,102,19],[-963,-3890,158,112,21],[-1477,-3440,195,233,48],
    [-1157,-3398,165,43,21],[-957,-3680,31,162,19],[-886,-3576,137,142,26]
   ])for(let i=0;i<n;i++)grove(X+(random()-.5)*W,Z+(random()-.5)*D,6+random()*10);
   for(const x of [-1197,-1178,-1153,-1114,-1088,-1044,-998,-938,-872,-787,-682,-532,-459,-395,-276,-201,-110]){
    grove(x,-3490-random()*7,5+random()*4);
    grove(x+4,-3452+random()*9,6.3+random()*6)
   }
   for(let i=0;i<32;i++){
    const z=-3510-39*i;
    grove(-1234-random()*8,z,7+random()*7);
    grove(-1195-random()*5,z-8,6+random()*5)
   }
   for(let i=0;i<33;i++){
    const x=-1191+i*6.1,z=-3682.2+Math.sin(i*.14)*1.2;
    bush(x,.7,z,3.7,1.31,1.8,0x47652d,0);
    if(i%3===0)grove(x,z,4+random()*1.2)
   }
   for(let i=0;i<13;i++){
    grove(-1188,-3818+i*10,4.2+random()*2.8);
    grove(-1238,-3791+i*17,6.2+random()*5);
    grove(-1395-i*3.4,-4861+random()*8,6.4+random()*5)
   }
   // Low privacy fences, split rails and a windbreak on the open side.
   function fence(x,z,a,n,w){
    const f=frontage(x,z,a);
    for(let i=0;i<n;i++){
     const u=i*2.67;
     const [X,,Z]=f.p(u,0,0),q=nearest(X,Z);
     if(q.dist<q.seg.w/2+3||blocked(X,Z))continue;
     f.b(u,.71,0,.16,1.46,.16,w?coffee:putty);
     if(w)f.b(u+1.33,.7,0,2.64,1.29,.082,0x95816c);
     else for(const h of [.44,.86,1.26])f.b(u+1.33,h,0,2.67,.13,.078,0xbcb19b)
    }
   }
   fence(-1232,-3502,half,212,false);
   fence(-1235,-4116,half,183,false);
   fence(-1202,-4111,half,226,true);
   fence(-1178,-3455,0,144,true);
   fence(-650,-3448,0,88,false);
   for(const [x,z] of [[-1210,-3488],[-1194,-3834],[-1251,-4801],[-1253,-4848],[-1374,-4876],
    [-1326,-4862],[-1320,-4910],[-1334,-5038],[-1075,-5140],[-972,-5137],[-1402,-4880]]){
    for(let i=-3;i<=3;i++){
     const X=x+i*1.21,q=nearest(X,z);
     if(q.dist>q.seg.w/2+1.35&&!blocked(X,z))bush(X,.37,z,1.32,.68+random()*.42,1.34,pick([0x44632a,0x72843c,0x586b2c]),i)
    }
   }
  }
