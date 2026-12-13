    // Loft the rear fascia across the car. The shell, fin and exhaust all go
    // through the existing impact buffers, so a corner strike deforms the trim.
    const leds={positions:[],colors:[]};
    function fascia(x0,x1,y,z,h,d,col,sweep=0,batch=shell){
      const n=Math.ceil((x1-x0)*14);
      const at=(i,t)=>{
        const x=x0+(x1-x0)*i/n;
        return [x,y+t*h+sweep*x*x,z+d*t+.061*x*x*x*x];
      };
      for(let k=0;k<n;k++)quad(at(k,0),at(k,1),at(k+1,1),at(k+1,0),col,batch);
    }
    const span=(w,...args)=>fascia(-w,w,...args);
    span(.849,.187,-2.308,.078,-.078,0x14181b,.081);
    span(.901,.265,-2.386,.067,-.029,0x33353a,.067);
    span(.884,.332,-2.415,.026,.003,0x181b20,.054);
    span(.886,.358,-2.412,.06,.013,paint[2],.034);
    span(.887,.418,-2.399,.026,.015,paint[4],.031);
    span(.884,.444,-2.384,.018,.022,paint[1],.02);
    span(.881,.462,-2.362,.222,.008,0x161820,.02);
    span(.881,.684,-2.354,.017,-.017,0x090d12,.02);
    span(.871,.701,-2.371,.082,.034,paint[2],.014);
    span(.864,.783,-2.337,.039,.043,paint[3],.006);
    span(.859,.822,-2.294,.051,.17,paint[4]);
    span(.703,.871,-2.124,.059,.48,paint[3]);
    // Satin aerofoil with curved tips and a flush central strip lamp.
    span(.86,.889,-2.296,.059,.168,0x252932,.06);
    span(.86,.865,-2.263,.024,-.033,0x101216,.06);
    span(.86,.889,-2.296,.008,.012,0x777d83,.06);
    span(.86,.866,-2.264,.081,.136,0x191c24,.06);
    span(.309,.851,-2.244,.02,0,0x760309,0,leds);
    for(const s of [-1,1]){
      function rect(x,w,y,h,z,d,c){
        box(s*x-w/2,y,z,s*x+w/2,y+h,z+d,c)
      }
      rect(.535,.112,.835,.081,-2.174,.061,0x15191b);
      for(let k=0;k<4;k++)rect(.064+k*.122,.019,.191,.084,-2.389,.17,0x202331);
      const bar=(l,r,...args)=>fascia(...(s>0?[l,r]:[-r,-l]),...args);
      bar(.31,.829,.474,-2.376,.198,.008,0x090e12,.023);
      bar(.339,.809,.498,-2.378,.153,.004,0x5a101d,.024);
      bar(.339,.809,.506,-2.379,.11,.002,0x200e19,.024);
      bar(.34,.821,.653,-2.379,.009,0,0x9b3743,.02);
      for(let j=0;j<3;j++){
        const u=.353+j*.154;
        bar(u,u+.139,.522,-2.384,.101,.002,0x760e19,.025,leds);
        bar(u+.008,u+.131,.545,-2.386,.058,0,0x3c101a,.025,leds);
        for(const y of [.514,.606]){
          bar(u,u+.138,y,-2.389,.025,0,0xff1514,.025,leds);
          bar(u+.003,u+.135,y+.01,-2.391,.009,0,0xff8771,.025,leds);
        }
        for(const x of [u,u+.123])bar(x,x+.015,.534,-2.389,.072,0,0xff1f1d,.025,leds);
      }
      bar(.314,.327,.518,-2.389,.11,.003,0xdfceb4,.025);
      bar(.554,.809,.36,-2.421,.019,.001,0xb92224,.048,leds);
      // Rolled metal exhaust tips, inner wall and soot-black opening.
      const rim=(i,r,z)=>[s*.628+r*Math.cos(i*Math.PI/16),.267+r*.83*Math.sin(i*Math.PI/16),z];
      for(let j=0;j<32;j++){
        const c=.42+.46*Math.pow(.5+.5*Math.sin(j*.54),2);
        quad(rim(j,.093,-2.247),rim(j,.093,-2.435),rim(j+1,.093,-2.435),rim(j+1,.093,-2.247),0x656a70);
        quad(rim(j,.093,-2.435),rim(j,.076,-2.441),rim(j+1,.076,-2.441),rim(j+1,.093,-2.435),new T.Color(c,c,c*.99));
        tri(rim(j,.077,-2.438),rim(j+1,.077,-2.438),rim(j,0,-2.423),0x090b0f);
      }
    }
    box(-.27,.43,-2.392,.27,.643,-2.355,0x292c31);
    box(-.252,.439,-2.394,.252,.617,-2.391,0xb6b2a7);
    box(-.198,.63,-2.399,.198,.645,-2.392,0xeae1c7);
    const lensMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    complete(leds,lensMaterial);
    group.userData.rearLights=lensMaterial;
