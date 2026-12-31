import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {parts} from './geometry.mjs'
import {walkaround} from './poses.mjs'
const src=path=>readFileSync('src/'+path,'utf8')
const b64=x=>x.toString('base64')
const mesh=readFileSync('out/model.data')
const ao=readFileSync('out/model.ao')
let cursor=0
function take(C,n){const a=new C(mesh.buffer,mesh.byteOffset+cursor,n);cursor+=C.BYTES_PER_ELEMENT*n;return a}
let [n,t]=take(Uint32Array,2)
if(ao.length!==n)throw Error('AO mismatch')
const pos=take(Float32Array,3*n),norm=take(Float32Array,3*n),idx=take(Uint32Array,t),uv=take(Float32Array,n*4),id=take(Uint16Array,n)
const dragging=take(Uint32Array,(mesh.byteLength-cursor)/4)
const allIndices=new Uint32Array(t+dragging.length)
allIndices.set(idx)
allIndices.set(dragging,t)
const place=new Uint16Array(n*4),normal=new Uint16Array(n*3),attr=new Int16Array(n*5)
for(let i=0;i<n;i++){
 for(let k=0;k<3;k++){
  place[i*4+k]=Math.round((pos[i*3+k]+(k===1?10:2560))*65535/5120)
  normal[i*3+k]=Math.round(32767.5*(1+norm[i*3+k]))
 }
 place[4*i+3]=id[i]
 for(let k=0;k<4;k++){
  let v=uv[i*4+k],scale=k<2?512:8191
  if(Math.abs(v*scale)>32767)throw Error('Attribute out of range '+v)
  attr[i*5+k]=Math.round(v*scale)
 }
 attr[5*i+4]=Math.round(ao[i]*8191/255)
}
function pack(a,stride){
 const delta=new a.constructor(a.length)
 for(let i=0,k=0;i<stride;i++)for(let j=i,last=0;j<a.length;j+=stride){
  delta[k++]=a[j]-last;last=a[j]
 }
 return Buffer.from(delta.buffer)
}
const packed=gzipSync(Buffer.concat([mesh.subarray(0,8),Buffer.from(Uint32Array.of(dragging.length).buffer),pack(place,4),pack(normal,3),pack(attr,5),pack(allIndices,1)]),{level:process.env.RELEASE?9:3})
let html=src('studio.html')
const replace=(a,b)=>{if(!html.includes(a))throw Error(a);html=html.replace(a,()=>b)}
const car={scene:'car',finishes:[],...JSON.parse(src('lighting.json'))}
const colors=[
 ['Pearl white',[.947,.98,.966],.247,0,.923,.09],
 ['Anthracite',[.022,.025,.029],.48,0],
 ['Ruby lens',[.312,.0028,.011],.144,0,.82,.069],
 ['Tyres',[.027,.029,.034],.665,0],
 ['Privacy glass',[.0049,.006,.013],.092,0,.077,.069],
 ['Gloss black',[.006,.008,.012],.18,0,.33,.086],
 ['Chrome',[.896,.902,.918],.133,1],
 ['Machined alloy',[.776,.781,.792],.243,1],
 ['Light guides',[.736,.813,.89],.225,0,.51,.091],
 ['Recesses',[.003,.004,.006],.8,0]
]
car.finishes=colors.map(([name,tint,rough,metal,coat=0,gloss=.05],i)=>({name,tint,rough,metal:!!metal,coat,gloss,grain:0,fine:80,stretch:1,weave:0,glass:false,pebble:false,glow:i===8?.16:0,film:0,sheen:0}))
const [,,yaw,pitch,far,shift,focus]=walkaround[0]
Object.assign(car,{lens:.003,haze:0,shut:false,focus,cam:{yaw,pitch,far,shift,look:[0,.919,0],zoom:1}})
const viewer=src('viewer.js').replace('BLOOD_PROGRAM',b64(readFileSync('model/fortuner.wasm'))).replace('FORTUNER_PARTS',JSON.stringify(parts))
replace('/* VEHICLE_FRAGMENT */',src('automotive.frag'))
replace('/* VEHICLE_DECODER */',viewer)
replace('/* VEHICLE_ANGLES */',src('angles.js').replace('VEHICLE_VIEWS',JSON.stringify(walkaround)))
replace('VEHICLE_DATA',b64(packed))
replace('VEHICLE_DEFAULTS',JSON.stringify(car))
writeFileSync('out/index.html',html)
console.log('Studio HTML',Math.round(html.length/1024),'KiB')
