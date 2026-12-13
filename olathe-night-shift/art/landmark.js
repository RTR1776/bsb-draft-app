  // Quantized metres, per-corner occlusion and a material palette per batch.
  // Expand quads into triangles once, keeping flat normals at the panel edges.
  const landmarkBytes=s=>new DataView(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
  function landmarkGeometry([vs,fs,palette],east,south,scale){
   const v=landmarkBytes(vs),f=landmarkBytes(fs);
   let size=0;
   for(let i=0;i<f.byteLength;){
    const quad=f.getUint8(i)>127;
    i+=quad?9:7;size+=quad?18:9
   }
   const positions=new Float32Array(size),colors=new Uint8Array(size);
   let i=0,n=0;
   function emit(j,c){
    const b=f.getUint16(i+j*2,true)*7,shade=v.getUint8(b+6)/255;
    positions[n]=east+v.getInt16(b,true)/scale;
    positions[n+1]=v.getInt16(b+2,true)/scale;
    positions[n+2]=south+v.getInt16(b+4,true)/scale;
    colors[n++]=(c>>16)*shade;colors[n++]=(c>>8&255)*shade;colors[n++]=(c&255)*shade
   }
   while(i<f.byteLength){
    const token=f.getUint8(i++),c=palette[token&127];
    emit(0,c);emit(1,c);emit(2,c);
    if(token>127){emit(0,c);emit(2,c);emit(3,c);i+=8}else i+=6
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(positions,3));
   g.setAttribute('color',new T.BufferAttribute(colors,3,true));
   g.computeVertexNormals();
   return g
  }
