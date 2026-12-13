const fs=require('fs'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
// Run from the project root with Node and @napi-rs/canvas installed.
fs.mkdirSync('build/corner',{recursive:true});
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
scripts.forEach((s,i)=>new vm.Script(s,{filename:'script'+i}));
console.log('Compiled',scripts.length,'scripts');
const els={},events={},store={};
function elem(id){
 let el=id==='canvas'?createCanvas(400,300):{id};
 if(id==='canvas'){const ctx=el.getContext.bind(el);el.getContext=k=>k==='2d'?ctx(k):null}
 return Object.assign(el,{hidden:true,classList:{add(){},remove(){}},setAttribute(k,v){this[k]=v},style:{},append(){},prepend(){},focus(){},addEventListener(){},click(){this.onclick?.()},replaceWith(e){els[this.id]=e}})
}
const $=id=>els[id]??(els[id]=elem(['mini','bigmap','view'].includes(id)?'canvas':id));
const keyEls=['w','a','s','d',' '].map(key=>({dataset:{key},setPointerCapture(){}}));const context={exportImpact:process.argv.includes("--impact"),exportWest:process.argv.includes("--west")||process.argv.includes("--impact"),exportAvenue:process.argv.includes("--avenue"),exportHouse:process.argv.includes("--house"),atob,write:fs.writeFileSync,bytes:x=>Buffer.from(x.buffer),document:{getElementById:$,body:elem('body'),createElement:elem,querySelectorAll:q=>q==='[data-key]'?keyEls:[],addEventListener(){},querySelector:()=>elem('div')},innerWidth:+process.argv[2]||1250,innerHeight:+process.argv[3]||800,localStorage:{getItem:k=>store[k],setItem:(k,x)=>store[k]=x},matchMedia:q=>({matches:!!process.argv[2]&&q.includes('coarse')}),addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>context.draw=f,performance,clearTimeout(){},setTimeout(){},console:{log:console.log,warn(){},error:(...a)=>{if(!String(a[0]).includes('WebGLRenderer'))console.error(String(a[0]).slice(0,130),a[0]?.stack?.slice(-450));if(a[0] instanceof Object||a[0]?.stack)process.exitCode=1}}};
context.window=context;context.self=context;
vm.createContext(context);
scripts.forEach((s,i)=>{
 if(i===scripts.length-1)s=s.replace('cameraUpdate(0);skyUpdate(0);requestAnimationFrame(draw);','cameraUpdate(0);skyUpdate(0);requestAnimationFrame(draw);\n'+fs.readFileSync('art/corner_mesh.js','utf8'));
 vm.runInContext(s,context,{filename:'script'+i});
})
