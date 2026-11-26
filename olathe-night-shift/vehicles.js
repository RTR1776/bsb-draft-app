// Original "Night Shift" fastback. Local +Z is the nose, local +Y is up.
(function () {
  'use strict';

  function makeCar(T, bodyColor, detailed = true) {
    const group = new T.Group();
    group.name = 'Prairie fastback';
    const shell = {positions: [], colors: []};
    const lamps = {positions: [], colors: []};
    const base = new T.Color(bodyColor === undefined ? '#d64b37' : bodyColor);
    const palette = new Map();
    const shade = (amount) => base.clone().multiplyScalar(amount);
    const paint = [shade(.48), shade(.66), shade(.83), base, shade(1.12), shade(1.28)];
    function colorOf(value) {
      if (value.isColor) return value;
      if (!palette.has(value)) palette.set(value, new T.Color(value));
      return palette.get(value);
    }
    function tri(a, b, c, color, batch = shell) {
      const col = colorOf(color);
      batch.positions.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) batch.colors.push(col.r,col.g,col.b);
    }
    function quad(a, b, c, d, color, batch = shell) {
      tri(a,b,c,color,batch);
      tri(a,c,d,color,batch);
    }
    function box(x0,y0,z0,x1,y1,z1,color,batch = shell) {
      const a=[x0,y0,z0], b=[x1,y0,z0], c=[x1,y1,z0], d=[x0,y1,z0];
      const e=[x0,y0,z1], f=[x1,y0,z1], g=[x1,y1,z1], h=[x0,y1,z1];
      quad(e,f,g,h,color,batch); quad(b,a,d,c,color,batch);
      quad(f,b,c,g,color,batch); quad(a,e,h,d,color,batch);
      quad(h,g,c,d,color,batch); quad(a,b,f,e,color,batch);
    }
    function complete(batch, material) {
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(batch.positions,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(batch.colors,3));
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,material);
      group.add(mesh);
      return mesh;
    }
    const rubber='#222831', shadow='#19242b', alloy='#bcc0b9', bright='#d4c8ac';
    // The shoulder line and the rolled edge of the hood make the body one continuous wedge.
    // [longitudinal position, half width, deck height, belt height]
    const shape=[
      [-2.32,.846,.791,.697],[-2.16,.929,.848,.742],[-1.53,.976,.89,.801],
      [-.84,.941,.884,.793],[.58,.908,.849,.785],[1.35,.959,.831,.763],
      [1.93,.931,.773,.684],[2.235,.886,.684,.578],[2.32,.814,.59,.521]
    ];
    const wheelCenters=[-1.36,1.36], wheelY=.344, tireR=.344, archR=.414;
    function section(z) {
      let i=1;
      while(i<shape.length-1 && z>shape[i][0]) i++;
      const a=shape[i-1], b=shape[i];
      const f=(z-a[0])/(b[0]-a[0]);
      return [1,2,3].map(k=>a[k]+(b[k]-a[k])*f);
    }
    const stations=shape.map(s=>s[0]);
    const archSegments=detailed?14:8;
    for(const axle of wheelCenters) {
      for(let j=0;j<=archSegments;j++) stations.push(axle-archR*Math.cos(Math.PI*j/archSegments));
    }
    stations.sort((a,b)=>a-b);
    function side(z, sign, lower) {
      const [w,top,belt]=section(z);
      const delta=Math.min(...wheelCenters.map(c=>Math.abs(z-c)));
      const inArch=delta<archR+.000001;
      const bottom=inArch?wheelY+Math.sqrt(Math.max(0,archR*archR-delta*delta)):.218;
      const low=(lower===undefined)?bottom:lower;
      return [[sign*(w-.042),low,z],[sign*w,belt,z],[sign*(w-.089),top,z],
              [sign*(w*.68),top+.034,z],[0,top+.039,z]];
    }
    for(let i=1;i<stations.length;i++){
      const z0=stations[i-1],z1=stations[i];
      const inArch=wheelCenters.some(c=>Math.abs((z0+z1)/2-c)<archR);
      for(const s of [-1,1]){
        const a=side(z0,s,inArch?undefined:.218), b=side(z1,s,inArch?undefined:.218);
        for(let j=0;j<4;j++){
          const col=[paint[2],paint[3],paint[4],paint[3]][j];
          quad(a[j],a[j+1],b[j+1],b[j],col);
        }
        if(inArch){
          const inset=p=>[p[0]-s*.155,p[1]-.008,p[2]];
          quad(a[0],b[0],inset(b[0]),inset(a[0]),rubber);
          if(detailed){
            const lip=p=>[p[0]+s*.003,p[1]+.018,p[2]];
            quad(a[0],b[0],lip(b[0]),lip(a[0]),paint[1]);
          }
        }
      }
    }
    box(-.756,.215,-2.20,.756,.465,2.26,shadow);
    function endCap(z) {
      const a=side(z,-1,.218), b=side(z,1,.218);
      for(let j=0;j<3;j++) quad(a[j],b[j],b[j+1],a[j+1],j===0?paint[1]:paint[3]);
      quad(a[3],b[3],b[4],a[4],paint[3]);
    }
    endCap(-2.32); endCap(2.32);

    // Long swept rear hatch, a short roof plateau and a low raked windshield.
    const canopy=[
      [-1.63,.786,.828,.87], [-.59,.666,1.244,1.297],
      [.07,.673,1.263,1.319], [.83,.797,.852,.869]
    ];
    function canopyStrip(i,col) {
      const a=canopy[i], b=canopy[i+1];
      const left = row=>[-row[1],row[2],row[0]], right = row=>[row[1],row[2],row[0]];
      quad(left(a),[0,a[3],a[0]],[0,b[3],b[0]],left(b),col);
      quad([0,a[3],a[0]],right(a),right(b),[0,b[3],b[0]],col);
    }
    canopyStrip(0,'#283e4c'); canopyStrip(1,paint[4]); canopyStrip(2,'#46707a');
    function onCanopy(seg,t,across,offset=0) {
      const a=canopy[seg], b=canopy[seg+1], mix=(k)=>a[k]+(b[k]-a[k])*t;
      return [across*mix(1), mix(3)+(mix(2)-mix(3))*Math.abs(across)+offset, mix(0)];
    }
    function onGlass(seg,t0,t1,left,right,col) {
      quad(onCanopy(seg,t0,left,.003),onCanopy(seg,t0,right,.003),
           onCanopy(seg,t1,right,.003),onCanopy(seg,t1,left,.003),col);
    }
    for(const seg of [0,2]){
      onGlass(seg,0,1,-1,-.953,paint[2]); onGlass(seg,0,1,.953,1,paint[2]);
      for(const side of [-1,1]){onGlass(seg,0,.029,0,side*.955,shadow);onGlass(seg,.96,1,0,side*.955,shadow);}
    }
    if(detailed){
      // Reflected horizon on the glass and fine heated rear-window wires.
      onGlass(0,.55,.64,-.95,0,'#314a58'); onGlass(0,.55,.64,0,.95,'#314b5b');
      onGlass(2,.18,.38,-.92,0,'#527a83'); onGlass(2,.18,.38,0,.92,'#547b81');
      for(let i=1;i<=9;i++) for(const side of [-1,1]) onGlass(0,i*.087,i*.087+.006,0,side*.95,'#607480');
      for(const s of [-1,1]){
        const pt=(u,t)=>onCanopy(2,t,s*u,.008);
        quad(pt(.13,.92),pt(.71,.875),pt(.71,.885),pt(.13,.932),shadow);
      }
    }

    for(const s of [-1,1]){
      function p(x,y,z){return [s*x,y,z];}
      const a=p(.813,.887,-1.51), b=p(.665,1.241,-.59), c=p(.673,1.262,.07), d=p(.802,.867,.819);
      quad(a,b,c,d,shadow);
      quad(p(.791,.917,-1.29),p(.672,1.208,-.57),p(.681,1.218,-.388),p(.805,.908,-.43),'#354d58');
      quad(p(.809,.907,-.36),p(.68,1.218,-.328),p(.678,1.229,.053),p(.79,.898,.711),'#466674');
      quad(p(.787,.919,-1.37),p(.672,1.233,-.591),p(.665,1.244,-.59),a,paint[2]);
      quad(p(.678,1.229,.053),c,d,p(.791,.893,.744),paint[2]);
      quad(p(.817,.88,-1.49),p(.803,.864,.813),p(.806,.879,.804),p(.815,.892,-1.46),alloy);
      // Flared rocker, beltline rub strip, flush handle, mirror pod and fore/aft markers.
      const x=.919;
      box(Math.min(s*x,s*(x+.018)),.225,-.935,Math.max(s*x,s*(x+.018)),.285,.929,paint[0]);
      if(detailed){
        const rub=(z,y)=>p(section(z)[0]+.006,y,z);
        for(const [z0,z1] of [[-2.12,-1.72],[-1.008,.956],[1.75,2.14]]){
          quad(rub(z0,.582),rub(z1,.582),rub(z1,.607),rub(z0,.607),rubber);
        }
        const handleX = Math.abs(section(-.52)[0]);
        box(Math.min(s*handleX,s*(handleX+.012)),.744,-.582,Math.max(s*handleX,s*(handleX+.012)),.775,-.406,shadow);
        const doorPts=[p(.926,.787,-.698),p(.928,.598,-.745),p(.9,.338,-.742),
                       p(.89,.335,.584),p(.915,.548,.703),p(.908,.788,.726)];
        for(let k=1;k<doorPts.length;k++){
          const q=doorPts[k-1], r=doorPts[k];
          quad(q,r,[r[0]+s*.003,r[1]+.006,r[2]+.009],
                    [q[0]+s*.003,q[1]+.006,q[2]+.009],paint[0]);
        }
        box(Math.min(s*.797,s*.908),.878,.515,Math.max(s*.797,s*.908),.908,.575,rubber);
        const lo=Math.min(s*.89,s*1.002), hi=Math.max(s*.89,s*1.002);
        box(lo,.876,.487,hi,.958,.636,paint[2]);
        quad([lo+.008,.887,.485],[hi-.008,.887,.485],[hi-.008,.947,.485],[lo+.008,.947,.485],'#8ba7a8');
        for(const [z,col] of [[-1.962,'#cd3c34'],[1.909,'#ffa34c']]){
          const xx=section(z)[0]-.005;
          quad(p(xx,.662,z-.072),p(xx,.663,z+.072),p(xx,.698,z+.072),p(xx,.697,z-.072),col,lamps);
        }
      }
    }

    // Four deep dished turbine wheels. Sidewall and rim are actual radial surfaces.
    function wheel(s,z){
      const slices=detailed?24:12;
      const outer=.983, inner=.731;
      const v=(x,r,ang)=>[s*x, wheelY+r*Math.sin(ang), z+r*Math.cos(ang)];
      for(let j=0;j<slices;j++){
        const a=2*Math.PI*j/slices, b=2*Math.PI*(j+1)/slices;
        quad(v(inner,tireR-.015,a),v(outer-.027,tireR,a),v(outer-.027,tireR,b),v(inner,tireR-.015,b),'#202327');
        quad(v(outer-.027,tireR,a),v(outer,tireR-.037,a),v(outer,tireR-.037,b),v(outer-.027,tireR,b),'#33363a');
        quad(v(outer,tireR-.037,a),v(outer,.219,a),v(outer,.219,b),v(outer,tireR-.037,b),rubber);
        quad(v(outer,.219,a),v(outer+.002,.198,a),v(outer+.002,.198,b),v(outer,.219,b),alloy);
        tri(v(outer-.003,0,0),v(outer-.003,.198,a),v(outer-.003,.198,b),'#333e43');
      }
      const spokes=detailed?10:5;
      for(let j=0;j<spokes;j++){
        const a=j*2*Math.PI/spokes;
        quad(v(outer+.004,.058,a),v(outer+.004,.193,a+.065),v(outer+.004,.193,a+.30),
             v(outer+.004,.058,a+.48),j%2?alloy:'#929fa1');
        tri(v(outer+.01,0,0),v(outer+.01,.064,a),v(outer+.01,.064,a+2*Math.PI/spokes),bright);
      }
    }
    for(const s of [-1,1]) for(const z of wheelCenters) wheel(s,z);

    // Three-segment wraparound rear lamps and a low ducktail spoiler.
    box(-.809,.432,-2.329,.809,.697,-2.315,shadow);
    for(const s of [-1,1]){
      const xr=(a,b)=>[Math.min(s*a,s*b),Math.max(s*a,s*b)];
      for(let i=0;i<3;i++){
        const [l,r]=xr(.369+i*.142,.501+i*.142);
        box(l,.513,-2.338,r,.649,-2.33,i===2?'#ff5339':'#ed4540',lamps);
        if(detailed) for (const y of [.548,.59]) box(l,y,-2.341,r,y+.006,-2.338,'#8c3637');
      }
      const [ll,rr]=xr(.273,.35);
      box(ll,.52,-2.337,rr,.64,-2.329,'#f4d5a3',lamps);
      const [l,r]=xr(.48,.604);
      box(l,.826,-2.162,r,.906,-2.062,shadow);
    }
    box(-.887,.893,-2.244,.887,.931,-2.047,paint[1]);
    box(-.825,.299,-2.347,.825,.383,-2.309,rubber);
    box(-.248,.438,-2.343,.248,.611,-2.331,'#ded6b4');
    if(detailed){
      for(const s of [-1,1]){
        box(Math.min(s*.61,s*.75),.204,-2.336,Math.max(s*.61,s*.75),.281,-2.213,alloy);
        box(Math.min(s*.625,s*.735),.217,-2.34,Math.max(s*.625,s*.735),.264,-2.337,shadow);
      }
    }
    // Flush front lamp covers and floor-level chin intake below the sloping nose.
    for(const s of [-1,1]){
      // Follow the actual deck camber so the lens remains above every hood facet.
      const lens=(x,z,offset)=>{
        const [w,top]=section(z), inner=w*.68, shoulder=w-.089;
        const camber=x<=inner?.039-.005*x/inner:.034*(shoulder-x)/(shoulder-inner);
        return [s*x,top+camber+offset,z];
      };
      quad(lens(.426,2.014,.006),lens(.808,2.014,.006),
           lens(.773,2.246,.006),lens(.426,2.246,.006),'#394c53');
      quad(lens(.442,2.033,.012),lens(.793,2.033,.012),
           lens(.759,2.228,.012),lens(.442,2.228,.012),'#d5e8db',lamps);
      if(detailed){
        for(const x of [.50,.59,.69,.75]) quad(lens(x,2.041,.016),lens(x+.008,2.041,.016),
          lens(x+.008,2.219,.016),lens(x,2.219,.016),'#819b9d');
        const [l,r]=[s*.56,s*.759].sort((a,b)=>a-b);
        box(l,.488,2.319,r,.537,2.327,'#ffa45e',lamps);
      }
    }
    box(-.57,.312,2.319,.57,.446,2.326,shadow);
    for(let i=0;i<(detailed?3:1);i++) box(-.55,.335+i*.035,2.326,.55,.341+i*.035,2.33,'#677270');
    box(-.84,.22,2.23,.84,.265,2.35,rubber);
    if(detailed){
      for(const s of [-1,1]){
        const lineX = .573*s;
        const line=(z,offset)=>[lineX+offset,section(z)[1]+.04,z];
        for(const [z0,z1] of [[.86,1.35],[1.35,1.92]]){
          quad(line(z0,0),line(z0,.008),line(z1,.008),line(z1,0),paint[2]);
        }
      }
    }
    const body=complete(shell,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
      shininess:detailed?35:17, specular:0x202c31}));
    body.castShadow=true;
    body.receiveShadow=true;
    complete(lamps,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));

    if(detailed && typeof document!=='undefined'){
      const canvas=document.createElement('canvas');
      canvas.width=512; canvas.height=192;
      const ctx=canvas.getContext('2d');
      if(ctx){
        ctx.fillStyle='#e4dfbc'; ctx.fillRect(0,0,512,192);
        ctx.strokeStyle='#315a66'; ctx.lineWidth=7; ctx.strokeRect(5,5,502,182);
        ctx.fillStyle='#345c64'; ctx.font='bold 32px Georgia, serif'; ctx.textAlign='center';
        ctx.fillText('K A N S A S',256,42);
        ctx.font='bold 76px Arial, sans-serif'; ctx.fillStyle='#222f3b'; ctx.fillText('NIGHT SHIFT',256,133,473);
        ctx.fillStyle='#6c8384'; ctx.font='bold 19px sans-serif'; ctx.fillText('JOHNSON COUNTY',256,170);
        const tex=new T.CanvasTexture(canvas);
        const plate=new T.Mesh(new T.PlaneGeometry(.477,.163),new T.MeshBasicMaterial({map:tex}));
        plate.position.set(0,.524,-2.345); plate.rotation.y=Math.PI;
        group.add(plate);
      }
    }
    return group;
  }
  window.makeCar = makeCar;
})();
