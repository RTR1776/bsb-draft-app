// Downtown work vehicles: an original two-door compact pickup and a short delivery van.
(function () {
  'use strict';

  window.makeFleetVehicle = function makeFleetVehicle(T, kind, color) {
    if (kind !== 'van' && kind !== 'pickup') return null;
    const van = kind === 'van';
    const group = new T.Group();
    group.name = van ? 'Prairie Parcel van' : 'Prairie compact pickup';
    const shell = {pos: [], col: []}, lights = {pos: [], col: []};
    const body = new T.Color(color === undefined ? (van ? '#e0d7ba' : '#518c87') : color);
    const shade = q => body.clone().multiplyScalar(q);
    const shadow = '#242e31', rubber = '#21262a', alloy = '#bac1bc', glass = '#426874';
    const pigments = new Map();
    function triangle(a,b,c,col,target=shell) {
      if (!col.isColor && !pigments.has(col)) pigments.set(col,new T.Color(col));
      const pigment=col.isColor ? col : pigments.get(col);
      target.pos.push(...a,...b,...c);
      for(let i=0;i<3;i++) target.col.push(pigment.r,pigment.g,pigment.b);
    }
    function quad(a,b,c,d,col,target=shell) {
      triangle(a,b,c,col,target); triangle(a,c,d,col,target);
    }
    function box(x,y,z,w,h,d,col,target=shell) {
      const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z+d/2,n=z-d/2;
      quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],col,target);
      quad([r,b,n],[l,b,n],[l,t,n],[r,t,n],col,target);
      quad([l,b,n],[l,b,f],[l,t,f],[l,t,n],col,target);
      quad([r,b,f],[r,b,n],[r,t,n],[r,t,f],col,target);
      quad([l,t,f],[r,t,f],[r,t,n],[l,t,n],col,target);
      quad([l,b,n],[r,b,n],[r,b,f],[l,b,f],col,target);
    }

    const tire=.35, axles=van?[-1.32,1.46]:[-1.47,1.43];
    const radius=.397;
    const rear=van?-2.35:-2.49, front=van?2.28:2.47, width=van?.953:.9;
    const rail=van?.892:.887;
    const stations=[rear,front];
    for(const axle of axles){
      for(let i=0;i<=12;i++) stations.push(axle-radius*Math.cos(Math.PI*i/12));
    }
    stations.sort((a,b)=>a-b);
    // The lower body has four open wheel wells. Dark inner lips separate tires from paint.
    for (const s of [-1,1]) {
      for(let i=1;i<stations.length;i++){
        const a=stations[i-1], b=stations[i];
        const center=axles.find(axle=>Math.abs((a+b)*.5-axle)<radius);
        const floor=z=>center===undefined?.272:tire+Math.sqrt(Math.max(0,radius*radius-(z-center)**2));
        const points=z=>[[s*(width-.032),floor(z),z],[s*width,rail-.078,z],[s*(width-.022),rail,z]];
        const p=points(a), q=points(b);
        quad(p[0],q[0],q[1],p[1],shade(.83)); quad(p[1],q[1],q[2],p[2],body);
        if(center!==undefined) {
          const inner=v=>[v[0]-s*.143,v[1],v[2]];
          quad(p[0],inner(p[0]),inner(q[0]),q[0],rubber);
        }
      }
    }
    box(0,.475,0,width*1.53,.327,front-rear-.15,shadow);
    for(const z of [front,rear]){
      box(0,.57,z,width*1.94,.59,.012,body);
      box(0,.349,z+Math.sign(z)*.026,width*2.03,.146,.105,van?rubber:alloy);
    }
    // Eight square chrome spokes around a steel dish, baked into the shared mesh.
    for(const xSide of [-1,1]) for(const z of axles){
      const edge=width+.018;
      const v=(x,r,a)=>[xSide*x,tire+r*Math.sin(a),z+r*Math.cos(a)];
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        quad(v(edge-.203,tire-.015,a),v(edge-.021,tire,a),v(edge-.021,tire,b),v(edge-.203,tire-.015,b),rubber);
        quad(v(edge-.021,tire,a),v(edge,tire-.026,a),v(edge,tire-.026,b),v(edge-.021,tire,b),'#404341');
        quad(v(edge,tire-.026,a),v(edge,.192,a),v(edge,.192,b),v(edge,tire-.026,b),rubber);
        quad(v(edge,.192,a),v(edge+.006,.152,a),v(edge+.006,.152,b),v(edge,.192,b),alloy);
        triangle(v(edge+.002,0,0),v(edge+.002,.153,a),v(edge+.002,.153,b),i%2?'#75827f':'#93a1a0');
        if(i%2===0){
          quad(v(edge+.013,.095,a),v(edge+.013,.143,a+.035),v(edge+.013,.143,b-.018),
               v(edge+.013,.095,b-.026),'#404b4d');
        }
        triangle(v(edge+.021,0,0),v(edge+.021,.072,a),v(edge+.021,.072,b),'#c4c4ae');
      }
    }
    // Cab structure with raked windshield, roof crown and separate glass side openings.
    // Profiles describe the corners of each transverse ring and the small rounded shoulder.
    function section(z,half,wall,roofHalf,roofHeight) {
      return {z,half,wall,roofHalf,roofHeight};
    }
    function cab(profiles) {
      const ring=(q,s)=>[[s*q.half,rail,q.z],[s*q.half,q.wall,q.z],
        [s*q.roofHalf,q.roofHeight,q.z],[0,q.roofHeight+.015,q.z]];
      for(let i=1;i<profiles.length;i++){
        const p=profiles[i-1], q=profiles[i];
        for(const s of [-1,1]){
          const a=ring(p,s), b=ring(q,s);
          for(let j=0;j<3;j++) quad(a[j],b[j],b[j+1],a[j+1],j===2?shade(1.08):body);
        }
      }
      for(const end of [profiles[0],profiles[profiles.length-1]]){
        const a=ring(end,-1), b=ring(end,1);
        for(let j=0;j<3;j++) quad(a[j],b[j],b[j+1],a[j+1],body);
      }
    }
    function faceGlass(topZ,topY,topW,bottomZ,bottomY,bottomW) {
      const top=[-topW,topY,topZ], topR=[topW,topY,topZ], low=[-bottomW,bottomY,bottomZ], lowR=[bottomW,bottomY,bottomZ];
      quad(top,topR,lowR,low,shadow);
      const at=(t,u)=>[(topW*(1-t)+bottomW*t)*u,topY+(bottomY-topY)*t+.005,topZ+(bottomZ-topZ)*t+.001];
      quad(at(.046,-.974),at(.046,.974),at(.95,.974),at(.95,-.974),glass);
      quad(at(.056,-.97),at(.056,.97),at(.20,.97),at(.20,-.97),'#5d8088');
      for(const s of [-1,1]){
        quad(at(.901,s*.13),at(.88,s*.77),at(.893,s*.77),at(.924,s*.13),shadow);
      }
    }
    function sidePlane(s,x,points,col,target=shell) {
      quad(...points.map(([z,y])=>[s*x,y,z]),col,target);
    }
    const sideBase=width-.022;
    if(van){
      cab([section(rear,.932,1.99,.849,2.075),section(-2.19,.932,2.032,.842,2.138),
        section(.764,.932,2.032,.842,2.138),section(1.571,.932,1.228,.831,1.286),
        section(front,.901,.988,.802,1.039)]);
      faceGlass(.801,2.127,.809,1.527,1.357,.853);
      for(const s of [-1,1]){
        const xa=sideBase+.005;
        sidePlane(s,xa,[[.065,1.24],[1.482,1.24],[.749,2.006],[.065,2.006]],shadow);
        sidePlane(s,xa+.0025,[[.10,1.277],[1.384,1.277],[.728,1.961],[.10,1.961]],glass);
        sidePlane(s,xa+.007,[[-2.27,1.066],[1.491,1.066],[1.533,1.112],[-2.27,1.112]],'#df9151');
        sidePlane(s,xa+.007,[[-2.27,1.123],[1.495,1.123],[1.526,1.148],[-2.27,1.148]],'#4d7371');
        sidePlane(s,xa+.002,[[-.012,rail],[.0,rail],[.0,2.014],[-.012,2.014]],shade(.52));
        box(s*(xa+.015),1.178,.143,.033,.039,.134,shadow);
        box(s*.982,1.291,1.235,.13,.045,.059,shadow);
        box(s*1.049,1.358,1.233,.108,.194,.144,shadow);
        box(s*1.05,1.362,1.157,.092,.158,.012,alloy);
        // Door marker lights on the roof corners and tall vertical rear lights.
        box(s*.781,2.018,.875,.081,.031,.046,'#ffc36c',lights);
        box(s*.836,.796,rear-.011,.115,.251,.025,'#f65037',lights);
      }
      for(const x of [-.413,.413]){
        box(x,1.406,rear-.013,.68,.487,.028,shadow);
        box(x,1.41,rear-.03,.622,.421,.013,'#536c75');
      }
      box(0,1.421,rear-.017,.019,1.042,.025,shadow);
      box(.139,1.011,rear-.024,.14,.038,.034,shadow);
      box(0,1.825,-2.354,.319,.043,.013,'#f54430',lights);
      box(0,.863,front+.012,1.70,.199,.029,shadow);
      for(const s of [-1,1]){
        box(s*.674,.878,front+.033,.332,.128,.02,'#eae7cb',lights);
        box(s*.847,.871,front+.033,.066,.117,.02,'#ffb653',lights);
      }
    }else{
      // The bed is open, with a recessed floor, pressed ribs and tailgate.
      box(0,.739,-1.46,1.627,.101,2.038,shade(.48));
      for(let i=0;i<11;i++) box(-.716+i*.144,.797,-1.47,.047,.025,1.901,shade(.72));
      for(const s of [-1,1]){
        box(s*.846,.907,-1.429,.102,.409,2.121,body);
        box(s*.843,1.121,-1.429,.119,.036,2.119,shade(1.1));
        box(s*.718,.746,-1.47,.231,.255,.775,shade(.58));
      }
      box(0,.909,rear+.042,1.796,.415,.083,body);
      box(0,1.085,rear-.007,.23,.037,.02,shadow);
      box(0,1.119,rear+.045,1.765,.034,.097,shade(1.11));
      cab([section(-.43,.878,1.619,.78,1.702),section(-.337,.878,1.663,.784,1.747),
        section(.594,.878,1.667,.788,1.749),section(1.178,.878,1.063,.804,1.113),
        section(front,.858,.923,.802,.969)]);
      faceGlass(.618,1.751,.764,1.151,1.172,.787);
      box(0,1.413,-.437,1.43,.382,.019,shadow);
      box(0,1.411,-.45,1.366,.319,.012,glass);
      box(0,1.408,-.457,.018,.329,.012,shadow);
      for(const s of [-1,1]){
        const xa=.884;
        sidePlane(s,xa,[[-.301,1.099],[1.114,1.099],[.566,1.651],[-.301,1.651]],shadow);
        sidePlane(s,xa+.003,[[-.269,1.128],[1.019,1.128],[.547,1.609],[-.269,1.609]],glass);
        sidePlane(s,xa+.006,[[.703,1.133],[.723,1.133],[.5,1.603],[.482,1.603]],alloy);
        box(s*.887,1.013,-.172,.026,.049,.168,shadow);
        box(s*.956,1.208,.767,.14,.035,.05,alloy);
        box(s*1.014,1.25,.773,.113,.134,.109,alloy);
        box(s*1.013,1.25,.714,.09,.111,.013,glass);
        sidePlane(s,.906,[[rear+.057,.907],[-.435,.907],[-.435,.961],[rear+.057,.961]],'#dcb681');
        sidePlane(s,.886,[[-.425,.907],[2.438,.907],[2.438,.947],[-.425,.962]],'#dcb681');
        box(s*.803,.868,rear-.014,.142,.225,.024,'#f34e36',lights);
      }
      box(0,.785,front+.007,1.704,.298,.033,alloy);
      box(0,.785,front+.031,1.614,.251,.021,shadow);
      for(const s of [-1,1]){
        box(s*.676,.805,front+.046,.243,.167,.018,'#e9e5bf',lights);
        box(s*.676,.68,front+.045,.234,.043,.018,'#ffbe5c',lights);
      }
    }
    for(let i=0;i<3;i++) box(0,(van?.802:.708)+.057*i,front+.047,van?.86:.995,.012,.014,alloy);
    box(0,.511,rear-.014,.424,.153,.023,'#dddbc5');

    function mesh(batch,material) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(batch.pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(batch.col,3));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const part=new T.Mesh(geo,material);
      group.add(part);
      return part;
    }
    const solids=mesh(shell,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
      specular:0x1b2628,shininess:21}));
    solids.castShadow=true;solids.receiveShadow=true;
    mesh(lights,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    // The two-sided cargo livery shares one texture and one draw call.
    if(van && typeof document!=='undefined'){
      const canvas=document.createElement('canvas');
      canvas.width=512; canvas.height=192;
      const ctx=canvas.getContext('2d');
      if(ctx){
        ctx.fillStyle='#263e40';ctx.fillRect(0,0,512,192);
        ctx.fillStyle='#edb361';ctx.fillRect(0,0,13,192);
        ctx.fillStyle='#f2e7c9';ctx.font='italic bold 73px Arial, sans-serif';
        ctx.textAlign='left';ctx.fillText('PRAIRIE',36,73);
        ctx.font='bold 42px Arial, sans-serif';ctx.fillText('PARCEL SERVICE',36,123,440);
        ctx.font='24px Arial, sans-serif';ctx.fillStyle='#eab775';ctx.fillText('OLATHE, KANSAS',36,165);
        const texture=new T.CanvasTexture(canvas);
        const coords=[], uvs=[];
        for(const side of [-1,1]){
          const near=side<0?-.286:-1.978, far=side<0?-1.978:-.286;
          const ll=[side*.937,1.319,far], lr=[side*.937,1.319,near],
            ur=[side*.937,1.858,near], ul=[side*.937,1.858,far];
          for(const q of [ll,lr,ur,ll,ur,ul]) coords.push(...q);
          uvs.push(0,0,1,0,1,1,0,0,1,1,0,1);
        }
        const geometry=new T.BufferGeometry();
        geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
        geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
        group.add(new T.Mesh(geometry,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide})));
      }
    }
    return group;
  };
})();
